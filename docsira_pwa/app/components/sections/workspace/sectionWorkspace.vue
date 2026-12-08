<template>
  <div class="main-section workspace-mobile">
    <div v-if="store.allDossiers.length > 0" class="filters-sticky">
      <FilterChips v-model="statutFilter" :items="statutChipItems">
        <template #trailing>
          <button
            type="button"
            class="sort-icon-btn"
            :class="{ 'has-custom-sort': sortBy !== 'date_desc' }"
            aria-label="Trier les dossiers"
            title="Trier les dossiers"
            @click="isSortSheetOpen = true"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="sort-svg">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
            </svg>
          </button>
        </template>
      </FilterChips>
    </div>

    <div v-if="store.allDossiers.length > 0" class="content-container">
      <div v-if="filteredDossiers.length > 0" class="cards-list-wrap">
        <div class="dossiers-folder-grid" data-tour="workspace-dossiers-grid">
          <affairsCards
            v-for="d in paginatedDossiers"
            :key="d.id"
            :dossier="d"
            :isClientCard="false"
            :canEdit="authStore.canEdit"
            :isOnline="isOnline"
            @goTo="openDossier(d)"
            @open="openDossier(d)"
            @details="openDetails(d)"
            @edit="openEdit(d)"
            @rename="openEdit(d)"
            @share="openShareDossier(d)"
            @link="openShareDossier(d)"
            @archive="handleArchiveDossier(d)"
            @delete="openDelete(d)"
          />
        </div>

        <Pagination
          v-model="currentPage"
          :totalItems="filteredDossiers.length"
          :pageSize="pageSize"
          :hideOnSinglePage="false"
        />
      </div>

      <div v-else class="state-empty">
        <emptyCards
          title="Dossiers"
          mainText="Aucun dossier ne correspond à votre recherche."
          subtitle="Vérifiez l'orthographe ou changez de filtre."
          :showAddButton="false"
        />
      </div>
    </div>

    <div v-else-if="store.isLoading" class="state-empty">
      <LogoLoader size="lg" label="Chargement des dossiers..." />
    </div>

    <div v-else class="state-empty">
      <emptyCards
        v-if="!isOnline"
        title="Dossiers"
        mainText="Vous n'êtes pas connecté à internet"
        subtitle="Vérifiez votre connexion internet et réessayez."
        :showAddButton="false"
        :isOffline="true"
      />
      <emptyCards
        v-else
        title="Dossiers"
        mainText="Vous n'avez aucun dossier."
        subtitle="Créez votre premier dossier pour commencer à travailler."
        btnLabel="Ajouter un dossier"
        :showAddButton="authStore.canEdit"
        @add="openAddRoot"
      />
    </div>

    <!-- Bouton Flottant + en zone du pouce -->
    <button
      v-if="authStore.canEdit"
      type="button"
      class="fab-add-btn"
      data-tour="header-add-btn"
      aria-label="Nouveau dossier"
      title="Nouveau dossier"
      :disabled="!isOnline"
      @click="openAddRoot"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.4" stroke="currentColor" class="fab-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    </button>

    <!-- Bottom Sheet Tri -->
    <BottomSheet
      :isOpen="isSortSheetOpen"
      title="Trier les dossiers"
      @close="isSortSheetOpen = false"
    >
      <div class="sort-options-list">
        <button
          v-for="opt in DOSSIER_SORT_OPTIONS"
          :key="opt.value"
          type="button"
          class="sort-option-btn"
          :class="{ active: sortBy === opt.value }"
          @click="sortBy = opt.value; isSortSheetOpen = false"
        >
          <span>{{ opt.label }}</span>
          <span v-if="sortBy === opt.value" class="check-mark">✓</span>
        </button>
      </div>
    </BottomSheet>

    <!-- Bottom Sheet Sélection de dossier cible pour ?scan=1 ou ?shared=1 -->
    <BottomSheet
      :isOpen="isTargetPickerOpen"
      :title="targetPickerMode === 'shared' ? 'Classer les fichiers reçus' : 'Scanner dans un dossier'"
      subtitle="Sélectionnez le dossier cible"
      @close="closeTargetPicker"
    >
      <div class="target-picker-body">
        <input
          v-model="targetPickerSearch"
          type="search"
          class="target-search-input"
          placeholder="Filtrer par nom ou référence..."
        />
        <div v-if="pickerDossiers.length > 0" class="target-list">
          <button
            v-for="d in pickerDossiers"
            :key="d.id"
            type="button"
            class="target-row-btn"
            @click="selectTargetDossier(d)"
          >
            <div class="target-row-info">
              <strong class="target-row-title">{{ d.title }}</strong>
              <span class="target-row-meta">{{ d.reference_affair }} · {{ d.client?.nom_complet || 'Client' }}</span>
            </div>
            <span class="target-arrow">›</span>
          </button>
        </div>
        <p v-else class="target-empty">Aucun dossier actif trouvé.</p>
      </div>
    </BottomSheet>

    <!-- Modales -->
    <detailsModale
      :isOpen="isDetailsOpen"
      :item="folderDetailsItem"
      @close="isDetailsOpen = false"
      @action="onDetailsAction"
    />

    <addDossierModale
      :isOpen="isAddOpen"
      @close="isAddOpen = false"
      @created="onCreated"
    />

    <editDossierModale
      :isOpen="isEditOpen"
      :dossier="editingDossier"
      @close="isEditOpen = false"
      @updated="onUpdated"
    />

    <deleteModale
      :isOpen="isDeleteOpen"
      :isLoading="isDeleting"
      :isSuccess="isDeleteSuccess"
      :itemName="dossierToDelete?.title || 'ce dossier'"
      :isFolder="true"
      title="Mettre à la corbeille"
      description="Êtes-vous sûr de vouloir déplacer ce dossier dans la corbeille ?"
      subtext="Vous pourrez le restaurer depuis la corbeille du cabinet."
      @close="isDeleteOpen = false; isDeleteSuccess = false"
      @delete="confirmDelete"
    />

    <linkModale
      :isOpen="isShareDossierOpen"
      :targetTitle="dossierToShare ? `${dossierToShare.reference_affair} • ${dossierToShare.title}` : ''"
      description="Créez un lien de partage pour permettre à un collaborateur ou à un client de télécharger l'ensemble des documents de ce dossier (archive ZIP)."
      :links="dossierShareLinks"
      :isLoading="isShareDossierLoading"
      :isCreating="isShareDossierCreating"
      :errorMessage="shareDossierError"
      @close="closeShareDossier"
      @create="createDossierShareLink"
      @revoke="revokeDossierShareLink"
    />

    <SuccesModale
      modaleTitle="Succès"
      :isOpen="isSuccess"
      :title="successTitle"
      :subtitle="successSubtitle"
      actionText="continuer"
      @close="isSuccess = false"
      @handleEvent="isSuccess = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import emptyCards from '../../cards/emptyCards.vue';
