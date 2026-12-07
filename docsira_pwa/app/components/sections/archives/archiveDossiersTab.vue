<template>
  <div class="archive-tab-content">
    <div v-if="dossierStore.isLoading && dossierStore.archiveFolders.length === 0 && dossierStore.archivedDossiers.length === 0" class="loader-area">
      <LogoLoader size="lg" label="Chargement des archives..." />
    </div>

    <!-- VUE 1 : GRANDS DOSSIERS REGROUPÉS PAR DATE -->
    <template v-else-if="!openedFolder">
      <div v-if="dossierStore.archiveFolders.length > 0" class="content-container">
        <div v-if="filteredFolders.length > 0" class="flex-1 flex flex-col gap-3">
          <div class="archive-periods-list">
            <article
              v-for="folder in paginatedFolders"
              :key="folder.id"
              class="archive-period-card"
              @click="openFolder(folder)"
            >
              <div class="period-icon-box" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="period-svg">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
              </div>

              <div class="period-copy">
                <div class="period-top-row">
                  <strong class="period-name">{{ folder.name }}</strong>
                  <span class="period-count-badge">
                    {{ folder.dossiers_count }} dossier{{ folder.dossiers_count > 1 ? 's' : '' }}
                  </span>
                </div>
                <p v-if="folder.preview_titles?.length" class="period-preview">
                  {{ folder.preview_titles.slice(0, 2).join(' · ') }}
                </p>
              </div>

              <button
                v-if="authStore.canEdit"
                type="button"
                class="period-menu-btn"
                aria-label="Actions du dossier d'archive"
                @click.stop="mobileActionFolder = folder"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="period-menu-svg">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
                </svg>
              </button>
            </article>
          </div>

          <Pagination
            v-model="foldersCurrentPage"
            :totalItems="sortedFolders.length"
            :pageSize="foldersPageSize"
            :hideOnSinglePage="false"
          />
        </div>

        <div v-else class="empty-area">
          <emptyCards
            title="Dossiers archivés"
            mainText="Aucun dossier d'archive ne correspond à votre recherche."
            subtitle="Vérifiez l'orthographe ou essayez une autre date."
            :showAddButton="false"
          />
        </div>
      </div>

      <div v-else class="empty-area">
        <emptyCards
          v-if="!isOnline"
          title="Dossiers archivés"
          mainText="Vous n'êtes pas connecté à internet"
          subtitle="Vérifiez votre connexion internet et réessayez."
          :showAddButton="false"
          :isOffline="true"
        />
        <emptyCards
          v-else
          title="Dossiers archivés"
          mainText="Aucun dossier archivé."
          subtitle="Lorsque vous archivez un dossier, un grand dossier daté est créé automatiquement ici."
          :showAddButton="false"
        />
      </div>
    </template>

    <!-- VUE 2 : À L'INTÉRIEUR D'UN GRAND DOSSIER (cartes tactiles 100% mobiles) -->
    <template v-else>
      <div v-if="dossiersInOpenedFolder.length > 0" class="content-container">
        <div v-if="filteredDossiers.length > 0" class="flex-1 flex flex-col gap-3">
          <div class="archive-dossiers-stack">
            <MobileDossierRowCard
              v-for="d in paginatedDossiers"
              :key="d.id"
              :dossier="d"
              :canEdit="authStore.canEdit"
              :isOnline="isOnline"
              @open="openDossier(d)"
              @details="openDossierDetails(d)"
              @edit="openDossierEdit(d)"
              @unarchive="handleUnarchive(d)"
              @delete="openDossierDelete(d)"
            />
          </div>

          <Pagination
            v-model="currentPage"
            :totalItems="filteredDossiers.length"
            :pageSize="pageSize"
            :hideOnSinglePage="false"
          />
        </div>

        <div v-else class="empty-area">
          <emptyCards
            :title="openedFolder.name"
            mainText="Aucun dossier ne correspond à ce statut ou à cette recherche."
            subtitle="Changez le filtre de statut ou vérifiez l'orthographe."
            :showAddButton="false"
          />
        </div>
      </div>

      <div v-else class="empty-area">
        <LogoLoader v-if="dossierStore.isLoading" size="md" label="Chargement des dossiers..." />
        <emptyCards
          v-else
          :title="openedFolder.name"
          mainText="Ce dossier d'archive est vide."
          subtitle="Les dossiers archivés à cette date apparaîtront ici."
          :showAddButton="false"
        />
      </div>
    </template>

    <!-- Modales Dossiers -->
    <detailsModale
      :isOpen="isDossierDetailsOpen"
      :item="dossierDetailsItem"
      @close="isDossierDetailsOpen = false"
      @action="onDossierDetailsAction"
    />

    <editDossierModale
      :isOpen="isDossierEditOpen"
      :dossier="editingDossier"
      @close="isDossierEditOpen = false"
      @updated="onDossierUpdated"
    />

    <!-- Modale suppression d'un dossier individuel (corbeille) -->
    <deleteModale
      :isOpen="isDossierDeleteOpen"
      :isLoading="isDeletingDossier"
      :isSuccess="isDeleteDossierSuccess"
      :itemName="dossierToDelete?.title || 'ce dossier'"
      :isFolder="true"
      title="Mettre le dossier à la corbeille"
      description="Êtes-vous sûr de vouloir envoyer ce dossier dans la corbeille ?"
      subtext="Vous pourrez le restaurer depuis la corbeille."
      successTitle="Dossier déplacé vers la corbeille"
      successSubtitle="Le dossier a été déplacé dans la corbeille."
      @close="isDossierDeleteOpen = false; isDeleteDossierSuccess = false"
      @delete="confirmDeleteDossier"
    />

    <!-- Modale suppression d'un grand dossier daté (envoie tous ses dossiers à la corbeille) -->
    <deleteModale
      :isOpen="isFolderDeleteOpen"
      :isLoading="isDeletingFolder"
      :isSuccess="isDeleteFolderSuccess"
      :itemName="folderToDelete?.name || 'ce grand dossier'"
      :isFolder="true"
      title="Supprimer le grand dossier d'archive"
      :description="folderDeleteDescription"
      subtext="Tous les dossiers clients qu'il contient seront déplacés dans la corbeille."
      successTitle="Grand dossier supprimé"
      successSubtitle="Tous les dossiers contenus ont été envoyés à la corbeille."
      @close="isFolderDeleteOpen = false; isDeleteFolderSuccess = false"
      @delete="confirmDeleteFolder"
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

    <BottomSheet
      :isOpen="!!mobileActionFolder"
      :title="mobileActionFolder?.name || 'Archive'"
      :subtitle="mobileActionFolder ? `${mobileActionFolder.dossiers_count} dossier${mobileActionFolder.dossiers_count > 1 ? 's' : ''}` : ''"
      @close="mobileActionFolder = null"
    >
      <div class="period-sheet-actions">
        <button type="button" class="period-sheet-btn" @click="triggerFolderOpen">
          Ouvrir cette archive
        </button>
        <button
          v-if="authStore.canEdit"
          type="button"
          class="period-sheet-btn is-danger"
          :disabled="!isOnline"
          @click="triggerFolderDelete"
        >
          Mettre à la corbeille
        </button>
      </div>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import MobileDossierRowCard from '../../mobile/MobileDossierRowCard.vue';
