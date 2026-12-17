<template>
  <section class="dashboard-shell">
    <div class="dashboard-stack">
      <!-- 1. En-tête compact + 4 tuiles KPI strictement Workspace (zéro archivé) -->
      <DashboardWelcomeBanner
        :userName="displayUserName"
        :activeDossiers="workspaceActiveDossiers"
        :completedDossiers="workspaceCompletedDossiers"
        :workspaceDocumentsCount="workspaceDocuments.length"
        :todayDeadlinesCount="todayDeadlinesCount"
        @navigate="navigateTo"
        @focus-deadlines="scrollToDeadlines"
      />

      <!-- 2. Priorités & Échéances avant le calendrier repliable -->
      <div ref="deadlinesSectionRef">
        <DashboardDeadlinesCalendar
          :deadlines="workspaceDeadlines"
          :recentClients="dashboardStore.stats.recent_clients"
          :canEdit="authStore.canEdit"
          :canManageDeadlines="authStore.isAdmin"
          :isOnline="isOnline"
          :isLoading="dashboardStore.isLoadingDeadlines"
          :isSaving="dashboardStore.isSavingDeadline"
          @add-deadline="openCreateDeadline"
          @open-affair="openDossierDetail"
          @open-client="openClientDetail"
          @navigate="navigateTo"
          @toggle-deadline="handleToggleDeadline"
          @delete-deadline="handleDeleteDeadline"
        />
      </div>

      <!-- 4. Analytique swipeable -->
      <DashboardAnalyticsCharts
        :totalDossiers="chartTotalDossiers"
        :completedDossiers="chartCompletedDossiers"
        :completedPercentage="chartCompletedPercentage"
        :archivedDossiers="chartArchivedDossiers"
        :activeDossiers="chartActiveDossiers"
        :monthlyActivity="chartMonthlyActivity"
      />

      <!-- 5. Dossiers actifs du Workspace -->
      <DashboardProgressTable
        :dossiers="workspaceProgressRows"
        :searchQuery="headerState.searchQuery"
        :isLoading="dossierStore.isLoading"
        :isOnline="isOnline"
        @open-dossier="openDossierDetail"
        @view-all="navigateTo('/dashboard/affairs')"
      />
    </div>

    <DeadlineModal
      :isOpen="isDeadlineModalOpen"
      :initialDate="modalInitialDate"
      :dossiers="workspaceDossiers"
      :isSaving="dashboardStore.isSavingDeadline"
      :errorMessage="dashboardStore.error"
      @close="closeDeadlineModal"
      @save="saveDeadline"
    />

    <viewClientModale
      :isOpen="isClientViewOpen"
      :client="selectedClient"
      @close="isClientViewOpen = false"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../../stores/authStore';
import { useClientStore, type ClientListItem } from '../../../stores/clientStore';
import {
  useDashboardStore,
  type DashboardDeadline,
  type DashboardMonthlyPoint,
  type DashboardRecentClient,
  type DashboardRecentDossier,
  type DeadlinePayload,
} from '../../../stores/dashboardStore';
import { useClientDossierStore } from '../../../stores/dossierStore';
import {
  buildDocumentVersionLineages,
  useDocumentStore,
  type DossierDocument,
} from '../../../stores/documentStore';
import { useNetworkStatus } from '../../../services/network';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';
import DashboardWelcomeBanner from './widgets/DashboardWelcomeBanner.vue';
import DashboardAnalyticsCharts from './widgets/DashboardAnalyticsCharts.vue';
import DashboardProgressTable from './widgets/DashboardProgressTable.vue';
import DashboardDeadlinesCalendar from './widgets/DashboardDeadlinesCalendar.vue';
import DeadlineModal from './widgets/DeadlineModal.vue';
import viewClientModale from '../../modale/viewClientModale.vue';

const MONTH_SHORT_FR = [
  'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
  'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc',
];

const router = useRouter();
const authStore = useAuthStore();
const clientStore = useClientStore();
const dashboardStore = useDashboardStore();
const dossierStore = useClientDossierStore();
const documentStore = useDocumentStore();
const { isOnline } = useNetworkStatus();

const { headerState } = useConfigureMobileHeader(() => ({
  title: 'Accueil',
  searchable: true,
  searchPlaceholder: 'Rechercher un dossier, un client ou une référence...',
}));