import affairsCards from '../../cards/affairsCards.vue';
import FilterChips, { type FilterChipItem } from '../../mobile/FilterChips.vue';
import BottomSheet from '../../mobile/BottomSheet.vue';
import addDossierModale from '../../modale/addDossierModale.vue';
import editDossierModale from '../../modale/editDossierModale.vue';
import deleteModale from '../../modale/deleteModale.vue';
import detailsModale, { type ItemDetails } from '../../modale/detailsModale.vue';
import linkModale from '../../modale/linkModale.vue';
import SuccesModale from '../../modale/succesModale.vue';
import LogoLoader from '../../tools/LogoLoader.vue';
import Pagination from '../../tools/Pagination.vue';
import { useClientDossierStore, type AffairShareLink, type Dossier } from '../../../stores/dossierStore';
import { useAuthStore } from '../../../stores/authStore';
import { useTutorialStore } from '../../../stores/tutorialStore';
import { DOSSIER_SORT_OPTIONS, sortDossiers } from '../../../helpers/dossierSort';
import { useNetworkStatus } from '../../../services/network';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';

const store = useClientDossierStore();
const authStore = useAuthStore();
const tutorialStore = useTutorialStore();
const router = useRouter();
const route = useRoute();
const { isOnline } = useNetworkStatus();

