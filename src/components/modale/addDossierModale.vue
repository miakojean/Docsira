<template>
  <Teleport to="body">
    <Transition name="modal-fade" :duration="300">
      <div v-if="isOpen" class="modal-overlay" @click.self="$emit('close')">
        <form class="modal-card" role="dialog" aria-modal="true" @submit.prevent="submit">
          <div class="modal-header">
            <h3 class="modal-title">Nouveau dossier</h3>
            <button type="button" class="close-btn" @click="$emit('close')" aria-label="Fermer la modale">&times;</button>
          </div>

          <div class="border-wrapper">
            <!-- Informations du client -->
            <div class="field w-full flex flex-col gap-2">
              <label class="field-label">
                Client rattaché
                <span class="required-mark">*</span>
              </label>

              <!-- Si un client est sélectionné -->
              <div v-if="selectedClient" class="selected-client">
                <div class="info">
                  <span class="name">{{ selectedClient.nom_complet }}</span>
                  <span class="meta">
                    {{ selectedClient.reference_client }}
                    <template v-if="selectedClient.email"> · {{ selectedClient.email }}</template>
                    <template v-if="selectedClient.telephone_1"> · {{ selectedClient.telephone_1 }}</template>
                  </span>
                </div>
                <button type="button" class="change-btn" @click="selectedClient = null; search = ''">
                  Changer
                </button>
              </div>

              <!-- Sinon recherche ou création de client -->
              <div v-else class="client-selection-box">
                <div class="search-actions-row">
                  <BaseInput
                    v-model="search"
                    placeholder="Trouver un client (nom, email, tél...)"
                    autocomplete="off"
                  />
                  <addItemButton
                    btnLabel="+ Nouveau client"
                    @add="isAddClientOpen = true"
                  />
                </div>

                <!-- Résultats de la recherche -->
                <ul v-if="matchingClients.length" class="results">
                  <li v-for="c in matchingClients" :key="c.id" @click="selectClient(c)">
                    <span class="name">{{ c.nom_complet }}</span>
                    <span class="meta">
                      {{ c.reference_client }}
                      <template v-if="c.email"> · {{ c.email }}</template>
                      <template v-if="c.telephone_1"> · {{ c.telephone_1 }}</template>
                    </span>
                  </li>
                </ul>
                <p v-else-if="search.trim()" class="hint">Aucun client trouvé pour cette recherche.</p>
                <p v-else class="hint">Commencez à taper pour rechercher un client ou créez-en un nouveau.</p>

                <p v-if="dossierStore.fieldErrors.client_id" class="error-text">
                  {{ dossierStore.fieldErrors.client_id }}
                </p>
              </div>
            </div>

            <!-- Nom du dossier & Type de dossier -->
            <div class="fields-row">
              <BaseInput
                label="Nom du dossier"
                v-model="title"
                required
                placeholder="Ex : Constitution de la société SARL"
                :errorMessage="dossierStore.fieldErrors.title"
              />
              <BaseSelectInput
                label="Type de dossier"
                placeholder="Sélectionner le type de dossier"
                v-model="typeAffair"
                required
                :groups="DOSSIER_TYPE_GROUPS"
                :errorMessage="dossierStore.fieldErrors.type_affair"
              />
            </div>

            <!-- Document de départ obligatoire -->
            <div class="field initial-doc-section">
              <label class="field-label">
                Document de départ
                <span class="required-mark">*</span>
              </label>

              <BaseInput
                label="Intitulé du document"
                v-model="initialDocumentTitle"
                placeholder="Fiche de renseignement"
              />

              <div
                v-if="!initialDocument"
                class="doc-dropzone"
                :class="{ 'is-drag-over': isDragOver }"
                @dragover.prevent="isDragOver = true"
                @dragleave.prevent="isDragOver = false"
                @drop.prevent="onDropFile"
                @click="browseFile"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.6" stroke="currentColor" class="dropzone-svg">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
                </svg>
                <p class="dropzone-title">Téléverser la fiche de renseignement</p>
                <p class="dropzone-sub">Glissez-déposez un fichier ou cliquez pour parcourir · PDF, Word (.doc, .docx) ou Image (25 Mo max)</p>
              </div>

              <div v-else class="selected-doc-card">
                <div class="doc-ext-badge">{{ getExt(initialDocument.name) }}</div>
                <div class="doc-meta-copy">
                  <span class="doc-file-name" :title="initialDocument.name">{{ initialDocument.name }}</span>
                  <span class="doc-file-size">{{ formatBytes(initialDocument.size) }}</span>
                </div>
                <button type="button" class="change-btn" @click="browseFile">Changer</button>
                <button
                  type="button"
                  class="remove-doc-btn"
                  aria-label="Retirer le document"
                  @click="clearInitialDocument"
                >
                  &times;
                </button>
              </div>

              <p v-if="documentError || dossierStore.fieldErrors.initial_document" class="error-text">
                {{ documentError || dossierStore.fieldErrors.initial_document }}
              </p>

              <input
                ref="fileInputRef"
                type="file"
                :accept="ALLOWED_DOCUMENT_ACCEPT"
                class="hidden-input"
                @change="onFileInputChange"
              />
            </div>

            <!-- Message d'erreur global -->
            <p v-if="dossierStore.errorMessage" class="error-text">{{ dossierStore.errorMessage }}</p>

            <div class="modal-footer">
              <button type="button" class="btn" @click="$emit('close')">Annuler</button>
              <button type="submit" class="btn btn-primary" :disabled="!canSubmit">
                {{ dossierStore.isLoading ? 'Création...' : 'Créer le dossier' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Transition>

    <!-- Modale imbriquée pour création d'un nouveau client -->
    <addClientModale
      :isOpen="isAddClientOpen"
      :zIndex="11000"
      @close="isAddClientOpen = false"
      @created="onClientCreated"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { readFile } from '@tauri-apps/plugin-fs';
import { useClientDossierStore } from '../../stores/dossierStore';
import { useClientStore, type ClientListItem } from '../../stores/clientStore';
import { DOSSIER_TYPE_GROUPS } from '../../helpers/dossierTypes';
import {
  ALLOWED_DOCUMENT_ACCEPT,
  DOCUMENT_MIME_BY_EXT,
  TAURI_DOCUMENT_FILTERS,
  filterAllowedDocuments,
} from '../../helpers/documentFormats';
import addItemButton from '../buttons/addItemButton.vue';
import BaseInput from '../BaseInput/BaseInput.vue';
import BaseSelectInput from '../BaseInput/BaseSelectInput.vue';
import addClientModale from './addClientModale.vue';

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    defaultClient?: ClientListItem | null;
  }>(),
  {
    defaultClient: null,
  }
);
const emit = defineEmits(['close', 'created']);

