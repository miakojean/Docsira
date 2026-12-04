<template>
  <div class="affair-detail-section">
    <!-- En-tête de l'affaire -->
    <header class="affair-header">
      <div class="header-left">
        <button type="button" class="back-btn" title="Retour aux dossiers" @click="goBack">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>

        <div class="header-info">
          <div class="header-title-row">
            <h3 class="page-title">{{ dossier?.title || 'Dossier' }}</h3>
          </div>
          <div v-if="dossier" class="page-subtitle-row">
            <span class="ref-text">{{ dossier.reference_affair }}</span>
            <span v-if="dossier.created_by_name" class="creator-badge">Créé par {{ dossier.created_by_name }}</span>
          </div>
        </div>
      </div>

      <div v-if="authStore.canEdit" class="header-actions">
        <!-- Bouton Ajouter un document -->
        <button
          type="button"
          class="add-btn"
          data-tour="affair-add-doc"
          :class="{ 'is-icon-only': isCommentsOpen }"
          :disabled="docStore.isUploading"
          title="Ajouter un document et choisir sa catégorie SIRA"
          aria-label="Ajouter un document"
          @click="openUploadDocModal()"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="header-action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span v-if="!isCommentsOpen">{{ docStore.isUploading ? 'Ajout en cours...' : 'Ajouter un document' }}</span>
        </button>
      </div>
    </header>

    <!-- Message d'erreur éventuel -->
    <div v-if="docStore.errorMessage" class="error-banner">
      <span>{{ docStore.errorMessage }}</span>
      <button type="button" class="error-close" @click="docStore.errorMessage = ''">×</button>
    </div>

    <!-- Zone de contenu des fichiers -->
    <div
      class="files-workspace"
      :class="{ 'is-drag-over': isDraggingOver && authStore.canEdit }"
      @dragover.prevent="isDraggingOver = authStore.canEdit"
      @dragleave.prevent="isDraggingOver = false"
      @drop.prevent="onDropFiles"
    >
      <!-- État de chargement initial -->
      <div v-if="docStore.isLoading" class="loading-state">
        <LogoLoader size="lg" />
        <p>Chargement des documents du dossier...</p>
      </div>

      <!-- ÉTAT VIDE -->
      <div v-else-if="isEmptyCurrentView" class="empty-state-wrapper">
        <div class="empty-state" :class="{ 'is-readonly': !authStore.canEdit }" @click="authStore.canEdit && openUploadDocModal()">
          <div class="empty-icon-circle">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.3" stroke="currentColor" class="size-12 empty-icon">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </div>
          <h3 class="empty-title">Ce dossier est vide</h3>
          <p class="empty-text">
            Aucun document n'a encore été ajouté à ce dossier client.
          </p>

          <div v-if="authStore.canEdit" class="empty-buttons-row" @click.stop>
            <button
              type="button"
              class="empty-cta-btn"
              data-tour="affair-empty-add-doc"
              :disabled="docStore.isUploading"
              @click="openUploadDocModal()"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-4">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
              </svg>
              <span>Ajouter un document</span>
            </button>
          </div>
          <span v-if="authStore.canEdit" class="empty-hint">Ou glissez-déposez vos documents PDF, Word ou images ici</span>
          <span v-else class="empty-hint">Accès en lecture seule — vous pouvez laisser un commentaire dans le panneau à droite.</span>
        </div>
      </div>

      <!-- LISTE / GRILLE DES FICHIERS -->
      <div v-else class="files-content-area">
        <div class="file-list--grid" data-tour="affair-files-grid">
          <myfileCards 
            v-for="doc in paginatedDocuments"
            :key="doc.id"
            :document="doc"
            :canEdit="authStore.canEdit"
            @open="openDocument"
            @preview="openDocument"
            @details="openDocDetails"
            @download="downloadDocument"
            @share="openShareModal"
            @versions="openVersionsModal"
            @rename="openRename"
            @delete="openDelete"
            @move="openMoveDocModal(doc)"
          />
        </div>

        <Pagination
          v-model="currentPage"
          :totalItems="totalCurrentItems"
          :pageSize="pageSize"
          :hideOnSinglePage="true"
        />
      </div>
    </div>

    <!-- Input invisible pour sélectionner des fichiers sur le disque (fallback) -->
    <input
      :ref="(el) => { diskFileInputRef = (el as HTMLInputElement | null); }"
      type="file"
      multiple
      :accept="ALLOWED_DOCUMENT_ACCEPT"
      class="hidden-file-input"
      @change="onDiskFileInputChange"
    />

    <!-- MODALES -->
    <filePreviewModale
      :preview="preview"
      :allowNewVersion="authStore.canEdit"
      :isUploadingVersion="docStore.isUploading"
      @close="closePreview"
      @download="downloadDocument"
      @uploadNewVersion="handleReplaceFromPreview"
    />

    <renameDocModale
      :isOpen="!!renamingDoc"
      :initialName="renamingDoc?.title"
      :isLoading="isRenaming"
      :errorMessage="docStore.errorMessage"
      @close="renamingDoc = null"
      @rename="confirmRename"
    />

    <moveDocModale
      :isOpen="isMoveDocModalOpen"
      :document="docToMove"
      :otherDossiers="otherDossiers"
      :isMoving="isMovingDoc"
      @close="isMoveDocModalOpen = false"
      @confirm="confirmMoveDoc"
    />

    <linkModale
      :isOpen="isShareModalOpen"
      :document="docToShare"
      :targetTitle="shareTargetTitle"
      :description="shareDescription"
      :links="shareLinks"
      :isLoading="isShareLoading"
      :isCreating="isShareCreating"
      :errorMessage="shareError"
      @close="closeShareModal"
      @create="createNewShareLink"
      @revoke="revokeExistingShareLink"
    />

    <detail-modale
      :isOpen="isDetailsOpen"
      :file="docForDetails || {}"
      :folder-name="dossier?.title || ''"
      :canEdit="authStore.canEdit"
      @close="isDetailsOpen = false"
      @preview="previewDetailsDocument"
      @share="openCollaboratorSettings"
      @download="downloadDetailsDocument"
      @edit="renameDetailsDocument"
      @delete="deleteDetailsDocument"
      @versions="openDetailsVersions"
      @changeCategory="changeDocumentCategory($event.doc, $event.category)"
    />

    <!-- Historique et ajout de versions -->
    <documentVersionsModale
      :isOpen="isVersionsModalOpen"
      :document="versionsModalDoc"
      :canEdit="authStore.canEdit"
      :isUploading="docStore.isUploading"
      :errorMessage="docStore.errorMessage"
      @close="closeVersionsModal"
      @preview="openDocument"
      @download="downloadDocument"
      @uploadVersion="handleUploadNewVersion"
      @restoreVersion="handleRestoreVersion"
    />

    <deleteModale
      :isOpen="isDeleteOpen"
      :isLoading="isDeleting"
      :isSuccess="false"
      :itemName="docToDelete?.title || 'ce document'"
      :isFolder="false"
      title="Mettre à la corbeille"
      description="Êtes-vous sûr de vouloir déplacer ce document dans la corbeille ?"
      subtext="Vous pourrez le restaurer depuis la corbeille du cabinet."
      @close="isDeleteOpen = false"
      @delete="confirmDelete"
    />

    <!-- Modale d'ajout de document avec choix direct de la catégorie SIRA -->
    <uploadDocModale
      :isOpen="isUploadDocModalOpen"
      :dossier="dossier"
      :initialFiles="filesForUpload"
      :isUploading="docStore.isUploading"
      :errorMessage="docStore.errorMessage"
      @close="closeUploadDocModal"
      @upload="handleUploadDocs"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import myfileCards from '../../cards/myfileCards.vue';
