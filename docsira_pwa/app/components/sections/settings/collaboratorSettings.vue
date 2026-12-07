<template>
  <div class="main-section collaborators-mobile">
    <!-- Carte d'invitation rapide & copie du lien d'accès en 1 tap -->
    <div v-if="canManageTeam" class="invite-quick-card">
      <div class="invite-copy">
        <strong class="invite-title">Équipe du cabinet</strong>
        <span class="invite-sub">Invitez un membre ou copiez le lien d'activation en 1 tap</span>
      </div>
      <div class="invite-actions">
        <button
          type="button"
          class="btn-copy-code"
          @click="copyAccessLink()"
        >
          {{ copyToast ? 'Copié ✓' : "Copier le lien d'accès" }}
        </button>
        <button
          type="button"
          class="btn-invite-cta"
          data-tour="header-add-btn"
          :disabled="!isOnline"
          @click="handleAdd"
        >
          + Inviter
        </button>
      </div>
    </div>

    <div v-if="authStore.collaborators.length > 0" class="content-container">
      <div v-if="filteredCollaborators.length > 0" class="cards-stack" data-tour="collaborators-grid">
        <template v-for="(collaborator, index) in paginatedCollaborators" :key="collaborator.id || index">
          <CollaboratorCard
            v-if="collaborator.status === 'accepted'"
            :name="getCollaboratorName(collaborator.user)"
            :email="collaborator.user.email"
            :typeLabel="String(collaborator.id).startsWith('main_') ? 'Entreprise' : 'Collaborateur'"
            :memberId="String(collaborator.id)"
            :role="collaborator.role || 'editor'"
            :isOwnerCard="String(collaborator.id).startsWith('main_')"
            :isSelf="String(collaborator.user?.id) === String(authStore.user?.id)"
            :canManageRoles="canManageTeam"
            :canDelete="canManageTeam"
            :isUpdatingRole="updatingRoleId === String(collaborator.id)"
            @changeRole="handleRoleChange"
            @delete="handleDelete"
          />
          <PendingCollaboratorCard
            v-else
            :email="collaborator.user.email"
            :isLoading="resendingEmail === collaborator.user.email"
            :memberId="String(collaborator.id)"
            :role="collaborator.role || 'editor'"
            :canManageRoles="canManageTeam"
            :canDelete="canManageTeam"
            :isUpdatingRole="updatingRoleId === String(collaborator.id)"
            @changeRole="handleRoleChange"
            @copyLink="copyAccessLink"
            @resend="handleResend(collaborator.user.email, collaborator.role)"
            @delete="handleDelete"
          />
        </template>

        <Pagination
          v-model="currentPage"
          :totalItems="filteredCollaborators.length"
          :pageSize="pageSize"
          :hideOnSinglePage="false"
        />
      </div>

      <div v-else class="state-empty">
        <emptyCards
          title="Aucun résultat"
          :mainText="`Aucun collaborateur trouvé pour '${headerState.searchQuery}'`"
          subtitle="Vérifiez l'orthographe ou essayez un autre terme."
          :showAddButton="false"
        />
      </div>
    </div>

    <div v-else-if="authStore.isLoading && !isOpen && !isDeleteModalOpen" class="state-empty">
      <LogoLoader size="lg" label="Chargement des collaborateurs..." />
    </div>

    <div v-else class="state-empty">
      <emptyCards :showAddButton="canManageTeam" @add="handleAdd" />
    </div>

    <!-- FAB + Inviter un collaborateur -->
    <button
      v-if="canManageTeam"
      type="button"
      class="fab-add-btn"
      aria-label="Inviter un collaborateur"
      :disabled="!isOnline"
      @click="handleAdd"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.4" stroke="currentColor" class="fab-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    </button>

    <!-- Toast de copie -->
    <Transition name="toast-fade">
      <div v-if="copyToast" class="copy-toast" role="status">
        {{ copyToast }}
      </div>
    </Transition>

    <inviteModale
      :isOpen="isOpen"
      :backendError="authStore.message.errorMessage"
      :isLoading="authStore.isLoading"
      @close="() => { isOpen = false; }"
      @invite="handleInvite"
    />

    <SuccesModale
      modaleTitle="Confirmation effectuée"
      :isOpen="isSuccess"
      :title="authStore.message.succesMessage"
      :subtitle="successSubtitle"
      actionText="continuer"
      @close="() => { isSuccess = false; }"
      @handleEvent="() => { isSuccess = false; }"
    />

    <deleteModale
      :isOpen="isDeleteModalOpen"
      :isLoading="isDeleting"
      :isSuccess="isDeleteSuccess"
      title="Retirer le collaborateur"
      :description="`Êtes-vous sûr de vouloir retirer le collaborateur ${collaboratorToDelete}?`"
      subtext="Attention, cette action supprimera tous ses accès à vos dossiers et fichiers partagés."
      successTitle="Collaborateur retiré"
      successSubtitle="Le collaborateur a été retiré avec succès et n'a plus accès à vos données."
      @close="() => { isDeleteModalOpen = false; isDeleteSuccess = false; }"
      @delete="confirmDeletion"
    />
  </div>
