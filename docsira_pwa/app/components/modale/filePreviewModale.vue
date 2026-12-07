<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="preview" class="preview-backdrop" @click.self="$emit('close')">
        <div class="preview-modal">
          <div class="preview-header">
            <button
              type="button"
              class="mobile-back-btn"
              aria-label="Fermer l'aperçu"
              @click="$emit('close')"
            >
              ←
            </button>
            <div class="preview-title-box truncate">
              <h3 class="preview-title truncate">{{ preview.title }}</h3>
              <span v-if="preview.doc || (preview.kind === 'pdf' && pdfPageCount > 0) || preview.kind === 'docx' || preview.kind === 'image'" class="preview-meta-text">
                <template v-if="preview.doc">v{{ preview.doc.version || 1 }}</template>
                <template v-if="preview.doc && ((preview.kind === 'pdf' && pdfPageCount > 0) || preview.kind === 'docx' || preview.kind === 'image')"> · </template>
                <template v-if="preview.kind === 'pdf' && pdfPageCount > 0">{{ pdfPageCount }} p.</template>
                <template v-else-if="preview.kind === 'docx'">Word</template>
                <template v-else-if="preview.kind === 'image'">Image</template>
              </span>
            </div>
          </div>

          <div v-if="replaceError" class="preview-error-strip">
            <span>{{ replaceError }}</span>
            <button type="button" class="preview-error-close" @click="replaceError = ''">×</button>
          </div>

          <div
            class="preview-body"
            :class="{ 'is-document-bg': preview.kind === 'pdf' || preview.kind === 'docx' }"
            @touchstart.passive="onPinchStart"
            @touchmove.passive="onPinchMove"
            @touchend="onPinchEnd"
          >
            <!-- Chargement -->
            <div v-if="preview.kind === 'loading' || isRenderingPdf" class="preview-state">
              <LogoLoader size="md" label="Chargement de l'aperçu..." />
            </div>

            <!-- Image -->
            <img
              v-else-if="preview.kind === 'image' && preview.url"
              :src="preview.url"
              :alt="preview.title"
              class="preview-img"
              :style="{ transform: `scale(${imageZoom})`, transformOrigin: 'center center' }"
            />

            <!-- PDF rendu via pdfjs-dist -->
            <div v-show="preview.kind === 'pdf' && !isRenderingPdf && !pdfError" ref="pdfContainerRef" class="pdf-pages-container"></div>

            <!-- Erreur PDF -->
            <div v-if="preview.kind === 'pdf' && pdfError" class="preview-state">
              <p class="state-message">{{ pdfError }}</p>
              <button v-if="preview.doc" type="button" class="preview-action-btn" @click="$emit('download', preview.doc)">
                Télécharger le PDF
              </button>
            </div>

            <!-- Word (.docx) rendu via mammoth -->
            <div v-else-if="preview.kind === 'docx'" class="docx-scroll-container">
              <article class="docx-page" v-html="preview.html || '<p>Document vide.</p>'"></article>
            </div>

            <!-- Format non prévisualisable (ex: ancien .doc) -->
            <div v-else-if="preview.kind === 'unsupported'" class="preview-state">
              <p class="state-message">
                {{ preview.message || "L'aperçu intégré n'est pas disponible pour ce format." }}
              </p>
              <button v-if="preview.doc" type="button" class="preview-action-btn" @click="$emit('download', preview.doc)">
                Télécharger le document
              </button>
            </div>
          </div>

          <!-- Barre d'outils inférieure (Thumb Zone) -->
          <div class="preview-thumb-bar">
            <div v-if="(preview.kind === 'pdf' && pdfPageCount > 0) || preview.kind === 'image'" class="thumb-zoom-group">
              <button
                type="button"
                class="thumb-btn"
                aria-label="Zoom arrière"
                :disabled="preview.kind === 'image' ? imageZoom <= 0.6 : pdfScale <= 0.6"
                @click="preview.kind === 'image' ? changeImageZoom(-0.2) : changeZoom(-0.2)"
              >
                −
              </button>
              <span class="thumb-zoom-val">
                {{ Math.round((preview.kind === 'image' ? imageZoom : pdfScale) * 100) }}%
              </span>
              <button
                type="button"
                class="thumb-btn"
                aria-label="Zoom avant"
                :disabled="preview.kind === 'image' ? imageZoom >= 2.4 : pdfScale >= 2.4"
                @click="preview.kind === 'image' ? changeImageZoom(0.2) : changeZoom(0.2)"
              >
                +
              </button>
            </div>

            <div class="thumb-actions-group">
              <button
                v-if="preview.doc && allowNewVersion"
                type="button"
                class="thumb-pill is-replace"
                :disabled="isUploadingVersion"
                @click="triggerReplaceFile"
              >
                {{ isUploadingVersion ? 'Envoi...' : `v${(preview.doc.version || 1) + 1}` }}
              </button>
              <input
                v-if="preview.doc && allowNewVersion"
                ref="replaceInputRef"
                type="file"
                :accept="ALLOWED_DOCUMENT_ACCEPT"
                class="hidden-file-input"
                @change="onReplaceFileChange"
              />
              <button
                v-if="canNativeShare && preview.doc"
                type="button"
                class="thumb-pill"
                :disabled="isSharingDoc"
                @click="shareCurrentDoc"
              >
                {{ isSharingDoc ? '...' : 'Partager' }}
              </button>
              <button
                v-if="preview.doc"
                type="button"
                class="thumb-pill is-primary"
                @click="$emit('download', preview.doc)"
              >
                Télécharger
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useDocumentStore, type DossierDocument } from '../../stores/documentStore';
import { ALLOWED_DOCUMENT_ACCEPT, DOCUMENT_MIME_BY_EXT, filterAllowedDocuments } from '../../helpers/documentFormats';
import { useMobileDevice } from '../../composables/useMobileDevice';
import LogoLoader from '../tools/LogoLoader.vue';

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;
async function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      return mod;
    });
  }
  return pdfjsPromise;
}

