<template>
  <div class="archive-tab-content">
    <div v-if="dossierStore.isLoading && dossierStore.archiveFolders.length === 0 && dossierStore.archivedDossiers.length === 0" class="loader-area">
      <LogoLoader size="lg" label="Chargement des archives..." />
    </div>

    <!-- VUE 1 : GRANDS DOSSIERS REGROUPÉS PAR DATE -->
    <template v-else-if="!openedFolder">
      <div v-if="dossierStore.archiveFolders.length > 0" class="content-container">
        <div v-if="filteredFolders.length > 0" class="flex-1 flex flex-col justify-between gap-4">
          <div class="folders-grid">
            <ArchiveDateFolderCard
              v-for="folder in paginatedFolders"
              :key="folder.id"
              :folder="folder"
              :canEdit="authStore.canEdit"
              @open="openFolder"
              @delete="askDeleteFolder"
            />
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

    <!-- VUE 2 : À L'INTÉRIEUR D'UN GRAND DOSSIER (tri par statut actif ici) -->
    <template v-else>
      <div class="folder-breadcrumb-bar">
        <div class="breadcrumb-left">
          <button type="button" class="btn-back-folders" @click="closeFolder">
            ← Retour aux archives
          </button>
          <div class="folder-heading">
            <h4 class="opened-folder-title">{{ openedFolder.name }}</h4>
            <span class="opened-folder-count">
              {{ dossiersInOpenedFolder.length }} dossier{{ dossiersInOpenedFolder.length > 1 ? 's' : '' }}
            </span>
          </div>
        </div>
      </div>

      <div v-if="dossiersInOpenedFolder.length > 0" class="content-container">
        <div v-if="filteredDossiers.length > 0" class="flex-1 flex flex-col justify-between gap-4">
          <div class="dossiers-grid">
            <affairsCards
              v-for="d in paginatedDossiers"
              :key="d.id"
              :dossier="d"
              :isClientCard="false"
              :canEdit="authStore.canEdit"
              @goTo="openDossier(d)"
              @open="openDossier(d)"
              @details="openDossierDetails(d)"
              @edit="openDossierEdit(d)"
              @rename="openDossierEdit(d)"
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import affairsCards from '../../cards/affairsCards.vue';
import ArchiveDateFolderCard from './ArchiveDateFolderCard.vue';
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
const foldersPageSize = 10;
const foldersCurrentPage = ref(1);
const openedFolderId = ref<string | null>(null);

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
  padding: 0.65rem 0.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
}

.loader-area,
.empty-area {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.folders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 1.15rem 0.75rem;
  width: 100%;
  padding-bottom: 1rem;
}

.dossiers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
  gap: 1.25rem 0.75rem;
  width: 100%;
  padding-bottom: 1rem;
}

@media (max-width: 640px) {
  .folders-grid,
  .dossiers-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    justify-items: center;
    gap: 0.85rem 0.5rem;
  }

  .folder-breadcrumb-bar {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .btn-back-folders {
    width: 100%;
    justify-content: center;
  }
}
</style>