</template>

<script setup lang="ts">
import emptyCards from '../../cards/emptyCards.vue';
import PendingCollaboratorCard from '../../cards/PendingCollaboratorCard.vue';
import CollaboratorCard from '../../cards/CollaboratorCard.vue';
import inviteModale from '../../modale/inviteModale.vue';
import LogoLoader from '../../tools/LogoLoader.vue';
import Pagination from '../../tools/Pagination.vue';
import { ref, onMounted, computed, watch } from 'vue';
import { useAuthStore, type CollaboratorRole } from '../../../stores/authStore';
import SuccesModale from '../../modale/succesModale.vue';
import deleteModale from '../../modale/deleteModale.vue';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';
import { useNetworkStatus } from '../../../services/network';

const authStore = useAuthStore();
const { isOnline } = useNetworkStatus();

const { headerState } = useConfigureMobileHeader(() => ({
  title: 'Collaborateurs',
  showBack: true,
  backTo: '/dashboard',
  searchable: true,
  searchPlaceholder: 'Rechercher un collaborateur...',
}));

const isOpen = ref(false);
const isSuccess = ref(false);
const successSubtitle = ref("Une invitation de collaboration a été envoyée dans le mail du collaborateur");
const resendingEmail = ref<string | null>(null);
const updatingRoleId = ref<string | null>(null);
const copyToast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | undefined;

const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);
const isDeleteSuccess = ref(false);
const collaboratorToDelete = ref<string | null>(null);

const canManageTeam = computed(() => authStore.isAdmin);

const currentPage = ref(1);
const pageSize = 12;

const filteredCollaborators = computed(() => {
  const q = headerState.searchQuery.trim().toLowerCase();
  if (!q) return authStore.collaborators;

  return authStore.collaborators.filter((c) => {
    const username = c.user.username ? c.user.username.toLowerCase() : '';
    const email = c.user.email ? c.user.email.toLowerCase() : '';
    const fullName = `${c.user.first_name || ''} ${c.user.last_name || ''}`.toLowerCase().trim();
    return username.includes(q) || email.includes(q) || fullName.includes(q);
  });
});

watch(() => headerState.searchQuery, () => {
  currentPage.value = 1;
});

const paginatedCollaborators = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredCollaborators.value.slice(start, start + pageSize);
});

function getCollaboratorName(user: any) {
  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
  return fullName ? fullName : user.username || user.email;
}

async function copyAccessLink(email?: string) {
  if (typeof window === 'undefined') return;
  const baseUrl = `${window.location.origin}/auth-code`;
  const targetUrl = email ? `${baseUrl}?email=${encodeURIComponent(email)}` : baseUrl;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(targetUrl);
    } else {
      const textarea = window.document.createElement('textarea');
      textarea.value = targetUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      window.document.body.appendChild(textarea);
      textarea.select();
      window.document.execCommand('copy');
      window.document.body.removeChild(textarea);
    }
    copyToast.value = "Lien d'accès copié !";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      copyToast.value = '';
    }, 2200);
  } catch (err) {
    console.error('Échec copie lien collaborateur:', err);
  }
}