const dossierStore = useClientDossierStore();
const clientStore = useClientStore();

const title = ref('');
const typeAffair = ref('CONSTITUTION');
const search = ref('');
const selectedClient = ref<ClientListItem | null>(null);
const isAddClientOpen = ref(false);
const initialDocument = ref<File | null>(null);
const initialDocumentTitle = ref('Fiche de renseignement');
const documentError = ref('');
const isDragOver = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

const matchingClients = computed(() => {
  const q = search.value.trim().toLowerCase();
  return clientStore.clients
    .filter(c => !q || [c.nom_complet, c.reference_client, c.email, c.telephone_1]
      .some(v => (v || '').toLowerCase().includes(q)))
    .slice(0, 6);
});

const canSubmit = computed(() =>
  !!selectedClient.value &&
  title.value.trim().length > 0 &&
  !!typeAffair.value &&
  !!initialDocument.value &&
  !dossierStore.isLoading
);

function getExt(name: string): string {
  const i = name.lastIndexOf('.');
  return i === -1 ? 'DOC' : name.slice(i + 1).toUpperCase();
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'Ko', 'Mo', 'Go'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function applyPickedFile(file: File | undefined) {
  if (!file) return;
  const { valid, errorMessage } = filterAllowedDocuments([file]);
  if (valid[0]) {
    initialDocument.value = valid[0];
    documentError.value = '';
  } else {
    documentError.value = errorMessage || 'Fichier invalide.';
  }
}

function clearInitialDocument() {
  initialDocument.value = null;
  documentError.value = '';
}

async function browseFile() {
  try {
    const selected = await openDialog({
      multiple: false,
      directory: false,
      title: 'Sélectionner la fiche de renseignement',
      filters: TAURI_DOCUMENT_FILTERS,
    });
    if (!selected || Array.isArray(selected)) return;
    const bytes = await readFile(selected);
    const name = selected.split(/[\\/]/).pop() || 'fiche_renseignement';
    const ext = name.split('.').pop()?.toLowerCase() || '';
    const file = new File([bytes], name, {
      type: DOCUMENT_MIME_BY_EXT[ext] || 'application/octet-stream',
    });
    applyPickedFile(file);
  } catch {
    if (fileInputRef.value) {
      fileInputRef.value.value = '';
      fileInputRef.value.click();
    }
  }
}

function onFileInputChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = '';
  applyPickedFile(file);
}

