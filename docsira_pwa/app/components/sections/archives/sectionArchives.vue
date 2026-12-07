<template>
  <section class="main-section archives-mobile">
    <FilterChips v-model="activeCategoryModel" :items="categoryChips">
      <template #trailing>
        <button
          type="button"
          class="sort-icon-btn"
          aria-label="Trier les archives"
          title="Trier les archives"
          @click="isSortSheetOpen = true"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="sort-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
          </svg>
        </button>
      </template>
    </FilterChips>

    <FilterChips
      v-if="activeCategory === 'dossiers' && selectedArchiveFolder"
      v-model="dossierStatutFilter"
      :items="statutChips"
    />

    <archiveDossiersTab
      v-if="activeCategory === 'dossiers'"
      ref="dossiersTabRef"
      :searchQuery="headerState.searchQuery"
      :statutFilter="dossierStatutFilter"
      :sortBy="dossierSortBy"
      :folderSortBy="folderSortBy"
      @folder-change="handleFolderChange"
    />

    <archiveClientsTab
      v-else-if="activeCategory === 'clients'"
      :searchQuery="headerState.searchQuery"
      :sortBy="clientSortBy"
    />

    <BottomSheet
      :isOpen="isSortSheetOpen"
      title="Trier les archives"
      @close="isSortSheetOpen = false"
    >
      <div class="sort-options-list">
        <button
          v-for="opt in activeSortOptions"
          :key="opt.value"
          type="button"
          class="sort-option-btn"
          :class="{ active: currentSortValue === opt.value }"
          @click="applySort(opt.value)"
        >
          <span>{{ opt.label }}</span>
          <span v-if="currentSortValue === opt.value" class="check-mark">✓</span>
        </button>
      </div>
    </BottomSheet>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import FilterChips, { type FilterChipItem } from '../../mobile/FilterChips.vue';
import BottomSheet from '../../mobile/BottomSheet.vue';
import archiveDossiersTab from './archiveDossiersTab.vue';
import archiveClientsTab from './archiveClientsTab.vue';
import { useClientDossierStore, type ArchiveFolder } from '../../../stores/dossierStore';
import { useClientStore } from '../../../stores/clientStore';
import { DOSSIER_SORT_OPTIONS } from '../../../helpers/dossierSort';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';

type ArchiveCategory = 'dossiers' | 'clients';

const router = useRouter();
const route = useRoute();
const dossierStore = useClientDossierStore();
const clientStore = useClientStore();

const activeCategory = ref<ArchiveCategory>('dossiers');
const dossierStatutFilter = ref('ALL');
const dossierSortBy = ref('date_desc');
const folderSortBy = ref('date_desc');
const clientSortBy = ref('date_desc');
const selectedArchiveFolder = ref<ArchiveFolder | null>(null);
const isSortSheetOpen = ref(false);
const dossiersTabRef = ref<{ closeFolder: () => void } | null>(null);

const { headerState } = useConfigureMobileHeader(() => ({
  title: selectedArchiveFolder.value ? selectedArchiveFolder.value.name : 'Archivage',
  subtitle: selectedArchiveFolder.value
    ? `${selectedArchiveFolder.value.dossiers_count} dossier${selectedArchiveFolder.value.dossiers_count > 1 ? 's' : ''}`
    : '',
  showBack: Boolean(selectedArchiveFolder.value),
  onBack: selectedArchiveFolder.value ? () => dossiersTabRef.value?.closeFolder() : null,
  searchable: true,
  searchPlaceholder:
    activeCategory.value === 'clients'
      ? 'Rechercher un client archivé...'
      : selectedArchiveFolder.value
        ? 'Rechercher un dossier dans cette archive...'
        : 'Rechercher une période ou un dossier archivé...',
}));

const folderSortOptions = [
  { value: 'date_desc', label: "Plus récentes d'abord" },
  { value: 'date_asc', label: "Plus anciennes d'abord" },
];

const clientSortOptions = [
  { value: 'date_desc', label: "Plus récents d'abord" },
  { value: 'date_asc', label: "Plus anciens d'abord" },
  { value: 'alpha_asc', label: 'Ordre alphabétique (A → Z)' },
  { value: 'alpha_desc', label: 'Ordre alphabétique (Z → A)' },
  { value: 'ref_asc', label: 'Référence (croissante)' },
  { value: 'ville_asc', label: 'Ville (A → Z)' },
];

const categoryChips = computed<FilterChipItem[]>(() => [
  { value: 'dossiers', label: 'Dossiers', count: dossierStore.archiveFolders.length },
  { value: 'clients', label: 'Clients', count: clientStore.archivedClients.length },
]);

const statutChips: FilterChipItem[] = [
  { value: 'ALL', label: 'Tous' },
  { value: 'NOUVEAU', label: 'Nouveau', dotColor: '#6d28d9' },
  { value: 'EN_COURS', label: 'En cours', dotColor: '#005792' },
  { value: 'EN_ATTENTE', label: 'En attente', dotColor: '#f59e0b' },
  { value: 'BLOQUE', label: 'Bloqué', dotColor: '#ef4444' },
  { value: 'TERMINE', label: 'Terminé', dotColor: '#10b981' },
];

const activeCategoryModel = computed({
  get: () => activeCategory.value,
  set: (val: string) => selectCategory(val === 'clients' ? 'clients' : 'dossiers'),
});

const activeSortOptions = computed(() => {
  if (activeCategory.value === 'clients') return clientSortOptions;
  if (selectedArchiveFolder.value) return DOSSIER_SORT_OPTIONS;
  return folderSortOptions;
});

const currentSortValue = computed(() => {
  if (activeCategory.value === 'clients') return clientSortBy.value;
  if (selectedArchiveFolder.value) return dossierSortBy.value;
  return folderSortBy.value;
});

function applySort(val: string) {
  if (activeCategory.value === 'clients') clientSortBy.value = val;
  else if (selectedArchiveFolder.value) dossierSortBy.value = val;
  else folderSortBy.value = val;
  isSortSheetOpen.value = false;
}

function handleFolderChange(folder: ArchiveFolder | null) {
  selectedArchiveFolder.value = folder;
  if (!folder) {
    dossierStatutFilter.value = 'ALL';
  }
}

function selectCategory(cat: ArchiveCategory) {
  activeCategory.value = cat;
  headerState.searchQuery = '';
  selectedArchiveFolder.value = null;
  dossierStatutFilter.value = 'ALL';
  void router.replace({ query: { ...route.query, tab: cat } });
}

watch(
  () => route.query.tab,
  (tab) => {
    activeCategory.value = tab === 'clients' ? 'clients' : 'dossiers';
  },
  { immediate: true }
);

onMounted(() => {
  void dossierStore.fetchArchiveFolders();
  void dossierStore.fetchArchivedDossiers();
  void clientStore.fetchArchivedClients();
});
</script>

<style scoped>
.archives-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
  width: 100%;
  padding: 0.85rem 0.85rem 1.5rem;
  background: var(--bg-app, #f4f6fa);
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
}

.sort-svg {
  width: 19px;
  height: 19px;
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
</style>