import deleteModale from '../../modale/deleteModale.vue';
import detailModale from '../../modale/detailModale.vue';
import filePreviewModale from '../../modale/filePreviewModale.vue';
import renameDocModale from '../../modale/renameDocModale.vue';
import moveDocModale from '../../modale/moveDocModale.vue';
import linkModale from '../../modale/linkModale.vue';
import uploadDocModale from '../../modale/uploadDocModale.vue';
import documentVersionsModale from '../../modale/documentVersionsModale.vue';
import LogoLoader from '../../tools/LogoLoader.vue';
import Pagination from '../../tools/Pagination.vue';
import { ALLOWED_DOCUMENT_ACCEPT } from '../../../helpers/documentFormats';
import type { AffairDocumentsController } from '../../../composables/useAffairDocuments';
import { useAuthStore } from '../../../stores/authStore';

const authStore = useAuthStore();

const props = defineProps<{
  affair: AffairDocumentsController;
}>();

defineEmits<{
  (e: 'showSira'): void;
}>();

const {
  dossier,
  docStore,
  currentDocuments,
  isEmptyCurrentView,
  isDraggingOver,
  diskFileInputRef,
  isMoveDocModalOpen,
  docToMove,
  otherDossiers,
  isMovingDoc,
  openMoveDocModal,
  confirmMoveDoc,
  goBack,
  onDiskFileInputChange,
  onDropFiles,
  preview,
  openDocument,
  closePreview,
  downloadDocument,
  renamingDoc,
  isRenaming,
  openRename,
  confirmRename,
  isShareModalOpen,
  docToShare,
  shareTargetTitle,
  shareDescription,
  shareLinks,
  isShareLoading,
  isShareCreating,
  shareError,
  openShareModal,
  closeShareModal,
  createNewShareLink,
  revokeExistingShareLink,
  isDetailsOpen,
  docForDetails,
  openDocDetails,
  previewDetailsDocument,
  openCollaboratorSettings,
  downloadDetailsDocument,
  renameDetailsDocument,
  deleteDetailsDocument,
  isDeleteOpen,
  docToDelete,
  isDeleting,
  openDelete,
  confirmDelete,
  changeDocumentCategory,
  isVersionsModalOpen,
  versionsModalDoc,
  openVersionsModal,
  closeVersionsModal,
  openDetailsVersions,
  handleUploadNewVersion,
  handleRestoreVersion,
  handleReplaceFromPreview,
  isUploadDocModalOpen,
  filesForUpload,
  openUploadDocModal,
  closeUploadDocModal,
  handleUploadDocs,
  isCommentsOpen,
} = props.affair;