import BottomSheet from '../../mobile/BottomSheet.vue';
import emptyCards from '../../cards/emptyCards.vue';
import LogoLoader from '../../tools/LogoLoader.vue';
import Pagination from '../../tools/Pagination.vue';
import detailsModale, { type ItemDetails } from '../../modale/detailsModale.vue';
import editDossierModale from '../../modale/editDossierModale.vue';
import deleteModale from '../../modale/deleteModale.vue';
import SuccesModale from '../../modale/succesModale.vue';
import {
  useClientDossierStore,
  type ArchiveFolder,
  type Dossier,
} from '../../../stores/dossierStore';
import { useAuthStore } from '../../../stores/authStore';
import { sortDossiers } from '../../../helpers/dossierSort';
import { useNetworkStatus } from '../../../services/network';

const { isOnline } = useNetworkStatus();

const props = withDefaults(
  defineProps<{
    searchQuery?: string;
    statutFilter?: string;
    sortBy?: string;
    folderSortBy?: string;
  }>(),
  {
    searchQuery: '',
    statutFilter: 'ALL',
    sortBy: 'date_desc',
    folderSortBy: 'date_desc',
  },
);

const emit = defineEmits<{
  (e: 'folder-change', folder: ArchiveFolder | null): void;
}>();

const router = useRouter();
const dossierStore = useClientDossierStore();
const authStore = useAuthStore();

const pageSize = 10;
const currentPage = ref(1);
const foldersPageSize = 12;
const foldersCurrentPage = ref(1);
const openedFolderId = ref<string | null>(null);
const mobileActionFolder = ref<ArchiveFolder | null>(null);

function triggerFolderOpen() {
  const folder = mobileActionFolder.value;
  mobileActionFolder.value = null;
  if (folder) void openFolder(folder);
}

