<template>
  <div class="main-section trash-mobile">
    <FilterChips v-model="activeCategoryModel" :items="categoryChips" />

    <div v-if="isInitialLoading" class="state-center">
      <LogoLoader size="lg" label="Chargement de la corbeille..." />
    </div>

    <div v-else-if="totalTrashCount > 0" class="content-container">
      <div v-if="filteredEntries.length > 0" class="cards-stack">
        <TrashItemCard
          v-for="entry in paginatedEntries"
          :key="`${entry.kind}-${entry.id}`"
          :kind="entry.kind"
          :title="entry.title"
          :subtitle="entry.subtitle"
          :deletedAtLabel="entry.deletedAtLabel"
          :canRestore="authStore.canEdit"
          :canDelete="authStore.isAdmin"
          :isOnline="isOnline"
          @view="openViewEntry(entry)"
          @restore="openConfirmSheet('restore', entry)"
          @delete="openConfirmSheet('delete', entry)"
        />

        <Pagination
          v-model="currentPage"
          :totalItems="filteredEntries.length"
          :pageSize="pageSize"
          :hideOnSinglePage="false"
        />
      </div>

      <div v-else class="state-center">
        <emptyCards
          title="Corbeille"
          :mainText="headerState.searchQuery ? `Aucun résultat pour « ${headerState.searchQuery} »` : 'Aucun élément dans cette catégorie'"
          subtitle="Essayez un autre filtre ou une autre recherche."
          :showAddButton="false"
        />
      </div>
    </div>

    <div v-else class="state-center">
      <emptyCards
        title="Corbeille"
        mainText="La corbeille est vide."
        subtitle="Les dossiers, documents et clients supprimés apparaîtront ici."
        :showAddButton="false"
      />
    </div>

    <!-- Bottom Sheet de confirmation Restaurer / Supprimer -->
    <BottomSheet
      :isOpen="isConfirmSheetOpen"
      :title="confirmTitle"
      :subtitle="pendingEntry?.title || ''"
      @close="closeConfirmSheet"
    >
      <div class="confirm-sheet-body">
        <p class="confirm-desc">{{ confirmDescription }}</p>
        <div class="confirm-actions">
          <button
            type="button"
            class="confirm-cancel-btn"
            :disabled="isSubmittingAction"
            @click="closeConfirmSheet"
          >
            Annuler
          </button>
          <button
            type="button"
            class="confirm-submit-btn"
            :class="{ 'is-danger': pendingAction === 'delete' }"
            :disabled="isSubmittingAction"
            @click="executeConfirmedAction"
          >
            {{
              isSubmittingAction
                ? 'Traitement...'
                : pendingAction === 'restore'
                  ? 'Confirmer la restauration'
                  : 'Supprimer définitivement'
            }}
          </button>
        </div>
      </div>
    </BottomSheet>

    <!-- Modales de visualisation -->
    <viewClientModale :isOpen="isViewClientOpen" :client="selectedClient" @close="isViewClientOpen = false" />

    <detailsModale
      :isOpen="isViewDossierOpen"
      :item="dossierDetailsItem"
      @close="isViewDossierOpen = false"
      @action="isViewDossierOpen = false"
    />

    <filePreviewModale
      :preview="docPreview"
      @close="closeDocPreview"
      @download="downloadTrashDoc"
    />

    <errorModale
      :isOpen="isErrorOpen"
      modaleTitle="Action impossible"
      :title="errorTitle"
      :subtitle="errorSubtitle"
      actionText="Compris"
      @close="isErrorOpen = false"
      @handleEvent="isErrorOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { triggerBrowserDownload } from '../../../services/nativeStore';
import FilterChips, { type FilterChipItem } from '../../mobile/FilterChips.vue';
import TrashItemCard, { type TrashCardKind } from '../../mobile/TrashItemCard.vue';
import BottomSheet from '../../mobile/BottomSheet.vue';
import emptyCards from '../../cards/emptyCards.vue';
import viewClientModale from '../../modale/viewClientModale.vue';
import detailsModale, { type ItemDetails } from '../../modale/detailsModale.vue';
import filePreviewModale, { type PreviewData } from '../../modale/filePreviewModale.vue';
import errorModale from '../../modale/errorModale.vue';
import LogoLoader from '../../tools/LogoLoader.vue';
import Pagination from '../../tools/Pagination.vue';
import { useClientStore } from '../../../stores/clientStore';
import { useClientDossierStore, type Dossier } from '../../../stores/dossierStore';
import { useDocumentStore, type DossierDocument } from '../../../stores/documentStore';
import { useAuthStore } from '../../../stores/authStore';
import { getSiraCategoryMeta } from '../../../stores/siraStore';
import { DOCUMENT_MIME_BY_EXT } from '../../../helpers/documentFormats';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';
import { useNetworkStatus } from '../../../services/network';