const currentPage = ref(1);
const pageSize = 12;

watch(() => dossier.value?.id, () => {
  currentPage.value = 1;
});

const totalCurrentItems = computed(() => currentDocuments.value.length);

const paginatedDocuments = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return currentDocuments.value.slice(start, start + pageSize);
});
</script>

<style scoped>
.page-subtitle-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.2rem;
  flex-wrap: wrap;
}

.sira-badge-chevron {
  color: #93c5fd;
}
.affair-detail-section {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  background: #f1f3f5;
}

/* === EN-TÊTE === */
.affair-header {
  padding: 1rem 1.5rem;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
}

.back-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.back-btn:hover {
  background: #f3f4f6;
  color: #111827;
  border-color: #d1d5db;
}

.header-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.header-title-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.page-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 500;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.page-subtitle {
  margin: 0.2rem 0 0;
  font-size: 0.82rem;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.ref-text {
  font-weight: 600;
  color: #4b5563;
  font-size: 0.82rem;
}

.page-subtitle-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.2rem;
}

.creator-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 0.1rem 0.55rem;
  border-radius: 999px;
}

/* === ACTIONS D'EN-TÊTE === */
.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

.new-folder-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  background: #ffffff;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.new-folder-btn:hover {
  background: #f9fafb;
  color: #111827;
  border-color: #9ca3af;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  background: var(--primary-color, #2563eb);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px rgba(37, 99, 235, 0.2);
}

