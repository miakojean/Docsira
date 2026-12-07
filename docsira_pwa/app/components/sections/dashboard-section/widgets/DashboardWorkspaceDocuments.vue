<template>
  <section class="workspace-docs-section">
    <header class="section-head">
      <div class="head-left">
        <h4 class="section-title">Documents du Workspace</h4>
        <span class="docs-count-pill">{{ filteredDocuments.length }}</span>
      </div>
      <button type="button" class="btn-workspace-link" @click="emit('view-workspace')">
        Workspace
      </button>
    </header>

    <div v-if="isLoading && documents.length === 0" class="state-card">
      <span class="state-muted">Chargement des documents du Workspace...</span>
    </div>

    <div v-else-if="!isOnline && filteredDocuments.length === 0" class="state-card offline-card">
      <img :src="offlineSvg" alt="Hors ligne" class="offline-img" />
      <div>
        <p class="state-main">Vous n'êtes pas connecté à internet</p>
        <p class="state-muted">Les documents synchronisés apparaîtront ici dès reconnexion.</p>
      </div>
    </div>

    <div v-else-if="filteredDocuments.length === 0" class="state-card">
      <p class="state-main">
        {{
          searchQuery
            ? `Aucun document trouvé pour « ${searchQuery} »`
            : 'Aucun document actif dans le Workspace pour le moment.'
        }}
      </p>
    </div>

    <div v-else class="docs-stack">
      <article
        v-for="doc in displayedDocuments"
        :key="doc.id"
        class="workspace-doc-card"
        @click="emit('open-document', doc)"
      >
        <div class="doc-ext-badge" :class="`kind-${getFileKind(doc.extension)}`" aria-hidden="true">
          <span>{{ getExtLabel(doc.extension) }}</span>
        </div>

        <div class="doc-info">
          <div class="doc-top-line">
            <h5 class="doc-name">{{ doc.title || doc.file_name }}</h5>
            <span class="doc-ver-tag">v{{ doc.version || 1 }}</span>
          </div>

          <div class="doc-affair-line">
            <button
              type="button"
              class="affair-link-pill"
              @click.stop="emit('open-dossier', doc.affair)"
            >
              {{ getDossierTitle(doc) }}
            </button>
            <span v-if="getDossierRef(doc)" class="meta-text">{{ getDossierRef(doc) }}</span>
          </div>

          <div class="doc-bottom-line">
            <span class="meta-text">{{ formatSize(doc.size) }}</span>
            <span v-if="getClientName(doc)" class="meta-dot">·</span>
            <span v-if="getClientName(doc)" class="meta-text meta-client">{{ getClientName(doc) }}</span>
            <span
              v-if="getSiraMeta(doc.category)"
              class="sira-badge"
              :style="{
                backgroundColor: getSiraMeta(doc.category)!.bg,
                color: getSiraMeta(doc.category)!.color,
                borderColor: getSiraMeta(doc.category)!.border,
              }"
            >
              {{ getSiraMeta(doc.category)!.label }}
            </span>
          </div>
        </div>

        <span class="doc-chevron" aria-hidden="true">›</span>
      </article>

      <button
        v-if="!searchQuery.trim() && filteredDocuments.length > DEFAULT_VISIBLE"
        type="button"
        class="btn-toggle-more"
        @click="showAll = !showAll"
      >
        {{
          showAll
            ? 'Réduire la liste'
            : `Voir tous les documents (${filteredDocuments.length})`
        }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { DossierDocument } from '../../../../stores/documentStore';
import { getSiraCategoryMeta } from '../../../../stores/siraStore';
import offlineSvg from '../../../../assets/assets/svg/undraw_no-signal_nqfa.svg';

export interface WorkspaceDossierMeta {
  title: string;
  reference: string;
  clientName: string;
}

type FileKind = 'pdf' | 'word' | 'excel' | 'image' | 'other';

const DEFAULT_VISIBLE = 6;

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

const props = withDefaults(
  defineProps<{
    documents: DossierDocument[];
    dossierMap?: Record<string, WorkspaceDossierMeta>;
    searchQuery?: string;
    isLoading?: boolean;
    isOnline?: boolean;
  }>(),
  {
    dossierMap: () => ({}),
    searchQuery: '',
    isLoading: false,
    isOnline: true,
  },
);

const emit = defineEmits<{
  (e: 'open-document', doc: DossierDocument): void;
  (e: 'open-dossier', affairId: string): void;
  (e: 'view-workspace'): void;
}>();

const showAll = ref(false);

function getDossierMeta(doc: DossierDocument): WorkspaceDossierMeta | undefined {
  return props.dossierMap[String(doc.affair)];
}

function getDossierTitle(doc: DossierDocument): string {
  return getDossierMeta(doc)?.title || doc.affair_title || 'Dossier';
}

function getDossierRef(doc: DossierDocument): string {
  return getDossierMeta(doc)?.reference || doc.affair_reference || '';
}

function getClientName(doc: DossierDocument): string {
  return getDossierMeta(doc)?.clientName || '';
}

const filteredDocuments = computed(() => {
  const q = props.searchQuery.trim().toLowerCase();
  if (!q) return props.documents;
  return props.documents.filter((doc) => {
    const fields = [
      doc.title,
      doc.file_name,
      doc.extension,
      getDossierTitle(doc),
      getDossierRef(doc),
      getClientName(doc),
    ];
    return fields.some((val) => (val || '').toLowerCase().includes(q));
  });
});

const displayedDocuments = computed(() => {
  if (props.searchQuery.trim() || showAll.value) {
    return filteredDocuments.value;
  }
  return filteredDocuments.value.slice(0, DEFAULT_VISIBLE);
});

function getFileKind(ext?: string): FileKind {
  const cleaned = String(ext || '').replace(/^\./, '').toLowerCase();
  return KIND_BY_EXT[cleaned] || 'other';
}

function getExtLabel(ext?: string): string {
  const cleaned = String(ext || '').replace(/^\./, '').toUpperCase();
  if (!cleaned) return 'DOC';
  return cleaned.length > 4 ? cleaned.slice(0, 4) : cleaned;
}

function getSiraMeta(category?: string) {
  if (!category) return null;
  return getSiraCategoryMeta(category);
}

function formatSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 o';
  const units = ['o', 'Ko', 'Mo', 'Go'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(i > 0 ? 1 : 0)} ${units[i] ?? 'o'}`;
}
</script>

<style scoped>
.workspace-docs-section {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
}

.section-title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 700;
  color: #0f172a;
  text-align: left;
}

.docs-count-pill {
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  background: rgba(0, 87, 146, 0.1);
  color: var(--brand-primary, #005792);
  font-size: 0.72rem;
  font-weight: 800;
}

.btn-workspace-link {
  min-height: 38px;
  padding: 0.4rem 0.9rem;
  border-radius: 10px;
  border: none;
  background: var(--primary-color, #005792);
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}

.docs-stack {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.workspace-doc-card {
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
  transition: transform 0.14s ease;
}

.workspace-doc-card:active {
  transform: scale(0.98);
}

.doc-ext-badge {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  flex-shrink: 0;
}

.doc-ext-badge.kind-pdf {
  background: #fee2e2;
  color: #dc2626;
}

.doc-ext-badge.kind-word {
  background: #dbeafe;
  color: #2563eb;
}

.doc-ext-badge.kind-excel {
  background: #dcfce7;
  color: #059669;
}

.doc-ext-badge.kind-image {
  background: #ede9fe;
  color: #7c3aed;
}

.doc-ext-badge.kind-other {
  background: #f1f5f9;
  color: #475569;
}

.doc-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.doc-top-line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.45rem;
}

.doc-name {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  line-height: 1.28;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-align: left;
}

.doc-ver-tag {
  font-size: 0.68rem;
  font-weight: 700;
  color: #475569;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 0.1rem 0.45rem;
  flex-shrink: 0;
}

.doc-affair-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.affair-link-pill {
  border: 1px solid rgba(0, 87, 146, 0.2);
  background: #eff6ff;
  color: var(--brand-primary, #005792);
  border-radius: 999px;
  padding: 0.14rem 0.52rem;
  font-size: 0.7rem;
  font-weight: 700;
  max-width: 190px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.doc-bottom-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.meta-text {
  font-size: 0.74rem;
  color: #64748b;
  font-weight: 500;
}

.meta-client {
  max-width: 140px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-dot {
  font-size: 0.74rem;
  color: #94a3b8;
}

.sira-badge {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  border: 1px solid transparent;
}

.doc-chevron {
  font-size: 1.25rem;
  color: #94a3b8;
  line-height: 1;
  flex-shrink: 0;
}

.btn-toggle-more {
  width: 100%;
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid #dbe3ee;
  background: #ffffff;
  color: var(--brand-primary, #005792);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.state-card {
  background: #ffffff;
  border: 1px dashed #dbe3ee;
  border-radius: 16px;
  padding: 1.25rem;
  text-align: center;
}

.offline-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  text-align: left;
}

.offline-img {
  width: 56px;
  height: 56px;
  object-fit: contain;
}

.state-main {
  margin: 0 0 0.2rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
}

.state-muted {
  margin: 0;
  font-size: 0.78rem;
  color: #64748b;
}
</style>