const { headerState } = useConfigureMobileHeader(() => ({
  title: 'Dossiers',
  searchable: true,
  searchPlaceholder: 'Rechercher un dossier, client, réf...',
}));

const isAddOpen = ref(false);
const isSuccess = ref(false);
const successTitle = ref('');
const successSubtitle = ref('');
const statutFilter = ref('ALL');
const sortBy = ref('date_desc');
const isSortSheetOpen = ref(false);

const isTargetPickerOpen = ref(false);
const targetPickerMode = ref<'scan' | 'shared'>('scan');
const targetPickerSearch = ref('');

const currentPage = ref(1);
const pageSize = ref(12);

const isDetailsOpen = ref(false);
const selectedDossier = ref<Dossier | null>(null);

const isEditOpen = ref(false);
const editingDossier = ref<Dossier | null>(null);
const isDeleteOpen = ref(false);
const dossierToDelete = ref<Dossier | null>(null);
const isDeleting = ref(false);
const isDeleteSuccess = ref(false);

const statutChipItems = computed<FilterChipItem[]>(() => [
  { value: 'ALL', label: 'Tous', count: store.allDossiers.length },
  { value: 'NOUVEAU', label: 'Nouveau', dotColor: '#6d28d9' },
  { value: 'EN_COURS', label: 'En cours', dotColor: '#005792' },
  { value: 'EN_ATTENTE', label: 'En attente', dotColor: '#f59e0b' },
  { value: 'BLOQUE', label: 'Bloqué', dotColor: '#ef4444' },
  { value: 'TERMINE', label: 'Terminé', dotColor: '#10b981' },
]);

const filteredDossiers = computed(() => {
  const q = headerState.searchQuery.trim().toLowerCase();
  const filter = statutFilter.value;

  return store.allDossiers.filter((d) => {
    const matchesStatut = filter === 'ALL' || d.statut === filter;
    if (!matchesStatut) return false;
    if (!q) return true;

    const clientName = d.client?.nom_complet || '';
    const clientRef = d.client?.reference_client || '';
    return [d.title, d.reference_affair, d.type_affair, clientName, clientRef].some((v) =>
      (v || '').toLowerCase().includes(q)
    );
  });
});

const sortedDossiers = computed(() => sortDossiers(filteredDossiers.value, sortBy.value));

watch([() => headerState.searchQuery, statutFilter, sortBy], () => {
  currentPage.value = 1;
});

const paginatedDossiers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return sortedDossiers.value.slice(start, start + pageSize.value);
});

const pickerDossiers = computed(() => {
  const q = targetPickerSearch.value.trim().toLowerCase();
  const list = store.allDossiers;
  if (!q) return list.slice(0, 25);
  return list
    .filter((d) =>
      [d.title, d.reference_affair, d.client?.nom_complet || ''].some((v) =>
        (v || '').toLowerCase().includes(q)
      )
    )
    .slice(0, 25);
});

function openAddRoot() {
  if (!isOnline.value) return;
  isAddOpen.value = true;
}

function openDossier(d: Dossier) {
  void router.push(`/dashboard/affairs/${d.id}`);
}

function closeTargetPicker() {
  isTargetPickerOpen.value = false;
  targetPickerSearch.value = '';
  const nextQuery = { ...route.query };
  delete nextQuery.scan;
  delete nextQuery.shared;
  void router.replace({ query: nextQuery });
}

