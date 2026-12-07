<template>
  <div class="affair-detail-section">
    <!-- Stepper SIRA interactif en haut des Pièces -->
    <div v-if="!isEmptyCurrentView || siraCategoryFilter !== 'ALL'" class="sira-stepper-wrap">
      <div class="sira-stepper-scroll" role="tablist" aria-label="Filtrer par étape SIRA">
        <button
          type="button"
          class="stepper-chip"
          :class="{ active: siraCategoryFilter === 'ALL' }"
          @click="siraCategoryFilter = 'ALL'"
        >
          <span>Tout</span>
          <span class="stepper-count">{{ currentDocuments.length }}</span>
        </button>

        <button
          v-for="step in SIRA_STEPS"
          :key="step.category"
          type="button"
          class="stepper-chip"
          :class="{
            active: siraCategoryFilter === step.category,
            reached: dossierProgression >= step.threshold,
          }"
          @click="siraCategoryFilter = step.category"
        >
          <span v-if="dossierProgression >= step.threshold" class="step-check" aria-hidden="true">✓</span>
          <span>{{ step.label }}</span>
          <span class="stepper-count">{{ categoryCounts[step.category] || 0 }}</span>
        </button>
      </div>
    </div>

    <!-- Message d'erreur éventuel -->
    <div v-if="docStore.errorMessage" class="error-banner">
      <span>{{ docStore.errorMessage }}</span>
      <button type="button" class="error-close" @click="docStore.errorMessage = ''">×</button>
    </div>

    <!-- Zone de contenu des fichiers -->
    <div class="files-workspace">
      <div v-if="docStore.isLoading" class="loading-state">
        <LogoLoader size="lg" />
        <p>Chargement des documents du dossier...</p>
      </div>

      <!-- ÉTAT VIDE -->
      <div v-else-if="filteredDocuments.length === 0" class="empty-state-wrapper">
        <div class="empty-state">
          <div class="empty-icon-circle">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.3" stroke="currentColor" class="empty-icon">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </div>
          <h3 class="empty-title">
            {{ siraCategoryFilter === 'ALL' ? 'Ce dossier est vide' : 'Aucune pièce dans cette étape' }}
          </h3>
          <p class="empty-text">
            {{
              siraCategoryFilter === 'ALL'
                ? "Appuyez sur + pour scanner ou importer un document."
                : "Sélectionnez « Tout » ou ajoutez une pièce pour cette phase SIRA."
            }}
          </p>

          <button
            v-if="authStore.canEdit"
            type="button"
            class="empty-cta-btn"
            data-tour="affair-empty-add-doc"
            :disabled="docStore.isUploading || !isOnline"
            @click="isAddSheetOpen = true"
          >
            <span>Ajouter / Scanner un document</span>
          </button>
        </div>
      </div>

      <!-- LISTE 100% CARTES TACTILES -->
      <div v-else class="files-content-area">
        <div class="mobile-docs-list" data-tour="affair-files-grid">
          <myfileCards
            v-for="doc in paginatedDocuments"
            :key="doc.id"
            :document="doc"
            :canEdit="authStore.canEdit"
            :isOnline="isOnline"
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
          :totalItems="filteredDocuments.length"
          :pageSize="pageSize"
          :hideOnSinglePage="true"
        />
      </div>
    </div>

    <!-- FAB + en zone du pouce -->
    <button
      v-if="authStore.canEdit"
      type="button"
      class="fab-add-doc"
      data-tour="affair-add-doc"
      aria-label="Ajouter ou scanner un document"
      :disabled="docStore.isUploading || !isOnline"
      @click="isAddSheetOpen = true"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.4" stroke="currentColor" class="fab-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    </button>

    <!-- Bottom Sheet d'ajout direct (Caméra ou Fichier) -->
    <BottomSheet
      :isOpen="isAddSheetOpen"
      title="Ajouter un document"
      :subtitle="dossier?.title || ''"
      @close="isAddSheetOpen = false"
    >
      <div class="add-choices-grid">
        <button type="button" class="add-choice-btn is-camera" @click="triggerQuickCamera">
          <div class="choice-icon-box">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="choice-svg">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
            </svg>
          </div>
          <div class="choice-copy">
            <strong>Prendre une photo (Caméra)</strong>
            <span>Numériser une pièce papier</span>
          </div>
        </button>

        <button type="button" class="add-choice-btn is-file" @click="triggerQuickFilePicker">
          <div class="choice-icon-box">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="choice-svg">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div class="choice-copy">
            <strong>Importer un fichier</strong>
            <span>PDF, Word (.doc, .docx) ou Image</span>
          </div>
        </button>
      </div>
    </BottomSheet>

    <!-- Inputs cachés caméra / fichiers -->
    <input
      ref="quickCameraRef"
      type="file"
      accept="image/*"
      capture="environment"
      class="hidden-file-input"
      @change="onQuickInputFiles"
    />
    <input
      ref="quickFileRef"
      type="file"
      multiple
      :accept="ALLOWED_DOCUMENT_ACCEPT"
      class="hidden-file-input"
      @change="onQuickInputFiles"
    />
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
      :allowNewVersion="authStore.canEdit && isOnline"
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
      :canEdit="authStore.canEdit && isOnline"
      @close="isDetailsOpen = false"
      @preview="previewDetailsDocument"
      @share="openCollaboratorSettings"
      @download="downloadDetailsDocument"
      @edit="renameDetailsDocument"
      @delete="deleteDetailsDocument"
      @versions="openDetailsVersions"
      @changeCategory="changeDocumentCategory($event.doc, $event.category)"
    />

    <documentVersionsModale
      :isOpen="isVersionsModalOpen"
      :document="versionsModalDoc"
      :canEdit="authStore.canEdit && isOnline"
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
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import myfileCards from '../../cards/myfileCards.vue';
import BottomSheet from '../../mobile/BottomSheet.vue';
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
import { consumeSharedFiles } from '../../../helpers/pwaShareTarget';
import type { AffairDocumentsController } from '../../../composables/useAffairDocuments';
import { useAuthStore } from '../../../stores/authStore';
import { SIRA_STEPS } from '../../../stores/siraStore';
import { useNetworkStatus } from '../../../services/network';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { isOnline } = useNetworkStatus();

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
  diskFileInputRef,
  isMoveDocModalOpen,
  docToMove,
  otherDossiers,
  isMovingDoc,
  openMoveDocModal,
  confirmMoveDoc,
  onDiskFileInputChange,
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
} = props.affair;