const isDeadlineModalOpen = ref(false);
const modalInitialDate = ref(new Date().toISOString().slice(0, 10));
const deadlinesSectionRef = ref<HTMLElement | null>(null);
const isClientViewOpen = ref(false);
const selectedClient = ref<ClientListItem | DashboardRecentClient | null>(null);

const workspaceDossiers = computed(() =>
  dossierStore.allDossiers.filter((d) => !d.is_archived && !d.is_deleted)
);

const workspaceAffairIdSet = computed(
  () => new Set(workspaceDossiers.value.map((d) => String(d.id)))
);

const workspaceDocuments = computed<DossierDocument[]>(() => {
  const ids = workspaceAffairIdSet.value;
  if (ids.size === 0) return [];

  const groupedByAffair = new Map<string, DossierDocument[]>();
  for (const doc of documentStore.allDocuments) {
    if (doc.is_deleted) continue;
    const affairKey = String(doc.affair);
    if (!ids.has(affairKey)) continue;
    const list = groupedByAffair.get(affairKey) ?? [];
    list.push(doc);
    groupedByAffair.set(affairKey, list);
  }

  const latestDocs: DossierDocument[] = [];
  for (const docs of groupedByAffair.values()) {
    const lineages = buildDocumentVersionLineages(docs);
    for (const lineage of lineages) {
      latestDocs.push(lineage.latest);
    }
  }

  latestDocs.sort(
    (a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()
  );
  return latestDocs;
});

const workspaceTotalDossiers = computed(() => workspaceDossiers.value.length);

const workspaceCompletedDossiers = computed(
  () =>
    workspaceDossiers.value.filter(
      (d) =>
        d.statut === 'TERMINE' ||
        d.statut === 'CLOTURE' ||
        (d.progression ?? 0) >= 100
    ).length
);

const workspaceActiveDossiers = computed(
  () =>
    workspaceDossiers.value.filter(
      (d) =>
        d.statut !== 'TERMINE' &&
        d.statut !== 'CLOTURE' &&
        d.statut !== 'ANNULE' &&
        d.statut !== 'EN_ATTENTE' &&
        d.statut !== 'BLOQUE' &&
        (d.progression ?? 0) < 100
    ).length
);

const workspaceCompletedPercentage = computed(() => {
  const total = workspaceTotalDossiers.value;
  if (total === 0) return 0;
  return Math.round((workspaceCompletedDossiers.value / total) * 100);
});

const hasRemoteStats = computed(() => dashboardStore.stats.total_dossiers > 0);

const chartTotalDossiers = computed(() =>
  hasRemoteStats.value ? dashboardStore.stats.total_dossiers : workspaceTotalDossiers.value
);

const chartCompletedDossiers = computed(() =>
  hasRemoteStats.value ? dashboardStore.stats.completed_dossiers : workspaceCompletedDossiers.value
);

const chartCompletedPercentage = computed(() =>
  hasRemoteStats.value
    ? dashboardStore.stats.completed_percentage
    : workspaceCompletedPercentage.value
);

const chartArchivedDossiers = computed(() =>
  hasRemoteStats.value ? dashboardStore.stats.archived_dossiers : 0
);

const chartActiveDossiers = computed(() =>
  hasRemoteStats.value ? dashboardStore.stats.active_dossiers : workspaceActiveDossiers.value
);

const workspaceMonthlyActivity = computed<DashboardMonthlyPoint[]>(() => {
  const now = new Date();
  const buckets: DashboardMonthlyPoint[] = [];
  const byKey = new Map<string, DashboardMonthlyPoint>();

  for (let i = 5; i >= 0; i -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const point: DashboardMonthlyPoint = {
      key,
      label: MONTH_SHORT_FR[dt.getMonth()] ?? '',
      created: 0,
      completed: 0,
      archived: 0,
    };
    buckets.push(point);
    byKey.set(key, point);
  }

  for (const dossier of workspaceDossiers.value) {
    const parsed = dossier.creation_date ? new Date(dossier.creation_date) : null;
    if (!parsed || Number.isNaN(parsed.getTime())) continue;
    const key = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}`;
    const bucket = byKey.get(key);
    if (!bucket) continue;
    bucket.created += 1;
    if (
      dossier.statut === 'TERMINE' ||
      dossier.statut === 'CLOTURE' ||
      (dossier.progression ?? 0) >= 100
    ) {
      bucket.completed += 1;
    }
  }

  return buckets;
});

const chartMonthlyActivity = computed<DashboardMonthlyPoint[]>(() =>
  dashboardStore.stats.monthly_activity.length > 0
    ? dashboardStore.stats.monthly_activity
    : workspaceMonthlyActivity.value
);

const workspaceProgressRows = computed<DashboardRecentDossier[]>(() => {
  return [...workspaceDossiers.value]
    .sort(
      (a, b) =>
        new Date(b.creation_date).getTime() - new Date(a.creation_date).getTime()
    )
    .map((d) => ({
      id: d.id,
      reference_affair: d.reference_affair,
      title: d.title,
      statut: d.statut,
      priority: '',
      progression: d.progression ?? 10,
      client_name: d.client?.nom_complet || 'Client',
      documents_count: d.documents_count ?? 0,
      last_activiation_date: d.creation_date,
      creation_date: d.creation_date,
    }));
});

const workspaceDeadlines = computed(() => {
  if (dossierStore.allDossiers.length === 0) return dashboardStore.deadlines;
  const ids = workspaceAffairIdSet.value;
  return dashboardStore.deadlines.filter(
    (dl) => !dl.affair_id || ids.has(String(dl.affair_id))
  );
});

const todayIso = computed(() => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
});

const todayDeadlinesCount = computed(
  () =>
    workspaceDeadlines.value.filter(
      (dl) => !dl.is_completed && dl.due_date === todayIso.value
    ).length
);

const displayUserName = computed(() => {
  const first = authStore.user?.first_name?.trim() || '';
  const last = authStore.user?.last_name?.trim() || '';
  const full = `${first} ${last}`.trim();
  return full || authStore.user?.username || 'Collaborateur';
});

function navigateTo(path: string) {
  void router.push(path);
}

function openDossierDetail(id: string) {
  void router.push(`/dashboard/affairs/${id}`);
}

async function openClientDetail(recentClient: DashboardRecentClient) {
  const targetId = String(recentClient.id);
  const localMatch =
    clientStore.clients.find((c) => String(c.id) === targetId) ??
    clientStore.archivedClients.find((c) => String(c.id) === targetId);

  selectedClient.value = localMatch || recentClient;
  isClientViewOpen.value = true;

  if (isOnline.value) {
    const fullClient = await clientStore.fetchClientById(recentClient.id);
    if (
      fullClient &&
      isClientViewOpen.value &&
      String(selectedClient.value?.id) === targetId
    ) {
      selectedClient.value = fullClient;
    }
  }
}

function scrollToDeadlines() {
  deadlinesSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openCreateDeadline(dateIso: string) {
  if (!authStore.isAdmin) return;
  modalInitialDate.value = dateIso;
  dashboardStore.error = null;
  isDeadlineModalOpen.value = true;
}

function closeDeadlineModal() {
  isDeadlineModalOpen.value = false;
}

async function saveDeadline(payload: DeadlinePayload) {
  if (!authStore.isAdmin) return;
  const saved = await dashboardStore.createDeadline(payload);
  if (saved) {
    closeDeadlineModal();
  }
}

async function handleToggleDeadline(deadline: DashboardDeadline) {
  if (!authStore.isAdmin) return;
  await dashboardStore.toggleDeadlineComplete(deadline);
}

async function handleDeleteDeadline(deadline: DashboardDeadline) {
  if (!authStore.isAdmin) return;
  await dashboardStore.deleteDeadline(deadline.id);
}

onMounted(async () => {
  const tasks: Promise<unknown>[] = [
    dossierStore.fetchAllDossiers(),
    documentStore.fetchAllDocuments(),
    dashboardStore.fetchDashboardStats(),
    dashboardStore.fetchDeadlines(),
  ];
  if (!authStore.user?.username) {
    tasks.push(authStore.fetchUserProfile());
  }
  await Promise.all(tasks);
});
</script>

<style scoped>
.dashboard-shell {
  flex: 1;
  width: 100%;
  background: var(--bg-app, #f4f6fa);
  padding: 0.9rem 0.85rem 1.25rem;
}

.dashboard-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