function selectTargetDossier(d: Dossier) {
  const mode = targetPickerMode.value;
  isTargetPickerOpen.value = false;
  void router.push({ path: `/dashboard/affairs/${d.id}`, query: { [mode]: '1' } });
}

const folderDetailsItem = computed<ItemDetails>(() => {
  const d = selectedDossier.value;
  if (!d) return { isFolder: true, name: 'Dossier' };
  return {
    isFolder: true,
    name: d.title,
    path: d.reference_affair ? `Dossier / ${d.reference_affair}` : '/Projets/Docsira',
    size: `${d.documents_count ?? 0} document(s)`,
    fileCount: d.documents_count ?? 0,
    owner: d.client?.nom_complet || 'Client',
    createdBy: d.created_by_name || undefined,
    createdAt: d.creation_date
      ? new Date(d.creation_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
      : undefined,
    updatedAt: d.statut ? d.statut.replace(/_/g, ' ').toLowerCase() : 'en cours',
    isShared: false,
  };
});

function openDetails(d: Dossier) {
  selectedDossier.value = d;
  isDetailsOpen.value = true;
}

function onDetailsAction() {
  if (selectedDossier.value) {
    isDetailsOpen.value = false;
    openDossier(selectedDossier.value);
  }
}

function onCreated() {
  isAddOpen.value = false;
  tutorialStore.notifyAction('dossier_created');
  successTitle.value = 'Dossier créé avec succès';
  successSubtitle.value = 'Le dossier est maintenant disponible dans votre Workspace.';
  isSuccess.value = true;
}

function openEdit(d: Dossier) {
  editingDossier.value = d;
  isEditOpen.value = true;
}

function onUpdated() {
  isEditOpen.value = false;
  successTitle.value = 'Dossier mis à jour';
  successSubtitle.value = 'Les informations du dossier ont été modifiées avec succès.';
  isSuccess.value = true;
}

async function handleArchiveDossier(d: Dossier) {
  const ok = await store.archiveDossier(d.id);
  if (ok) {
    successTitle.value = 'Dossier archivé';
    successSubtitle.value = 'Le dossier a été transféré dans les archives du cabinet.';
    isSuccess.value = true;
  }
}

const isShareDossierOpen = ref(false);
const dossierToShare = ref<Dossier | null>(null);
const dossierShareLinks = ref<AffairShareLink[]>([]);
const isShareDossierLoading = ref(false);
const isShareDossierCreating = ref(false);
const shareDossierError = ref('');

async function openShareDossier(d: Dossier) {
  dossierToShare.value = d;
  dossierShareLinks.value = [];
  shareDossierError.value = '';
  isShareDossierOpen.value = true;
  isShareDossierLoading.value = true;
  try {
    const existing = await store.fetchAffairShareLinks(d.id);
    if (existing.length > 0) {
      dossierShareLinks.value = existing;
    } else {
      const created = await store.createAffairShareLink(d.id, 7);
      if (created) {
        dossierShareLinks.value = [created];
      } else if (store.errorMessage) {
        shareDossierError.value = store.errorMessage;
      }
    }
  } finally {
    isShareDossierLoading.value = false;
  }
}

function closeShareDossier() {
  isShareDossierOpen.value = false;
  dossierToShare.value = null;
  shareDossierError.value = '';
}

async function createDossierShareLink(expiresInDays: number | null) {
  if (!dossierToShare.value) return;
  isShareDossierCreating.value = true;
  shareDossierError.value = '';
  try {
    const created = await store.createAffairShareLink(dossierToShare.value.id, expiresInDays);
    if (created) {
      dossierShareLinks.value = [created, ...dossierShareLinks.value];
    } else {
      shareDossierError.value = store.errorMessage || 'Impossible de créer le lien.';
    }
  } finally {
    isShareDossierCreating.value = false;
  }
}

async function revokeDossierShareLink(linkId: string) {
  if (!dossierToShare.value) return;
  shareDossierError.value = '';
  const ok = await store.revokeAffairShareLink(dossierToShare.value.id, linkId);
  if (ok) {
    dossierShareLinks.value = dossierShareLinks.value.filter((l) => l.id !== linkId);
  } else {
    shareDossierError.value = store.errorMessage || 'Impossible de révoquer ce lien.';
  }
}

function openDelete(d: Dossier) {
  dossierToDelete.value = d;
  isDeleteSuccess.value = false;
  isDeleteOpen.value = true;
}

async function confirmDelete() {
  if (!dossierToDelete.value) return;
  isDeleting.value = true;
  const ok = await store.deleteDossier(dossierToDelete.value.id);
  isDeleting.value = false;
  if (ok) {
    isDeleteSuccess.value = true;
    setTimeout(() => {
      isDeleteOpen.value = false;
      isDeleteSuccess.value = false;
    }, 1200);
  }
}

watch(
  () => [route.query.q, route.query.statut, route.query.new, route.query.scan, route.query.shared],
  ([qVal, statutVal, newVal, scanVal, sharedVal]) => {
    if (typeof qVal === 'string') {
      headerState.searchQuery = qVal;
      headerState.isSearchExpanded = Boolean(qVal);
    }
    if (typeof statutVal === 'string' && statutVal) {
      statutFilter.value = statutVal;
    }
    if (newVal === '1' && authStore.canEdit && isOnline.value) {
      isAddOpen.value = true;
      const nextQuery = { ...route.query };
      delete nextQuery.new;
      void router.replace({ query: nextQuery });
    }
    if (sharedVal === '1' && authStore.canEdit) {
      targetPickerMode.value = 'shared';
      isTargetPickerOpen.value = true;
    } else if (scanVal === '1' && authStore.canEdit) {
      targetPickerMode.value = 'scan';
      isTargetPickerOpen.value = true;
    }
  },
  { immediate: true }
);

onMounted(() => {
  void store.fetchAllDossiers();
});
</script>

<style scoped>
.workspace-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
  padding: 0.85rem 0.85rem 1.5rem;
  background: var(--bg-app, #f4f6fa);
}

.filters-sticky {
  width: 100%;
}

.sort-icon-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sort-icon-btn.has-custom-sort {
  background: #eff6ff;
  border-color: var(--brand-primary, #005792);
  color: var(--brand-primary, #005792);
}

.sort-svg {
  width: 19px;
  height: 19px;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.cards-list-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.dossiers-folder-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

@media (min-width: 520px) {
  .dossiers-folder-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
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
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.fab-add-btn:active {
  transform: scale(0.94);
}

.fab-add-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fab-svg {
  width: 26px;
  height: 26px;
}

.sort-options-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.sort-option-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 0.95rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #1e293b;
  font-size: 0.9rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.sort-option-btn.active {
  background: #eff6ff;
  border-color: var(--brand-primary, #005792);
  color: var(--brand-primary, #005792);
}

.check-mark {
  font-weight: 800;
}

.target-picker-body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.target-search-input {
  width: 100%;
  min-height: 48px;
  padding: 0.6rem 0.85rem;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  font-size: 16px;
  color: #0f172a;
  outline: none;
}

.target-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  max-height: 52dvh;
  overflow-y: auto;
}

.target-row-btn {
  width: 100%;
  min-height: 52px;
  padding: 0.75rem 0.9rem;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  text-align: left;
  cursor: pointer;
}

.target-row-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.target-row-title {
  font-size: 0.9rem;
  color: var(--brand-dark, #002945);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.target-row-meta {
  font-size: 0.76rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.target-arrow {
  font-size: 1.25rem;
  color: #94a3b8;
}

.target-empty {
  text-align: center;
  font-size: 0.85rem;
  color: #64748b;
  padding: 1rem 0;
}
</style>