function onDropFile(event: DragEvent) {
  isDragOver.value = false;
  const file = event.dataTransfer?.files?.[0];
  applyPickedFile(file);
}

function selectClient(client: ClientListItem) {
  selectedClient.value = client;
  search.value = '';
}

function onClientCreated() {
  isAddClientOpen.value = false;
  // Sélectionne automatiquement le nouveau client créé (placé en tête de liste par clientStore)
  if (clientStore.clients.length > 0) {
    selectedClient.value = clientStore.clients[0];
    search.value = '';
  }
}

async function submit() {
  if (!canSubmit.value || !selectedClient.value || !initialDocument.value) return;
  const ok = await dossierStore.addDossier({
    title: title.value.trim(),
    client_id: selectedClient.value.id,
    type_affair: typeAffair.value,
    initial_document: initialDocument.value,
    initial_document_title: initialDocumentTitle.value.trim() || 'Fiche de renseignement',
  });
  if (ok) emit('created');
}

watch(() => props.isOpen, (open:any) => {
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) {
    title.value = '';
    search.value = '';
    typeAffair.value = 'CONSTITUTION';
    selectedClient.value = props.defaultClient ?? null;
    isAddClientOpen.value = false;
    initialDocument.value = null;
    initialDocumentTitle.value = 'Fiche de renseignement';
    documentError.value = '';
    isDragOver.value = false;
    dossierStore.errorMessage = '';
    dossierStore.fieldErrors = {};
    if (clientStore.clients.length === 0) clientStore.fetchClients();
  }
});

watch(isAddClientOpen, (open:any) => {
  if (!open && props.isOpen) {
    document.body.style.overflow = 'hidden';
  }
});

onUnmounted(() => { document.body.style.overflow = ''; });
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center;
  padding: 1.5rem; background: rgba(15, 23, 42, 0.42);
}
.modal-card {
  background: #fff; 
  border-radius: 16px; 
  padding: 1.5rem; 
  width: 100%; 
  max-width: 650px; max-height: 90vh;
  display: flex; flex-direction: column; gap: 1.25rem; overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
}

.border-wrapper {
  width: 100%;
  border: 1px solid #e8ecf1;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  border-radius: 0.75rem;
}