onMounted(async () => {
  await authStore.fetchCollaborators();
});

async function handleResend(email: string, role: CollaboratorRole = 'editor') {
  resendingEmail.value = email;
  try {
    const response = await authStore.addCollaborator(email, role);
    if (response) {
      successSubtitle.value = "L'invitation a été renvoyée avec succès.";
      isSuccess.value = true;
    }
  } finally {
    resendingEmail.value = null;
  }
}

async function handleRoleChange(payload: { id: string; role: CollaboratorRole }) {
  if (!canManageTeam.value) return;
  updatingRoleId.value = payload.id;
  try {
    await authStore.updateCollaboratorRole(payload.id, payload.role);
  } finally {
    updatingRoleId.value = null;
  }
}

function handleAdd() {
  if (!canManageTeam.value || !isOnline.value) return;
  isOpen.value = true;
}

async function handleDelete(email: string) {
  collaboratorToDelete.value = email;
  isDeleteModalOpen.value = true;
}

async function confirmDeletion() {
  if (collaboratorToDelete.value) {
    isDeleting.value = true;
    const success = await authStore.removeCollaborator(collaboratorToDelete.value);
    await new Promise((resolve) => setTimeout(resolve, 600));
    isDeleting.value = false;

    if (success) {
      isDeleteSuccess.value = true;
    } else {
      isDeleteModalOpen.value = false;
      alert(authStore.message.errorMessage || "Une erreur s'est produite lors de la suppression.");
    }
    collaboratorToDelete.value = null;
  }
}

async function handleInvite(payload: { email: string; role: CollaboratorRole } | string) {
  try {
    const email = typeof payload === 'string' ? payload : payload.email;
    const role = typeof payload === 'string' ? 'editor' : payload.role;
    const response = await authStore.addCollaborator(email, role);
    if (response) {
      successSubtitle.value = "Une invitation de collaboration a été envoyée dans le mail du collaborateur";
      isOpen.value = false;
      isSuccess.value = true;
    } else {
      isSuccess.value = false;
    }
  } catch {
    isSuccess.value = false;
  }
}
</script>

<style scoped>
.collaborators-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  flex: 1;
  padding: 0.85rem 0.85rem 1.75rem;
  background: var(--bg-app, #f4f6fa);
}

.invite-quick-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.95rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.invite-copy {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.invite-title {
  font-size: 0.96rem;
  color: var(--brand-dark, #002945);
}

.invite-sub {
  font-size: 0.78rem;
  color: #64748b;
}

.invite-actions {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 0.55rem;
}

.btn-copy-code,
.btn-invite-cta {
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-copy-code {
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: var(--brand-primary, #005792);
}

.btn-invite-cta {
  border: none;
  background: var(--brand-primary, #005792);
  color: #ffffff;
}

.btn-invite-cta:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.cards-stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.state-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 0;
}

.fab-add-btn {
  position: fixed;
  right: max(16px, calc((100vw - 720px) / 2 + 16px));
  bottom: calc(86px + env(safe-area-inset-bottom, 0px));
  z-index: 65;
  width: 54px;
  height: 54px;
  padding: 0;
  border-radius: 999px;
  border: none;
  background: var(--brand-primary, #005792);
  color: #ffffff;
  box-shadow: 0 10px 24px rgba(0, 87, 146, 0.36);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.fab-add-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fab-svg {
  width: 26px;
  height: 26px;
}

.copy-toast {
  position: fixed;
  left: 50%;
  bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 95;
  background: #002945;
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 700;
  padding: 0.6rem 1.15rem;
  border-radius: 999px;
  box-shadow: 0 8px 20px rgba(0, 41, 69, 0.3);
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}
</style>