function triggerFolderDelete() {
  const folder = mobileActionFolder.value;
  mobileActionFolder.value = null;
  if (folder) askDeleteFolder(folder);
}

defineExpose({
  closeFolder,
});

const openedFolder = computed<ArchiveFolder | null>(() => {
  if (!openedFolderId.value) return null;
  return dossierStore.archiveFolders.find((f) => f.id === openedFolderId.value) ?? null;
});

watch(openedFolder, (folder) => {
  if (openedFolderId.value && !folder && !dossierStore.isLoading) {
    openedFolderId.value = null;
  }
  emit('folder-change', folder);
});

watch([() => props.searchQuery, () => props.statutFilter, () => props.sortBy, openedFolderId], () => {
  currentPage.value = 1;
});

// Filtrage & tri des grands dossiers datés (racine)
const filteredFolders = computed(() => {
  const q = props.searchQuery.trim().toLowerCase();
  if (!q) return dossierStore.archiveFolders;

  return dossierStore.archiveFolders.filter((folder) => {
    if (folder.name.toLowerCase().includes(q) || folder.archive_date.includes(q)) {
      return true;
    }
    return dossierStore.archivedDossiers.some(
      (d) =>
        d.archive_folder === folder.id &&
        [d.title, d.reference_affair, d.client?.nom_complet || '', d.client?.reference_client || '']
          .some((v) => (v || '').toLowerCase().includes(q)),
    );
  });
});

const sortedFolders = computed(() => {
  const copy = [...filteredFolders.value];
  copy.sort((a, b) => {
    const cmp = a.archive_date.localeCompare(b.archive_date);
    return props.folderSortBy === 'date_asc' ? cmp : -cmp;
  });
  return copy;
});

const paginatedFolders = computed(() => {
  const start = (foldersCurrentPage.value - 1) * foldersPageSize;
  return sortedFolders.value.slice(start, start + foldersPageSize);
});

watch([() => props.searchQuery, () => props.folderSortBy], () => {
  foldersCurrentPage.value = 1;
});

// Dossiers clients à l'intérieur du grand dossier ouvert
const dossiersInOpenedFolder = computed(() => {
  if (!openedFolder.value) return [];
  return dossierStore.archivedDossiers.filter((d) => d.archive_folder === openedFolder.value!.id);
});

const filteredDossiers = computed(() => {
  const q = props.searchQuery.trim().toLowerCase();
  const filter = props.statutFilter;

  return dossiersInOpenedFolder.value.filter((d) => {
    const matchesStatut = filter === 'ALL' || d.statut === filter;
    if (!matchesStatut) return false;
    if (!q) return true;

    const clientName = d.client?.nom_complet || '';
    const clientRef = d.client?.reference_client || '';
    return [d.title, d.reference_affair, d.type_affair, clientName, clientRef].some((v) =>
      (v || '').toLowerCase().includes(q),
    );
  });
});

const sortedDossiers = computed(() => sortDossiers(filteredDossiers.value, props.sortBy));

const paginatedDossiers = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return sortedDossiers.value.slice(start, start + pageSize);
});

async function openFolder(folder: ArchiveFolder) {
  openedFolderId.value = folder.id;
  currentPage.value = 1;
  await dossierStore.fetchArchivedDossiers(folder.id);
}

function closeFolder() {
  openedFolderId.value = null;
}

// Modales Dossiers individuels
const isDossierDetailsOpen = ref(false);
const selectedDossier = ref<Dossier | null>(null);
const isDossierEditOpen = ref(false);
const editingDossier = ref<Dossier | null>(null);
const isDossierDeleteOpen = ref(false);
const dossierToDelete = ref<Dossier | null>(null);
const isDeletingDossier = ref(false);
const isDeleteDossierSuccess = ref(false);

// Modale suppression grand dossier daté
const isFolderDeleteOpen = ref(false);
const folderToDelete = ref<ArchiveFolder | null>(null);
const isDeletingFolder = ref(false);
const isDeleteFolderSuccess = ref(false);

const folderDeleteDescription = computed(() => {
  const count = folderToDelete.value?.dossiers_count ?? 0;
  return `Êtes-vous sûr de vouloir supprimer le grand dossier « ${folderToDelete.value?.name || ''} » (${count} dossier${count > 1 ? 's' : ''}) ?`;
});

const isSuccess = ref(false);
const successTitle = ref('');
const successSubtitle = ref('');