.modal-header { display: flex; justify-content: space-between; align-items: center; }
.modal-title { 
  margin: 0; 
  font-size: 1.15rem; 
  font-weight: 600; 
  color: #111827; 
}
.close-btn { background: none; border: none; font-size: 1.5rem; color: #9ca3af; cursor: pointer; line-height: 1; }
.close-btn:hover { color: #4b5563; }

.field { 
  display: flex; 
  flex-direction: column;
}

.field-label { 
  font-size: 0.8rem; 
  font-weight: 600; 
  color: #374151; 
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.required-mark {
  color: #ef4444;
}

.selected-client {
  display: flex; 
  align-items: center; 
  justify-content: space-between; 
  gap: 0.75rem;
  padding: 0.7rem 0.9rem; 
  background: #f8faff; 
  border-radius: 10px;
}
.info { display: flex; flex-direction: column; min-width: 0; }
.name { font-size: 0.92rem; font-weight: 500; color: #111827; }
.meta { font-size: 0.78rem; color: #6b7280; }
.change-btn { background: none; border: none; color: var(--primary-color, #2563eb); font-weight: 600; font-size: 0.8rem; cursor: pointer; }
.change-btn:hover { text-decoration: underline; }

.client-selection-box {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.search-actions-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.search-actions-row :deep(.input-group) {
  max-width: 100%;
  flex: 1;
}

.search-actions-row :deep(.outline-btn) {
  white-space: nowrap;
  flex-shrink: 0;
}

.fields-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  width: 100%;
}

.fields-row :deep(.input-group) {
  max-width: 100%;
}

@media (max-width: 640px) {
  .fields-row {
    grid-template-columns: 1fr;
  }
  .search-actions-row {
    flex-direction: column;
    align-items: stretch;
  }
}

.results { 
  list-style: none; 
  margin: 0; 
  padding: 0.25rem; 
  max-height: 160px; 
  overflow-y: auto; 
  display: flex; 
  flex-direction: column; 
  gap: 0.35rem; 
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}
.results li {
  display: flex; flex-direction: column; padding: 0.5rem 0.75rem; border-radius: 8px;
  cursor: pointer; transition: background-color 0.15s;
  background: #ffffff;
  border: 1px solid #f3f4f6;
}
.results li:hover { 
  background: #d3d6d9; 
}
.hint { margin: 0; text-align: center; color: #9ca3af; font-size: 0.82rem; padding: 0.5rem 0; }
.error-text { margin: 0; font-size: 0.8rem; color: #dc2626; }

.initial-doc-section {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.initial-doc-section :deep(.input-group) {
  max-width: 100%;
}
.doc-dropzone {
  border: 1.5px dashed #cbd5e1;
  border-radius: 12px;
  background: #f8fafc;
  padding: 1rem;
  text-align: center;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  transition: border-color 0.2s, background-color 0.2s;
}
.doc-dropzone:hover,
.doc-dropzone.is-drag-over {
  border-color: var(--primary-color, #2563eb);
  background: #eff6ff;
}
.dropzone-svg {
  width: 1.75rem;
  height: 1.75rem;
  color: var(--primary-color, #2563eb);
}
.dropzone-title {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 600;
  color: #1e293b;
}
.dropzone-sub {
  margin: 0;
  font-size: 0.74rem;
  color: #64748b;
}
.selected-doc-card {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0.85rem;
  border: 1px solid #bfdbfe;
  background: #f8faff;
  border-radius: 10px;
}
.doc-ext-badge {
  min-width: 2.3rem;
  height: 2.3rem;
  padding: 0 0.35rem;
  border-radius: 8px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 0.68rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.doc-meta-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.doc-file-name {
  font-size: 0.84rem;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.doc-file-size {
  font-size: 0.74rem;
  color: #64748b;
}
.remove-doc-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  line-height: 1;
  color: #94a3b8;
  cursor: pointer;
  padding: 0.15rem 0.3rem;
}
.remove-doc-btn:hover {
  color: #dc2626;
}
.hidden-input {
  display: none;
}

.modal-footer { width: 100%; display: flex; gap: 0.75rem; margin-top: 0.5rem; }
.btn {
  flex: 1; padding: 0.65rem 1rem; border-radius: 10px; font-weight: 600; font-size: 0.9rem; cursor: pointer;
  border: none; background: #f3f4f6; color: #4b5563; transition: all 0.2s ease;
}
.btn:hover { background: #e5e7eb; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-primary { background: var(--primary-color, #2563eb); color: #fff; }
.btn-primary:hover:not(:disabled) { background: var(--primary-color-dark, #1d4ed8); }
</style>

<style>
.modal-fade-enter-active .modal-card,
.modal-fade-leave-active .modal-card {
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.modal-fade-enter-from .modal-card,
.modal-fade-leave-to .modal-card {
  opacity: 0;
  transform: scale(0.9);
}
</style>
<style>
.modal-fade-enter-active .modal-card,
.modal-fade-leave-active .modal-card {
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.modal-fade-enter-from .modal-card,
.modal-fade-leave-to .modal-card {
  opacity: 0;
  transform: scale(0.9);
}
</style>