export interface PreviewData {
  title: string;
  kind: 'loading' | 'image' | 'pdf' | 'docx' | 'unsupported';
  doc?: DossierDocument;
  url?: string;
  data?: ArrayBuffer;
  html?: string;
  message?: string;
}

const props = withDefaults(
  defineProps<{
    preview: PreviewData | null;
    allowNewVersion?: boolean;
    isUploadingVersion?: boolean;
  }>(),
  {
    allowNewVersion: false,
    isUploadingVersion: false,
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'download', doc: DossierDocument): void;
  (e: 'uploadNewVersion', payload: { doc: DossierDocument; file: File }): void;
}>();

const pdfContainerRef = ref<HTMLDivElement | null>(null);
const replaceInputRef = ref<HTMLInputElement | null>(null);
const replaceError = ref('');
const isRenderingPdf = ref(false);
const pdfError = ref('');
const pdfPageCount = ref(0);
const pdfScale = ref(1.2);
const imageZoom = ref(1);
const isSharingDoc = ref(false);
const docStore = useDocumentStore();
const { canNativeShare, canShareFiles, shareNative } = useMobileDevice();

let pinchStartDistance: number | null = null;
let pinchBaseZoom = 1;

function touchDistance(t1: Touch, t2: Touch): number {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

function onPinchStart(event: TouchEvent) {
  if (event.touches.length !== 2) return;
  const t1 = event.touches[0];
  const t2 = event.touches[1];
  if (!t1 || !t2) return;
  pinchStartDistance = touchDistance(t1, t2);
  pinchBaseZoom = props.preview?.kind === 'image' ? imageZoom.value : pdfScale.value;
}

function onPinchMove(event: TouchEvent) {
  if (pinchStartDistance === null || event.touches.length !== 2) return;
  const t1 = event.touches[0];
  const t2 = event.touches[1];
  if (!t1 || !t2) return;
  const dist = touchDistance(t1, t2);
  const ratio = dist / pinchStartDistance;
  const clamped = Math.min(2.4, Math.max(0.6, Number((pinchBaseZoom * ratio).toFixed(2))));
  if (props.preview?.kind === 'image') {
    imageZoom.value = clamped;
  } else if (props.preview?.kind === 'pdf') {
    pdfScale.value = Number(clamped.toFixed(1));
  }
}

function onPinchEnd() {
  pinchStartDistance = null;
}

function changeImageZoom(delta: number) {
  imageZoom.value = Math.min(2.4, Math.max(0.6, Number((imageZoom.value + delta).toFixed(1))));
}

async function shareCurrentDoc() {
  if (!props.preview) return;
  const doc = props.preview.doc;
  isSharingDoc.value = true;
  try {
    if (doc) {
      const ext = (doc.extension || '').replace(/^\./, '').toLowerCase();
      const mime = DOCUMENT_MIME_BY_EXT[ext] || 'application/octet-stream';
      const fileName = doc.file_name || `${doc.title || 'document'}${ext ? `.${ext}` : ''}`;

      let blob: Blob | null = null;
      if (props.preview.data) {
        blob = new Blob([props.preview.data], { type: mime });
      } else {
        const fetched = await docStore.fetchFileBlob(doc.id);
        if (fetched) blob = new Blob([fetched], { type: mime });
      }

      if (blob) {
        const file = new File([blob], fileName, { type: mime });
        if (canShareFiles([file])) {
          await shareNative({
            files: [file],
            title: props.preview.title,
          });
          return;
        }
      }
    }

    await shareNative({
      title: props.preview.title,
      text: doc?.file_name || props.preview.title,
      url: window.location.href,
    });
  } finally {
    isSharingDoc.value = false;
  }
}
let renderGeneration = 0;
let activeLoadingTask: { destroy: () => Promise<void> } | null = null;

async function cleanupPdfTask() {
  const task = activeLoadingTask;
  activeLoadingTask = null;
  if (task) {
    try {
      await task.destroy();
    } catch {
      // ignore cleanup error
    }
  }
}

function triggerReplaceFile() {
  replaceError.value = '';
  replaceInputRef.value?.click();
}

function onReplaceFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (files.length === 0 || !props.preview?.doc) return;

  const { valid, errorMessage } = filterAllowedDocuments(files);
  if (errorMessage) {
    replaceError.value = errorMessage;
  }
  const firstValid = valid[0];
  if (firstValid) {
    replaceError.value = '';
    emit('uploadNewVersion', { doc: props.preview.doc, file: firstValid });
  }
}