.add-btn:hover:not(:disabled) {
  background: var(--primary-color-dark, #1d4ed8);
}

.add-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.header-action-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.new-folder-btn.is-icon-only,
.add-btn.is-icon-only {
  width: 40px;
  height: 40px;
  padding: 0;
  justify-content: center;
}

.new-folder-btn.is-icon-only .header-action-icon,
.add-btn.is-icon-only .header-action-icon {
  width: 22px;
  height: 22px;
}

/* === BARRE DU FIL D'ARIANE / NAVIGATION SOUS-DOSSIERS === */
.folder-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 1.5rem;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  gap: 1rem;
  flex-shrink: 0;
}

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 0.85rem;
  font-weight: 500;
  padding: 0.3rem 0.6rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.breadcrumb-item:hover {
  background: #f3f4f6;
  color: #111827;
}

.breadcrumb-item.active {
  color: #2563eb;
  font-weight: 600;
  background: #eff6ff;
}

.breadcrumb-separator {
  color: #cbd5e1;
  font-size: 0.85rem;
  font-weight: 600;
}

.current-folder-actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.folder-quick-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.65rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #4b5563;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.folder-quick-btn:hover {
  background: #f3f4f6;
  color: #111827;
  border-color: #d1d5db;
}

.folder-quick-btn.is-danger {
  color: #dc2626;
  border-color: #fecaca;
}

.folder-quick-btn.is-danger:hover {
  background: #fef2f2;
}

/* === BANNIÈRE D'ERREUR === */
.error-banner {
  margin: 0.75rem 1.5rem 0;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.error-close {
  background: none;
  border: none;
  color: #dc2626;
  font-size: 1.25rem;
  cursor: pointer;
  line-height: 1;
}

/* === ESPACE DES FICHIERS === */
.files-workspace {
  flex: 1;
  width: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: background-color 0.2s ease;
}

.files-workspace.is-drag-over {
  background: #e0e7ff;
}

.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: #64748b;
  font-size: 0.95rem;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #e2e8f0;
  border-top-color: var(--primary-color, #2563eb);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* === ÉTAT VIDE ÉLÉGANT === */
.empty-state-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.empty-state {
  width: 100%;
  max-width: 540px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3.5rem 2rem;
  background: #ffffff;
  border: 2px dashed #cbd5e1;
  border-radius: 20px;
  text-align: center;
  gap: 0.75rem;
  cursor: pointer;
  transition: all 0.25s ease;
}

.empty-state:hover {
  border-color: var(--primary-color, #2563eb);
  background: #f8faff;
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.08);
}

.empty-icon-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #eff6ff;
  color: var(--primary-color, #2563eb);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
  transition: transform 0.25s ease;
}

.empty-state:hover .empty-icon-circle {
  transform: scale(1.08);
}

.empty-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}

.empty-text {
  margin: 0;
  font-size: 0.9rem;
  color: #64748b;
  max-width: 380px;
}

.empty-buttons-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
}

.empty-cta-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.4rem;
  background: var(--primary-color, #2563eb);
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
  transition: all 0.2s ease;
}

.empty-cta-btn:hover:not(:disabled) {
  background: var(--primary-color-dark, #1d4ed8);
  transform: translateY(-1px);
}

.empty-secondary-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.4rem;
  background: #ffffff;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-secondary-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
  color: #111827;
  transform: translateY(-1px);
}

.empty-hint {
  font-size: 0.78rem;
  color: #94a3b8;
  margin-top: 0.25rem;
}

/* === LISTE ET GRILLE DES FICHIERS === */
.files-content-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
}

.file-list--grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
  gap: 0.9rem;
  align-content: start;
}

.hidden-file-input {
  display: none !important;
}

.size-4 {
  width: 1rem;
  height: 1rem;
}

.size-12 {
  width: 3rem;
  height: 3rem;
}

@media (max-width: 768px) {
  .affair-header {
    padding: 0.7rem 0.85rem;
    gap: 0.6rem;
  }

  .page-title {
    font-size: 1rem;
  }

  .page-subtitle-row {
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .add-btn {
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
  }

  .empty-state-wrapper {
    padding: 1rem;
  }

  .empty-state {
    padding: 1.75rem 1.1rem;
  }

  .file-list--grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
}

@media (max-width: 480px) {
  .add-btn span {
    display: none;
  }

  .add-btn {
    width: 40px;
    height: 40px;
    padding: 0;
    justify-content: center;
  }
}
</style>