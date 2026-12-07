<template>
  <div class="main-section customers-mobile">
    <!-- Barre de recherche persistante en haut + filtre rapide -->
    <div class="sticky-controls">
      <div class="persistent-search-box">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="search-svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          v-model="searchQuery"
          type="search"
          class="persistent-search-input"
          placeholder="Rechercher un client (nom, réf, tél, e-mail)..."
        />
        <button
          v-if="searchQuery"
          type="button"
          class="clear-btn"
          aria-label="Effacer"
          @click="searchQuery = ''"
        >
          ✕
        </button>
      </div>

      <FilterChips v-if="clientStore.clients.length > 0" v-model="quickFilter" :items="filterChipItems" />
    </div>

    <div v-if="clientStore.clients.length > 0" class="content-container">
      <div v-if="filteredClients.length > 0" class="clients-stack">
        <customerCard
          v-for="client in paginatedClients"
          :key="client.id"
          :client="client"
          :canEdit="authStore.canEdit"
          :isOnline="isOnline"
          :activeDossiersCount="clientDossierCount(client.id)"
          @view="viewClient"
          @edit="editClient"
          @share="shareClient"
          @archive="archiveClient"
          @delete="deleteClient"
          @folders="openFolders"
        />

        <Pagination
          v-model="currentPage"
          :totalItems="filteredClients.length"
          :pageSize="pageSize"
          :hideOnSinglePage="false"
        />
      </div>

      <div v-else class="state-empty">
        <emptyCards
          title="Clients"
          :mainText="searchQuery ? `Aucun client trouvé pour « ${searchQuery} »` : 'Aucun client pour ce filtre'"
          subtitle="Vérifiez l'orthographe ou modifiez le filtre actif."
          :showAddButton="false"
        />
      </div>
    </div>

    <div v-else-if="clientStore.isLoading" class="state-empty">
      <LogoLoader size="lg" label="Chargement des clients..." />
    </div>

    <div v-else class="state-empty">
      <emptyCards
        v-if="!isOnline"
        title="Clients"
        mainText="Vous n'êtes pas connecté à internet"
        subtitle="Vérifiez votre connexion internet et réessayez."
        :showAddButton="false"
        :isOffline="true"
      />
      <emptyCards
        v-else
        title="Clients"
        mainText="Vous n'avez aucun client."
        subtitle="Ajoutez votre premier client."
        btnLabel="Ajouter un client"
        :showAddButton="authStore.canEdit"
        @add="isOpen = true"
      />
    </div>

    <!-- FAB + Nouveau client en zone du pouce -->
    <button
      v-if="authStore.canEdit"
      type="button"
      class="fab-add-btn"
      data-tour="header-add-btn"
      aria-label="Ajouter un client"
      :disabled="!isOnline"
      @click="isOpen = true"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.4" stroke="currentColor" class="fab-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    </button>

    <addClientModale :isOpen="isOpen" @close="isOpen = false" @created="onCreated" />
    <viewClientModale :isOpen="isViewOpen" :client="selectedClient" @close="isViewOpen = false" />
    <clientDossiersModale :isOpen="isFoldersOpen" :client="selectedClient" @close="isFoldersOpen = false" />
    <editClientModale :isOpen="isEditOpen" :client="selectedClient" @close="isEditOpen = false" @updated="onUpdated" />
    <deleteModale
      :isOpen="isDeleteOpen"
      :isLoading="isDeleting"
      :isSuccess="isDeleteSuccess"
      :itemName="clientToDelete?.nom_complet || 'ce client'"
      title="Supprimer le client"
      description="Êtes-vous sûr de vouloir envoyer ce client à la corbeille ?"
      subtext="Vous pourrez le restaurer depuis la corbeille."
      successTitle="Client déplacé vers la corbeille"
      successSubtitle="Le client a été envoyé à la corbeille."
      @close="isDeleteOpen = false; isDeleteSuccess = false"
      @delete="confirmDeleteClient"
    />

    <SuccesModale
      modaleTitle="Succès"
      :isOpen="isSuccess"
      :title="successTitle"
      :subtitle="successSubtitle"
      actionText="continuer"
      @close="isSuccess = false"
      @handleEvent="isSuccess = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import FilterChips, { type FilterChipItem } from '../../mobile/FilterChips.vue';
import emptyCards from '../../cards/emptyCards.vue';
import customerCard from '../../cards/customerCard.vue';
import addClientModale from '../../modale/addClientModale.vue';
import viewClientModale from '../../modale/viewClientModale.vue';
import clientDossiersModale from '../../modale/clientDossiersModale.vue';
import editClientModale from '../../modale/editClientModale.vue';
import deleteModale from '../../modale/deleteModale.vue';
import SuccesModale from '../../modale/succesModale.vue';
import LogoLoader from '../../tools/LogoLoader.vue';
import Pagination from '../../tools/Pagination.vue';
import { useClientStore } from '../../../stores/clientStore';
import { useClientDossierStore } from '../../../stores/dossierStore';
import { useAuthStore } from '../../../stores/authStore';
import { useTutorialStore } from '../../../stores/tutorialStore';
import { useNetworkStatus } from '../../../services/network';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';

const route = useRoute();
const clientStore = useClientStore();
const dossierStore = useClientDossierStore();
const authStore = useAuthStore();
const tutorialStore = useTutorialStore();
const { isOnline } = useNetworkStatus();