const siraCategoryFilter = ref<string>('ALL');
const currentPage = ref(1);
const pageSize = 12;

const isAddSheetOpen = ref(false);
const quickCameraRef = ref<HTMLInputElement | null>(null);
const quickFileRef = ref<HTMLInputElement | null>(null);

const dossierProgression = computed(() => {
  if (dossier.value?.statut === 'CLOTURE' || dossier.value?.statut === 'TERMINE') return 100;
  return dossier.value?.progression ?? 10;
});

const categoryCounts = computed(() => {
  const counts: Record<string, number> = {};
  for (const doc of currentDocuments.value) {
    const key = doc.category || 'IDENTIFICATION';
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
});

const filteredDocuments = computed(() => {
  if (siraCategoryFilter.value === 'ALL') return currentDocuments.value;
  return currentDocuments.value.filter(
    (doc) => (doc.category || 'IDENTIFICATION') === siraCategoryFilter.value
  );
});

watch([() => dossier.value?.id, siraCategoryFilter], () => {
  currentPage.value = 1;
});

const paginatedDocuments = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredDocuments.value.slice(start, start + pageSize);
});

function triggerQuickCamera() {
  isAddSheetOpen.value = false;
  quickCameraRef.value?.click();
}

function triggerQuickFilePicker() {
  isAddSheetOpen.value = false;
  quickFileRef.value?.click();
}

function onQuickInputFiles(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (files.length > 0) {
    openUploadDocModal(files);
  }
}

