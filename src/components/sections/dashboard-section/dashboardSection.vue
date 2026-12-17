<template>
  <section class="dashboard-shell">
    <div class="dashboard-layout">
      <!-- Colonne principale gauche -->
      <div class="dashboard-main">
        <!-- Barre de recherche supérieure -->
        <div class="top-bar">
          <div class="search-field-wrap">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.8"
              stroke="currentColor"
              class="search-icon"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Rechercher un dossier, un client ou une référence..."
              class="search-input"
              @keyup.enter="handleSearchSubmit"
            />
          </div>
        </div>

        <!-- Bannière de bienvenue + 3 liens (Workspace, Mon espace, Archives) -->
        <DashboardWelcomeBanner
          :userName="displayUserName"
          :totalDossiers="dashboardStore.stats.total_dossiers"
          :completedDossiers="dashboardStore.stats.completed_dossiers"
          :completedPercentage="dashboardStore.stats.completed_percentage"
          :archivedDossiers="dashboardStore.stats.archived_dossiers"
          @navigate="navigateTo"
        />

        <!-- Graphiques : Répartition (Terminés / En cours / Archivés) + Évolution 6 mois -->
        <DashboardAnalyticsCharts
          :totalDossiers="dashboardStore.stats.total_dossiers"
          :completedDossiers="dashboardStore.stats.completed_dossiers"
          :completedPercentage="dashboardStore.stats.completed_percentage"
          :archivedDossiers="dashboardStore.stats.archived_dossiers"
          :activeDossiers="dashboardStore.stats.active_dossiers"
          :monthlyActivity="dashboardStore.stats.monthly_activity"
        />

        <!-- Tableau Progression des dossiers -->
        <DashboardProgressTable
          :dossiers="dashboardStore.stats.recent_dossiers"
          :searchQuery="searchQuery"
          :isLoading="dashboardStore.isLoadingStats"
          :isOnline="isOnline"
          @open-dossier="openDossierDetail"
          @view-all="navigateTo('/dashboard/affairs')"
        />
      </div>

      <!-- Panneau droit : Profil, Calendrier mensuel déplié, Deadlines prévues & Nouveaux clients -->
      <DashboardDeadlinesCalendar
        class="dashboard-aside"
        :deadlines="dashboardStore.deadlines"
        :recentClients="dashboardStore.stats.recent_clients"
        :userName="displayUserName"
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

    <DeadlineModal
      :isOpen="isDeadlineModalOpen"
      :initialDate="modalInitialDate"
      :dossiers="dossierStore.allDossiers"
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
  type DashboardRecentClient,
  type DeadlinePayload,
} from '../../../stores/dashboardStore';
import { useClientDossierStore } from '../../../stores/dossierStore';
import { useNetworkStatus } from '../../../services/network';
import DashboardWelcomeBanner from './widgets/DashboardWelcomeBanner.vue';
import DashboardAnalyticsCharts from './widgets/DashboardAnalyticsCharts.vue';
import DashboardProgressTable from './widgets/DashboardProgressTable.vue';
import DashboardDeadlinesCalendar from './widgets/DashboardDeadlinesCalendar.vue';
import DeadlineModal from './widgets/DeadlineModal.vue';
import viewClientModale from '../../modale/viewClientModale.vue';

const router = useRouter();
const authStore = useAuthStore();
const clientStore = useClientStore();
const dashboardStore = useDashboardStore();
const dossierStore = useClientDossierStore();
const { isOnline } = useNetworkStatus();

const searchQuery = ref('');
const isDeadlineModalOpen = ref(false);
const modalInitialDate = ref(new Date().toISOString().slice(0, 10));
const isClientViewOpen = ref(false);
const selectedClient = ref<ClientListItem | DashboardRecentClient | null>(null);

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

async function handleToggleDeadline(deadline: DashboardDeadline) {
  if (!authStore.isAdmin) return;
  await dashboardStore.toggleDeadlineComplete(deadline);
}

async function handleDeleteDeadline(deadline: DashboardDeadline) {
  if (!authStore.isAdmin) return;
  await dashboardStore.deleteDeadline(deadline.id);
}

function handleSearchSubmit() {
  if (
    searchQuery.value.trim() &&
    dashboardStore.stats.recent_dossiers.length === 0
  ) {
    void router.push('/dashboard/affairs');
  }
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

onMounted(async () => {
  const tasks: Promise<unknown>[] = [
    dashboardStore.fetchDashboardStats(),
    dashboardStore.fetchDeadlines(),
  ];
  if (!authStore.user?.username) {
    tasks.push(authStore.fetchUserProfile());
  }
  if (dossierStore.allDossiers.length === 0) {
    tasks.push(dossierStore.fetchAllDossiers());
  }
  await Promise.all(tasks);
});
</script>

<style scoped>
.dashboard-shell {
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: #f6f7fb;
  padding: 1.25rem 1.4rem 2rem;
  scrollbar-width: thin;
}

.dashboard-layout {
  max-width: 1380px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 332px;
  gap: 1.25rem;
  align-items: start;
}

.dashboard-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.top-bar {
  display: flex;
  align-items: center;
}

.search-field-wrap {
  flex: 1;
  max-width: 480px;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.52rem 0.9rem;
  border-radius: 10px;
  border: 1px solid #e6ebf2;
  background: #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.03);
}

.search-field-wrap:focus-within {
  border-color: var(--primary-color, #005792);
}

.search-icon {
  width: 16px;
  height: 16px;
  color: #94a3b8;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  outline: none;
  font-size: 0.82rem;
  color: #0f172a;
}

.search-input::placeholder {
  color: #94a3b8;
}

.dashboard-aside {
  position: sticky;
  top: 0;
}

@media (max-width: 1180px) {
  .dashboard-layout {
    grid-template-columns: 1fr;
  }

  .dashboard-aside {
    position: static;
  }
}

@media (max-width: 1023px) {
  .dashboard-shell {
    padding: 0.95rem 0.9rem 5.5rem;
  }
}

@media (max-width: 580px) {
  .search-field-wrap {
    max-width: none;
    width: 100%;
  }
}
</style>