const dossierDetailsItem = computed<ItemDetails>(() => {
  const d = selectedDossier.value;
  if (!d) return { isFolder: true, name: 'Dossier' };
  return {
    isFolder: true,
    name: d.title,
    path: openedFolder.value ? `Archives / ${openedFolder.value.name}` : '/Archives/Docsira',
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

function openDossier(d: Dossier) {
  router.push(`/dashboard/affairs/${d.id}`);
}

function openDossierDetails(d: Dossier) {
  selectedDossier.value = d;
  isDossierDetailsOpen.value = true;
}

function onDossierDetailsAction() {
  if (selectedDossier.value) {
    isDossierDetailsOpen.value = false;
    openDossier(selectedDossier.value);
  }
}

function openDossierEdit(d: Dossier) {
  if (!authStore.canEdit) return;
  editingDossier.value = d;
  isDossierEditOpen.value = true;
}

function onDossierUpdated() {
  isDossierEditOpen.value = false;
  successTitle.value = 'Dossier mis à jour';
  successSubtitle.value = 'Les informations du dossier ont été modifiées avec succès.';
  isSuccess.value = true;
}

async function handleUnarchive(d: Dossier) {
  if (!authStore.canEdit) return;
  const ok = await dossierStore.restoreDossier(d.id);
  if (ok) {
    successTitle.value = 'Dossier restauré';
    successSubtitle.value = 'Le dossier a été retiré des archives et réintégré à votre espace de travail.';
    isSuccess.value = true;
  }
}

function openDossierDelete(d: Dossier) {
  if (!authStore.canEdit) return;
  dossierToDelete.value = d;
  isDeleteDossierSuccess.value = false;
  isDossierDeleteOpen.value = true;
}

async function confirmDeleteDossier() {
  if (!authStore.canEdit || !dossierToDelete.value) return;
  isDeletingDossier.value = true;
  const ok = await dossierStore.deleteDossier(dossierToDelete.value.id);
  isDeletingDossier.value = false;
  if (ok) {
    isDeleteDossierSuccess.value = true;
    setTimeout(() => {
      isDossierDeleteOpen.value = false;
      isDeleteDossierSuccess.value = false;
    }, 1200);
  }
}

function askDeleteFolder(folder: ArchiveFolder) {
  if (!authStore.canEdit) return;
  folderToDelete.value = folder;
  isDeleteFolderSuccess.value = false;
  isFolderDeleteOpen.value = true;
}

async function confirmDeleteFolder() {
  if (!authStore.canEdit || !folderToDelete.value) return;
  const targetId = folderToDelete.value.id;
  isDeletingFolder.value = true;
  const res = await dossierStore.deleteArchiveFolder(targetId);
  isDeletingFolder.value = false;
  if (res.ok) {
    if (openedFolderId.value === targetId) {
      openedFolderId.value = null;
    }
    isDeleteFolderSuccess.value = true;
    setTimeout(() => {
      isFolderDeleteOpen.value = false;
      isDeleteFolderSuccess.value = false;
    }, 1200);
  }
}

onMounted(async () => {
  await Promise.all([
    dossierStore.fetchArchiveFolders(),
    dossierStore.fetchArchivedDossiers(),
  ]);
});
</script>

<style scoped>
.archive-tab-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.folder-breadcrumb-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.35rem 0.5rem 0.6rem;
  border-bottom: 1px solid #eef2f7;
}

.breadcrumb-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-back-folders {
  padding: 0.42rem 0.85rem;
  border-radius: 8px;
  border: 1px solid #dbe3ee;
  background: #ffffff;
  color: var(--primary-color, #005792);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.btn-back-folders:hover {
  background: #eef4fb;
  border-color: rgba(0, 87, 146, 0.35);
}

.folder-heading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.opened-folder-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--blues-color, #002945);
  text-align: left;
}

.opened-folder-count {
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 600;
}

.content-container {
  padding: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.loader-area,
.empty-area {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 0;
}

.archive-periods-list,
.archive-dossiers-stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.archive-period-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.9rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.archive-period-card:active {
  transform: scale(0.98);
}

.period-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #eff6ff;
  color: var(--brand-primary, #005792);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.period-svg {
  width: 22px;
  height: 22px;
}

.period-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}

.period-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.period-name {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.period-count-badge {
  flex-shrink: 0;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: var(--brand-primary, #005792);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
}

.period-preview {
  margin: 0;
  font-size: 0.76rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.period-menu-btn {
  width: 44px;
  height: 44px;
  margin-right: -6px;
  padding: 0;
  border: none;
  border-radius: 12px;
  background: #f8fafc;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.period-menu-svg {
  width: 20px;
  height: 20px;
}

.period-sheet-actions {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.period-sheet-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.92rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.period-sheet-btn.is-danger {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.period-sheet-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