type TrashCategory = 'all' | 'dossiers' | 'documents' | 'clients';

interface TrashUnifiedEntry {
  id: string;
  kind: TrashCardKind;
  title: string;
  subtitle: string;
  deletedAtLabel: string;
  timestampMs: number;
  searchText: string;
  raw: any;
}

const route = useRoute();
const router = useRouter();
const clientStore = useClientStore();
const dossierStore = useClientDossierStore();
const docStore = useDocumentStore();
const authStore = useAuthStore();
const { isOnline } = useNetworkStatus();

const { headerState } = useConfigureMobileHeader(() => ({
  title: 'Corbeille',
  showBack: true,
  backTo: '/dashboard',
  searchable: true,
  searchPlaceholder: 'Rechercher dans la corbeille...',
}));

const activeCategory = ref<TrashCategory>('all');
const currentPage = ref(1);
const pageSize = 12;

const totalTrashCount = computed(
  () => dossierStore.trashDossiers.length + docStore.trashDocuments.length + clientStore.trashClients.length
);

const isInitialLoading = computed(
  () =>
    totalTrashCount.value === 0 &&
    (dossierStore.isLoading || docStore.isLoading || clientStore.isLoading)
);

const categoryChips = computed<FilterChipItem[]>(() => [
  { value: 'all', label: 'Tout', count: totalTrashCount.value },
  { value: 'dossiers', label: 'Dossiers', count: dossierStore.trashDossiers.length, dotColor: '#005792' },
  { value: 'documents', label: 'Documents', count: docStore.trashDocuments.length, dotColor: '#f59e0b' },
  { value: 'clients', label: 'Clients', count: clientStore.trashClients.length, dotColor: '#6366f1' },
]);

const activeCategoryModel = computed({
  get: () => activeCategory.value,
  set: (val: string) => {
    const next = val === 'dossiers' || val === 'documents' || val === 'clients' ? val : 'all';
    activeCategory.value = next;
    void router.replace({ query: { ...route.query, tab: next } });
  },
});

watch(
  () => route.query.tab,
  (tab) => {
    if (tab === 'all' || tab === 'clients' || tab === 'documents' || tab === 'dossiers') {
      activeCategory.value = tab;
    }
  },
  { immediate: true }
);

