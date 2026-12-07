<template>
  <article class="doc-row-card" @click="$emit('open', document)">
    <div class="doc-badge" :class="`kind-${fileKind}`" aria-hidden="true">
      <span>{{ extShortLabel }}</span>
    </div>

    <div class="doc-center">
      <h4 class="doc-title" :title="document.title || document.file_name">
        {{ document.title || document.file_name }}
      </h4>
      <div class="doc-meta-row">
        <span class="doc-size">{{ formatSize(document.size) }}</span>
        <span class="meta-dot">·</span>
        <span class="doc-ver">v{{ document.version || 1 }}</span>
        <span
          v-if="siraMeta"
          class="sira-pill"
          :style="{ backgroundColor: siraMeta.bg, color: siraMeta.color, borderColor: siraMeta.border }"
        >
          {{ siraMeta.label }}
        </span>
      </div>
    </div>

    <button
      type="button"
      class="doc-menu-btn"
      aria-label="Actions du document"
      @click.stop="isSheetOpen = true"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="menu-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
      </svg>
    </button>

    <BottomSheet
      :isOpen="isSheetOpen"
      :title="document.title || document.file_name || 'Document'"
      :subtitle="`${extShortLabel} · ${formatSize(document.size)} · v${document.version || 1}`"
      @close="isSheetOpen = false"
    >
      <div class="doc-sheet-actions">
        <button type="button" class="sheet-btn" @click="emitAction('preview')">Visualiser</button>
        <button type="button" class="sheet-btn" @click="emitAction('details')">Détails & Phase SIRA</button>
        <button type="button" class="sheet-btn" @click="emitAction('download')">Télécharger</button>
        <button v-if="canEdit" type="button" class="sheet-btn" :disabled="!isOnline" @click="emitAction('share')">
          Partager par lien
        </button>
        <button type="button" class="sheet-btn" @click="emitAction('versions')">
          Historique des versions (v{{ document.version || 1 }})
        </button>
        <button v-if="canEdit" type="button" class="sheet-btn" :disabled="!isOnline" @click="emitAction('move')">
          Déplacer vers un autre dossier...
        </button>
        <button v-if="canEdit" type="button" class="sheet-btn" :disabled="!isOnline" @click="emitAction('rename')">
          Renommer
        </button>
        <button v-if="canEdit" type="button" class="sheet-btn is-danger" :disabled="!isOnline" @click="emitAction('delete')">
          Supprimer
        </button>
      </div>
    </BottomSheet>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { getSiraCategoryMeta } from '../../stores/siraStore';
import BottomSheet from '../mobile/BottomSheet.vue';

type FileKind = 'pdf' | 'word' | 'excel' | 'image' | 'other';

const props = withDefaults(
  defineProps<{
    document: Record<string, any>;
    canEdit?: boolean;
    isOnline?: boolean;
  }>(),
  {
    canEdit: true,
    isOnline: true,
  }
);

const emit = defineEmits([
  'open',
  'preview',
  'detail',
  'details',
  'rename',
  'share',
  'versions',
  'download',
  'delete',
  'move',
]);

const isSheetOpen = ref(false);

const KIND_BY_EXT: Record<string, FileKind> = {
  pdf: 'pdf',
  doc: 'word',
  docx: 'word',
  rtf: 'word',
  odt: 'word',
  xls: 'excel',
  xlsx: 'excel',
  csv: 'excel',
  ods: 'excel',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  webp: 'image',
  gif: 'image',
  svg: 'image',
  bmp: 'image',
};

const fileKind = computed<FileKind>(() => {
  const raw = props.document?.extension;
  if (typeof raw !== 'string') return 'other';
  const ext = raw.trim().replace(/^\./, '').toLowerCase();
  return KIND_BY_EXT[ext] ?? 'other';
});

const extShortLabel = computed(() => {
  const raw = typeof props.document?.extension === 'string' ? props.document.extension : 'DOC';
  return raw.replace(/^\./, '').toUpperCase().slice(0, 4) || 'DOC';
});

const siraMeta = computed(() => {
  return getSiraCategoryMeta(props.document?.category || 'IDENTIFICATION');
});

function formatSize(bytes?: number) {
  if (!bytes || bytes <= 0) return '0 Ko';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} Ko`;
  return `${(kb / 1024).toFixed(1)} Mo`;
}

function emitAction(eventName: 'preview' | 'details' | 'download' | 'share' | 'versions' | 'move' | 'rename' | 'delete') {
  isSheetOpen.value = false;
  emit(eventName, props.document);
}
</script>

<style scoped>
.doc-row-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.85rem 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.doc-row-card:active {
  transform: scale(0.98);
}

.doc-badge {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-weight: 800;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}

.doc-badge.kind-pdf {
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
}

.doc-badge.kind-word {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.doc-badge.kind-excel {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}

.doc-badge.kind-image {
  background: #f0fdf4;
  color: #10b981;
  border: 1px solid #bbf7d0;
}

.doc-badge.kind-other {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.doc-center {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.doc-title {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  line-height: 1.28;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.doc-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.74rem;
  color: #64748b;
}

.doc-ver {
  font-weight: 700;
  color: #334155;
}

.sira-pill {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  border: 1px solid transparent;
}

.doc-menu-btn {
  width: 44px;
  height: 44px;
  margin-right: -4px;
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

.menu-svg {
  width: 20px;
  height: 20px;
}

.doc-sheet-actions {
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
}

.sheet-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 0.95rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.sheet-btn.is-danger {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.sheet-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