function changeZoom(delta: number) {
  const next = Math.min(2.4, Math.max(0.6, Number((pdfScale.value + delta).toFixed(1))));
  if (next !== pdfScale.value) {
    pdfScale.value = next;
  }
}

async function renderPdf(buffer: ArrayBuffer) {
  const gen = ++renderGeneration;
  isRenderingPdf.value = true;
  pdfError.value = '';
  pdfPageCount.value = 0;
  await cleanupPdfTask();

  await nextTick();
  const container = pdfContainerRef.value;
  if (!container) {
    isRenderingPdf.value = false;
    return;
  }
  container.innerHTML = '';

  try {
    const pdfjsLib = await loadPdfJs();
    const bytes = new Uint8Array(buffer.slice(0));
    const loadingTask = pdfjsLib.getDocument({ data: bytes });
    activeLoadingTask = loadingTask;
    const pdfDoc = await loadingTask.promise;

    if (gen !== renderGeneration) {
      await cleanupPdfTask();
      return;
    }

    pdfPageCount.value = pdfDoc.numPages;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      if (gen !== renderGeneration) {
        await cleanupPdfTask();
        return;
      }

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: pdfScale.value });

      const pageWrapper = document.createElement('div');
      pageWrapper.className = 'pdf-page-wrapper';

      const canvas = document.createElement('canvas');
      canvas.className = 'pdf-page-canvas';
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      }
      page.cleanup();

      pageWrapper.appendChild(canvas);
      container.appendChild(pageWrapper);
    }

    await cleanupPdfTask();
  } catch (err) {
    console.error('Erreur rendu PDF :', err);
    if (gen === renderGeneration) {
      pdfError.value = "Impossible d'afficher ce fichier PDF. Vous pouvez le télécharger pour l'ouvrir localement.";
    }
  } finally {
    if (gen === renderGeneration) {
      isRenderingPdf.value = false;
    }
  }
}

watch(
  () => [props.preview?.kind, props.preview?.data, pdfScale.value] as const,
  ([kind, data]) => {
    if (kind === 'pdf' && data) {
      void renderPdf(data);
    } else {
      renderGeneration++;
      void cleanupPdfTask();
      isRenderingPdf.value = false;
      pdfError.value = '';
      pdfPageCount.value = 0;
      if (pdfContainerRef.value) pdfContainerRef.value.innerHTML = '';
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  renderGeneration++;
  void cleanupPdfTask();
});

watch(
  () => props.preview?.doc?.id,
  () => {
    pdfScale.value = 1.2;
    imageZoom.value = 1;
    replaceError.value = '';
  }
);
</script>

<style scoped>
.preview-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: stretch;
  justify-content: center;
  padding: 0;
}