function formatDate(value?: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatBytes(bytes?: number) {
  if (!bytes || bytes <= 0) return '0 Ko';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} Ko`;
  return `${(kb / 1024).toFixed(1)} Mo`;
}

const allEntries = computed<TrashUnifiedEntry[]>(() => {
  const list: TrashUnifiedEntry[] = [];

  for (const d of dossierStore.trashDossiers) {
    const dateVal = d.deleted_at || d.creation_date;
    list.push({
      id: String(d.id),
      kind: 'dossier',
      title: d.title,
      subtitle: `${d.reference_affair} · ${d.client?.nom_complet || 'Sans client'} · ${d.progression ?? 10}% SIRA`,
      deletedAtLabel: formatDate(dateVal),
      timestampMs: new Date(dateVal || 0).getTime(),
      searchText: [d.title, d.reference_affair, d.client?.nom_complet, d.type_affair].join(' ').toLowerCase(),
      raw: d,
    });
  }

  for (const doc of docStore.trashDocuments) {
    const dateVal = doc.deleted_at || doc.uploaded_at;
    list.push({
      id: String(doc.id),
      kind: 'document',
      title: doc.title || doc.file_name,
      subtitle: `${(doc.extension || 'DOC').toUpperCase()} · ${formatBytes(doc.size)} · ${doc.affair_title || 'Dossier'} (${getSiraCategoryMeta(doc.category).label})`,
      deletedAtLabel: formatDate(dateVal),
      timestampMs: new Date(dateVal || 0).getTime(),
      searchText: [doc.title, doc.file_name, doc.extension, doc.affair_title, doc.affair_reference].join(' ').toLowerCase(),
      raw: doc,
    });
  }

  for (const c of clientStore.trashClients) {
    list.push({
      id: String(c.id),
      kind: 'client',
      title: c.nom_complet,
      subtitle: `${c.reference_client} · ${c.telephone_1 || c.email || c.ville || 'Fiche client'}`,
      deletedAtLabel: formatDate(c.date_creation),
      timestampMs: new Date(c.date_creation || 0).getTime(),
      searchText: [c.nom_complet, c.reference_client, c.email, c.telephone_1, c.ville].join(' ').toLowerCase(),
      raw: c,
    });
  }

  return list.sort((a, b) => b.timestampMs - a.timestampMs);
});

const filteredEntries = computed(() => {
  const q = headerState.searchQuery.trim().toLowerCase();
  return allEntries.value.filter((entry) => {
    if (activeCategory.value === 'dossiers' && entry.kind !== 'dossier') return false;
    if (activeCategory.value === 'documents' && entry.kind !== 'document') return false;
    if (activeCategory.value === 'clients' && entry.kind !== 'client') return false;
    if (!q) return true;
    return entry.searchText.includes(q);
  });
});

watch([activeCategory, () => headerState.searchQuery], () => {
  currentPage.value = 1;
});

const paginatedEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredEntries.value.slice(start, start + pageSize);
});

// ---------- Visualisation ----------
const isViewClientOpen = ref(false);
const selectedClient = ref<any>(null);
const isViewDossierOpen = ref(false);
const selectedDossier = ref<Dossier | null>(null);
const docPreview = ref<PreviewData | null>(null);

const dossierDetailsItem = computed<ItemDetails>(() => {
  const d = selectedDossier.value;
  if (!d) return { isFolder: true, name: 'Dossier' };
  return {
    isFolder: true,
    name: d.title,
    path: d.reference_affair ? `Corbeille / ${d.reference_affair}` : 'Corbeille',
    size: `${d.documents_count ?? 0} document(s)`,
    fileCount: d.documents_count ?? 0,
    owner: d.client?.nom_complet || 'Client',
    createdBy: d.created_by_name || undefined,
    createdAt: d.creation_date ? formatDate(d.creation_date) : undefined,
    updatedAt: 'Dans la corbeille',
    isShared: false,
  };
});

function closeDocPreview() {
  if (docPreview.value?.url) URL.revokeObjectURL(docPreview.value.url);
  docPreview.value = null;
}

async function previewTrashDoc(doc: DossierDocument) {
  const ext = (doc.extension || '').toLowerCase();
  const isImg = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext);
  const isPdf = ext === 'pdf';
  const isDocx = ext === 'docx';

  closeDocPreview();
  if (!isImg && !isPdf && !isDocx) {
    docPreview.value = {
      title: doc.title,
      kind: 'unsupported',
      message: "L'aperçu intégré n'est pas disponible pour ce format.",
      doc,
    };
    return;
  }

  docPreview.value = { title: doc.title, kind: 'loading', doc };
  const blob = await docStore.fetchFileBlob(doc.id);
  if (!blob) {
    closeDocPreview();
    return;
  }

  if (isImg) {
    const typed = DOCUMENT_MIME_BY_EXT[ext] ? new Blob([blob], { type: DOCUMENT_MIME_BY_EXT[ext] }) : blob;
    docPreview.value = { title: doc.title, kind: 'image', url: URL.createObjectURL(typed), doc };
  } else if (isPdf) {
    docPreview.value = { title: doc.title, kind: 'pdf', data: await blob.arrayBuffer(), doc };
  } else if (isDocx) {
    try {
      const [{ default: mammoth }, arrayBuffer] = await Promise.all([
        import('mammoth'),
        blob.arrayBuffer(),
      ]);
      const result = await mammoth.convertToHtml({ arrayBuffer });
      docPreview.value = { title: doc.title, kind: 'docx', html: result.value, doc };
    } catch {
      docPreview.value = {
        title: doc.title,
        kind: 'unsupported',
        message: 'Impossible de prévisualiser ce fichier Word.',
        doc,
      };
    }
  }
}

async function downloadTrashDoc(doc: DossierDocument) {
  const blob = await docStore.fetchFileBlob(doc.id);
  if (!blob) return;
  triggerBrowserDownload(blob, doc.file_name || doc.title || 'document');
}

function openViewEntry(entry: TrashUnifiedEntry) {
  if (entry.kind === 'client') {
    selectedClient.value = entry.raw;
    isViewClientOpen.value = true;
  } else if (entry.kind === 'dossier') {
    selectedDossier.value = entry.raw;
    isViewDossierOpen.value = true;
  } else {
    void previewTrashDoc(entry.raw);
  }
}

// ---------- Confirmation par BottomSheet ----------
const isConfirmSheetOpen = ref(false);
const pendingAction = ref<'restore' | 'delete'>('restore');
const pendingEntry = ref<TrashUnifiedEntry | null>(null);
const isSubmittingAction = ref(false);
const isErrorOpen = ref(false);
const errorTitle = ref('');
const errorSubtitle = ref('');

const confirmTitle = computed(() => {
  if (!pendingEntry.value) return '';
  const map: Record<TrashCardKind, string> = {
    dossier: 'ce dossier',
    document: 'ce document',
    client: 'ce client',
  };
  const label = map[pendingEntry.value.kind];
  return pendingAction.value === 'restore' ? `Restaurer ${label}` : `Supprimer ${label}`;
});

const confirmDescription = computed(() => {
  if (!pendingEntry.value) return '';
  if (pendingAction.value === 'restore') {
    return 'Cet élément sera restauré et immédiatement disponible dans son espace d’origine.';
  }
  return 'Attention : cette suppression est définitive et irréversible.';
});

function openConfirmSheet(action: 'restore' | 'delete', entry: TrashUnifiedEntry) {
  pendingAction.value = action;
  pendingEntry.value = entry;
  isConfirmSheetOpen.value = true;
}

function closeConfirmSheet() {
  if (isSubmittingAction.value) return;
  isConfirmSheetOpen.value = false;
  pendingEntry.value = null;
}

async function executeConfirmedAction() {
  const entry = pendingEntry.value;
  if (!entry) return;
  isSubmittingAction.value = true;
  let ok = false;
  let errMsg = '';

  try {
    if (pendingAction.value === 'restore') {
      if (entry.kind === 'client') {
        ok = await clientStore.restoreClient(entry.id);
        errMsg = clientStore.errorMessage;
      } else if (entry.kind === 'dossier') {
        ok = await dossierStore.restoreTrashDossier(entry.id);
        errMsg = dossierStore.errorMessage;
      } else {
        ok = await docStore.restoreTrashDocument(entry.id);
        errMsg = docStore.errorMessage;
      }
    } else {
      if (entry.kind === 'client') {
        ok = await clientStore.deleteClientPermanently(entry.id);
        errMsg = clientStore.errorMessage;
      } else if (entry.kind === 'dossier') {
        ok = await dossierStore.deleteDossierPermanently(entry.id);
        errMsg = dossierStore.errorMessage;
      } else {
        ok = await docStore.deleteDocumentPermanently(entry.id);
        errMsg = docStore.errorMessage;
      }
    }
  } finally {
    isSubmittingAction.value = false;
  }

  isConfirmSheetOpen.value = false;
  pendingEntry.value = null;

  if (!ok) {
    errorTitle.value = pendingAction.value === 'restore' ? 'Restauration impossible' : 'Suppression impossible';
    errorSubtitle.value = errMsg || 'Une erreur est survenue lors de l’opération.';
    isErrorOpen.value = true;
  }
}

onMounted(async () => {
  await Promise.all([
    dossierStore.fetchTrashDossiers(),
    docStore.fetchTrashDocuments(),
    clientStore.fetchTrashClients(),
  ]);
});

onUnmounted(() => {
  closeDocPreview();
});
</script>

<style scoped>
.trash-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
  padding: 0.85rem 0.85rem 1.5rem;
  background: var(--bg-app, #f4f6fa);
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.cards-stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.state-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 0;
}

.confirm-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.confirm-desc {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.45;
  color: #475569;
}

.confirm-actions {
  display: flex;
  gap: 0.6rem;
}

.confirm-cancel-btn,
.confirm-submit-btn {
  flex: 1;
  min-height: 48px;
  padding: 0.65rem 0.85rem;
  border-radius: 12px;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
}

.confirm-cancel-btn {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
}

.confirm-submit-btn {
  border: none;
  background: var(--brand-primary, #005792);
  color: #ffffff;
}

.confirm-submit-btn.is-danger {
  background: #ef4444;
}

.confirm-submit-btn:disabled,
.confirm-cancel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
