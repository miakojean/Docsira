<template>
    <div class="main-section gap-2">
        <headerNav title="Mes collaborateurs" :showToolsButton="canManageTeam" @handleEvent="handleAdd" v-model="searchQuery"/>

        <div v-if="authStore.collaborators.length > 0" class="content-container">

            <div class="cards-grid" data-tour="collaborators-grid" v-if="filteredCollaborators.length > 0">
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
                        @resend="handleResend(collaborator.user.email, collaborator.role)"
                        @delete="handleDelete"
                    />
                </template>
            </div>

            <Pagination
                v-if="filteredCollaborators.length > 0"
                v-model="currentPage"
                :totalItems="filteredCollaborators.length"
                :pageSize="pageSize"
                :hideOnSinglePage="false"
            />
            
            <div v-if="filteredCollaborators.length === 0" class="flex-1 w-full flex justify-center items-center">
                <emptyCards 
                    title="Aucun résultat"
                    :mainText="`Aucun collaborateur trouvé pour '${searchQuery}'`"
                    subtitle="Vérifiez l'orthographe ou essayez un autre terme."
                    :showAddButton="false"
                />
            </div>
        </div>

        <div v-else-if="authStore.isLoading && !isOpen && !isDeleteModalOpen" class="h-full w-full flex justify-center items-center">
            <LogoLoader size="lg" label="Chargement des collaborateurs..." />
        </div>

        <div v-else class="h-full w-full flex justify-center items-center">
            <emptyCards :showAddButton="canManageTeam" @add="handleAdd"/>
        </div>

        <inviteModale
            :isOpen="isOpen"
            :backendError="authStore.message.errorMessage"
            :isLoading="authStore.isLoading"
            @close="()=> {isOpen = false}"
            @invite="handleInvite"
        />

        <SuccesModale
            modaleTitle="Confirmation effectuée"
            :isOpen="isSuccess"
            :title="authStore.message.succesMessage"
            :subtitle="successSubtitle"
            actionText="continuer"
            @close="() => { isSuccess = false }"
            @handleEvent="() => { isSuccess = false }"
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
            @close="() => { isDeleteModalOpen = false; isDeleteSuccess = false }"
            @delete="confirmDeletion"
        />
    </div>
</template>

<script setup lang="ts">
import headerNav from '../../navbar/headerNav.vue';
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

const authStore = useAuthStore();
const isOpen = ref(false);
const isSuccess = ref(false);
const successSubtitle = ref("Une invitation de collaboration a été envoyée dans le mail du collaborateur");
const resendingEmail = ref<string | null>(null);
const updatingRoleId = ref<string | null>(null);

const isDeleteModalOpen = ref(false);
const isDeleting = ref(false);
const isDeleteSuccess = ref(false);
const collaboratorToDelete = ref<string | null>(null);

const canManageTeam = computed(() => authStore.isAdmin);

const searchQuery = ref("");
const currentPage = ref(1);
const pageSize = 12;

const filteredCollaborators = computed(() => {
    if (!searchQuery.value) return authStore.collaborators;
    
    const lowerQuery = searchQuery.value.toLowerCase();
    return authStore.collaborators.filter(c => {
        const username = c.user.username ? c.user.username.toLowerCase() : '';
        const email = c.user.email ? c.user.email.toLowerCase() : '';
        const fullName = `${c.user.first_name || ''} ${c.user.last_name || ''}`.toLowerCase().trim();
        return username.includes(lowerQuery) || email.includes(lowerQuery) || fullName.includes(lowerQuery);
    });
});

watch(searchQuery, () => {
    currentPage.value = 1;
});

const paginatedCollaborators = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    return filteredCollaborators.value.slice(start, start + pageSize);
});

function getCollaboratorName(user: any) {
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    return fullName ? fullName : (user.username || user.email);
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
    if (!canManageTeam.value) return;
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
        await new Promise(resolve => setTimeout(resolve, 1000));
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
    } catch (error: any) {
      isSuccess.value = false;
    }
}
</script>

<style scoped>
.main-section {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    height: auto;
}

.content-container {
    padding: 2rem;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
}

.actions-bar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 2rem;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #3b82f6; /* Bleu primaire */
  color: #ffffff;
  border: none;
  border-radius: 20px;
  padding: 0.6rem 1.2rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.2);
  transition: background-color 0.2s ease, transform 0.1s ease;
}

.add-btn:hover {
  background-color: #2563eb;
}

.add-btn:active {
  transform: scale(0.98);
}

.btn-icon {
  width: 18px;
  height: 18px;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

@media (max-width: 1023px) {
  .content-container {
    padding: 1rem 0.75rem 2.5rem;
  }
}
</style>