async function handleQueryEntry() {
  if (route.query.shared === '1' && authStore.canEdit) {
    const shared = await consumeSharedFiles();
    const nextQuery = { ...route.query };
    delete nextQuery.shared;
    void router.replace({ query: nextQuery });
    if (shared.length > 0) {
      openUploadDocModal(shared);
      return;
    }
  }
  if (route.query.scan === '1' && authStore.canEdit) {
    const nextQuery = { ...route.query };
    delete nextQuery.scan;
    void router.replace({ query: nextQuery });
    isAddSheetOpen.value = true;
  }
}

watch(
  () => [route.query.scan, route.query.shared],
  () => {
    void handleQueryEntry();
  }
);

onMounted(() => {
  void handleQueryEntry();
});
</script>

<style scoped>
.affair-detail-section {
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
  min-width: 0;
  padding: 0.75rem 0.85rem 1.5rem;
  gap: 0.75rem;
  background: var(--bg-app, #f4f6fa);
}

.sira-stepper-wrap {
  width: 100%;
  min-width: 0;
}

.sira-stepper-scroll {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 0.1rem;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.sira-stepper-scroll::-webkit-scrollbar {
  display: none;
}

.stepper-chip {
  flex: 0 0 auto;
  min-height: 40px;
  padding: 0.42rem 0.8rem;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  font-size: 0.79rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  white-space: nowrap;
  cursor: pointer;
}

.stepper-chip.reached:not(.active) {
  border-color: #bbf7d0;
  background: #f0fdf4;
  color: #065f46;
}

.stepper-chip.active {
  background: var(--brand-primary, #005792);
  border-color: var(--brand-primary, #005792);
  color: #ffffff;
}

.step-check {
  font-weight: 800;
}

.stepper-count {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.08rem 0.4rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
}

.stepper-chip.active .stepper-count {
  background: rgba(255, 255, 255, 0.22);
}

.error-banner {
  padding: 0.75rem 0.9rem;
  border-radius: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.84rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.error-close {
  border: none;
  background: transparent;
  color: #dc2626;
  font-size: 1.2rem;
  cursor: pointer;
}

.files-workspace {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
  color: #64748b;
  padding: 2rem 0;
}

.empty-state-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem 0;
}

.empty-state {
  width: 100%;
  background: #ffffff;
  border: 1.5px dashed #cbd5e1;
  border-radius: 16px;
  padding: 2rem 1.25rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.empty-icon-circle {
  width: 60px;
  height: 60px;
  border-radius: 999px;
  background: #eff6ff;
  color: var(--brand-primary, #005792);
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-icon {
  width: 30px;
  height: 30px;
}

.empty-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
}

.empty-text {
  margin: 0;
  font-size: 0.85rem;
  color: #64748b;
}

.empty-cta-btn {
  min-height: 46px;
  padding: 0.65rem 1.25rem;
  border-radius: 12px;
  border: none;
  background: var(--brand-primary, #005792);
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}

.empty-cta-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.files-content-area {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.mobile-docs-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.fab-add-doc {
  position: fixed;
  right: max(16px, calc((100vw - 720px) / 2 + 16px));
  bottom: calc(86px + env(safe-area-inset-bottom, 0px));
  z-index: 65;
  width: 56px;
  height: 56px;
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

.fab-add-doc:active {
  transform: scale(0.94);
}

.fab-add-doc:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fab-svg {
  width: 26px;
  height: 26px;
}

.add-choices-grid {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.add-choice-btn {
  width: 100%;
  min-height: 64px;
  padding: 0.85rem 1rem;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  text-align: left;
  cursor: pointer;
}

.add-choice-btn.is-camera {
  border-color: #bfdbfe;
  background: #eff6ff;
}

.choice-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--brand-primary, #005792);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.add-choice-btn.is-file .choice-icon-box {
  background: var(--brand-dark, #002945);
}

.choice-svg {
  width: 22px;
  height: 22px;
}

.choice-copy {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.choice-copy strong {
  font-size: 0.94rem;
  color: var(--brand-dark, #002945);
}

.choice-copy span {
  font-size: 0.78rem;
  color: #64748b;
}

.hidden-file-input {
  display: none !important;
}
</style>