useConfigureMobileHeader(() => ({
  title: 'Clients',
  searchable: false,
}));

const isOpen = ref(false);
const isViewOpen = ref(false);
const isFoldersOpen = ref(false);
const isEditOpen = ref(false);
const isDeleteOpen = ref(false);
const isDeleting = ref(false);
const isDeleteSuccess = ref(false);
const isSuccess = ref(false);
const successTitle = ref('');
const successSubtitle = ref('');
const searchQuery = ref(typeof route.query.q === 'string' ? route.query.q : '');
const quickFilter = ref('ALL');

watch(
  () => route.query.q,
  (q) => {
    if (typeof q === 'string') {
      searchQuery.value = q;
    }
  }
);
const currentPage = ref(1);
const pageSize = ref(12);
const selectedClient = ref<any>(null);
const clientToDelete = ref<any>(null);

const filterChipItems = computed<FilterChipItem[]>(() => [
  { value: 'ALL', label: 'Tous', count: clientStore.clients.length },
  {
    value: 'PERSONNE_MORALE',
    label: 'Entreprise',
    count: clientStore.clients.filter((c) => c.type_client === 'PERSONNE_MORALE').length,
  },
  {
    value: 'PERSONNE_PHYSIQUE',
    label: 'Particulier',
    count: clientStore.clients.filter((c) => c.type_client === 'PERSONNE_PHYSIQUE').length,
  },
]);

const dossiersCountByClient = computed(() => {
  const counts: Record<string, number> = {};
  for (const d of dossierStore.allDossiers) {
    const cid = d.client?.id;
    if (cid) {
      const key = String(cid);
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return counts;
});

function clientDossierCount(clientId: string): number {
  return dossiersCountByClient.value[String(clientId)] || 0;
}

const filteredClients = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const f = quickFilter.value;

  return clientStore.clients.filter((c) => {
    if (f === 'PERSONNE_MORALE' || f === 'PERSONNE_PHYSIQUE') {
      if (c.type_client !== f) return false;
    }

    if (!q) return true;
    return [c.nom_complet, c.reference_client, c.email, c.telephone_1, c.ville].some((v) =>
      (v || '').toLowerCase().includes(q)
    );
  });
});

watch([searchQuery, quickFilter], () => {
  currentPage.value = 1;
});

const paginatedClients = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredClients.value.slice(start, start + pageSize.value);
});

function onCreated() {
  isOpen.value = false;
  tutorialStore.notifyAction('client_created');
  successTitle.value = 'Client créé avec succès';
  successSubtitle.value = 'Le nouveau client a été ajouté à votre liste.';
  isSuccess.value = true;
}

function onUpdated() {
  isEditOpen.value = false;
  successTitle.value = 'Client mis à jour';
  successSubtitle.value = 'Les informations du client ont été modifiées avec succès.';
  isSuccess.value = true;
}

function viewClient(client: any) {
  selectedClient.value = client;
  isViewOpen.value = true;
}

function openFolders(client: any) {
  selectedClient.value = client;
  isFoldersOpen.value = true;
}

function editClient(client: any) {
  selectedClient.value = client;
  isEditOpen.value = true;
}

function shareClient(client: any) {
  console.log('Partager client', client.id);
}

async function archiveClient(client: any) {
  const ok = await clientStore.archiveClient(client.id);
  if (ok) {
    successTitle.value = 'Client archivé';
    successSubtitle.value = 'Le client a été transféré dans les archives du cabinet.';
    isSuccess.value = true;
  }
}

function deleteClient(client: any) {
  clientToDelete.value = client;
  isDeleteOpen.value = true;
}

async function confirmDeleteClient() {
  if (clientToDelete.value) {
    isDeleting.value = true;
    const ok = await clientStore.deleteClient(clientToDelete.value.id);
    await new Promise((resolve) => setTimeout(resolve, 600));
    isDeleting.value = false;
    if (ok) {
      isDeleteSuccess.value = true;
    }
  }
}

onMounted(() => {
  void clientStore.fetchClients();
  if (dossierStore.allDossiers.length === 0) {
    void dossierStore.fetchAllDossiers();
  }
});
</script>

<style scoped>
.customers-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
  padding: 0.85rem 0.85rem 1.5rem;
  background: var(--bg-app, #f4f6fa);
}

.sticky-controls {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.persistent-search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-svg {
  position: absolute;
  left: 0.9rem;
  width: 18px;
  height: 18px;
  color: #64748b;
  pointer-events: none;
}

.persistent-search-input {
  width: 100%;
  min-height: 48px;
  padding: 0.6rem 2.5rem 0.6rem 2.65rem;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 16px;
  outline: none;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.persistent-search-input:focus {
  border-color: var(--brand-primary, #005792);
}

.clear-btn {
  position: absolute;
  right: 0.3rem;
  width: 38px;
  height: 38px;
  padding: 0;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 0.85rem;
  cursor: pointer;
}

.content-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.clients-stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.state-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem 0;
}

.fab-add-btn {
  position: fixed;
  right: max(16px, calc((100vw - 720px) / 2 + 16px));
  bottom: calc(86px + env(safe-area-inset-bottom, 0px));
  z-index: 65;
  width: 54px;
  height: 54px;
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
}

.fab-add-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fab-svg {
  width: 26px;
  height: 26px;
}
</style>