.preview-modal {
  width: 100%;
  max-width: 720px;
  height: 100dvh;
  background: #ffffff;
  border-radius: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.preview-header {
  padding: calc(0.55rem + env(safe-area-inset-top, 0px)) 0.85rem 0.55rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
  background: #ffffff;
}

.mobile-back-btn {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #0f172a;
  font-size: 1.15rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.preview-title-box {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.preview-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #002945;
}

.preview-meta-text {
  flex-shrink: 0;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.48rem;
  border-radius: 999px;
  background: #eff6ff;
  color: #005792;
}

.preview-thumb-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  padding: 0.6rem 0.85rem calc(0.65rem + env(safe-area-inset-bottom, 0px));
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.thumb-zoom-group {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: #f1f5f9;
  border-radius: 10px;
  padding: 0.2rem 0.3rem;
}

.thumb-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: #ffffff;
  color: #0f172a;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
}

.thumb-btn:disabled {
  opacity: 0.4;
}

.thumb-zoom-val {
  font-size: 0.75rem;
  font-weight: 700;
  color: #334155;
  min-width: 40px;
  text-align: center;
}

.thumb-actions-group {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-left: auto;
  flex-wrap: wrap;
}

.thumb-pill {
  min-height: 44px;
  padding: 0.45rem 0.8rem;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.thumb-pill.is-replace {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.thumb-pill.is-primary {
  background: #005792;
  border-color: #005792;
  color: #ffffff;
}

.hidden-file-input {
  display: none;
}

.preview-error-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 1.5rem;
  background: #fef2f2;
  border-bottom: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.82rem;
}

.preview-error-close {
  border: none;
  background: transparent;
  color: #b91c1c;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
}

.preview-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
}

.zoom-controls {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.2rem 0.35rem;
}

.zoom-btn {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 6px;
  background: #ffffff;
  color: #334155;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.zoom-btn:hover:not(:disabled) {
  background: #e2e8f0;
}

.zoom-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.zoom-label {
  min-width: 44px;
  text-align: center;
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
}

.preview-action-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.9rem;
  border-radius: 8px;
  background: #eff6ff;
  color: var(--primary-color, #2563eb);
  border: 1px solid #bfdbfe;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.preview-action-btn:hover:not(:disabled) {
  background: #dbeafe;
}

.preview-action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.preview-action-btn.is-replace {
  background: var(--primary-color, #005792);
  color: #ffffff;
  border-color: var(--primary-color, #005792);
}

.preview-action-btn.is-replace:hover:not(:disabled) {
  filter: brightness(0.95);
  background: var(--primary-color, #005792);
}

.preview-close-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  font-size: 1.4rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.preview-close-btn:hover {
  background: #e5e7eb;
  color: #111827;
}

.preview-body {
  flex: 1;
  min-height: 0;
  background: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 1.25rem;
}

.preview-body.is-document-bg {
  background: #e2e8f0;
  align-items: flex-start;
}

.preview-state {
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  text-align: center;
  padding: 2rem;
  background: #ffffff;
  border-radius: 14px;
  max-width: 460px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
}

.state-message {
  margin: 0;
  font-size: 0.92rem;
  color: #334155;
  line-height: 1.5;
}

.preview-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.pdf-pages-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.pdf-pages-container :deep(.pdf-page-wrapper) {
  background: #ffffff;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.14);
  border-radius: 4px;
  overflow: hidden;
  line-height: 0;
}

.docx-scroll-container {
  width: 100%;
  display: flex;
  justify-content: center;
}

.docx-page {
  width: 100%;
  max-width: 794px;
  min-height: 600px;
  background: #ffffff;
  color: #1e293b;
  padding: 2.5rem 3rem;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.12);
  font-size: 0.95rem;
  line-height: 1.65;
  overflow-wrap: break-word;
}

.docx-page :deep(h1),
.docx-page :deep(h2),
.docx-page :deep(h3),
.docx-page :deep(h4) {
  color: #0f172a;
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.docx-page :deep(p) {
  margin: 0 0 0.75rem;
}

.docx-page :deep(ul),
.docx-page :deep(ol) {
  margin: 0 0 0.85rem;
  padding-left: 1.5rem;
}

.docx-page :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
  font-size: 0.88rem;
}

.docx-page :deep(th),
.docx-page :deep(td) {
  border: 1px solid #cbd5e1;
  padding: 0.45rem 0.65rem;
  text-align: left;
}

.docx-page :deep(img) {
  max-width: 100%;
  height: auto;
}

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.size-4 {
  width: 1rem;
  height: 1rem;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .preview-backdrop {
    padding: 0;
  }

  .preview-modal {
    height: 100dvh;
    max-width: 100%;
    border-radius: 0;
  }

  .preview-header {
    flex-wrap: wrap;
    padding: 0.65rem 0.85rem;
    gap: 0.5rem;
  }

  .preview-title-box {
    flex: 1 1 100%;
  }

  .preview-actions {
    width: 100%;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .preview-action-btn {
    padding: 0.4rem 0.65rem;
    font-size: 0.78rem;
  }

  .preview-body {
    padding: 0.65rem;
  }

  .pdf-pages-container :deep(canvas) {
    max-width: 100% !important;
    height: auto !important;
  }

  .docx-page {
    padding: 1.15rem 1rem;
    min-height: auto;
  }
}
</style>
