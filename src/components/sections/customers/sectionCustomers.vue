<template>
  <div class="main-section gap-2">
    <headerNav 
      title="Mes clients" 
      :showToolsButton="authStore.canEdit" 
      @handleEvent="isOpen = true" 
      v-model="searchQuery"
    >
    </headerNav>

    <div v-if="clientStore.clients.length > 0" class="content-container">
      <div v-if="filteredClients.length > 0" class="flex flex-col gap-4">
        <div class="clients-grid">
          <customerCard
            v-for="client in paginatedClients"
            :key="client.id"
            :client="client"
            :canEdit="authStore.canEdit"
            @view="viewClient"
            @edit="editClient"
            @share="shareClient"
            @archive="archiveClient"
            @delete="deleteClient"
            @folders="openFolders"
          />
        </div>

        <!-- Pagination -->
        <Pagination
          v-model="currentPage"
          :totalItems="filteredClients.length"
          :pageSize="pageSize"
          :hideOnSinglePage="false"
        />
      </div>

      <div v-else class="flex-1 w-full flex justify-center items-center">
        <emptyCards
          title="Mes clients"
          :mainText="`Aucun client trouvé pour '${searchQuery}'`"
          subtitle="Vérifiez l'orthographe ou essayez un autre terme."
          :showAddButton="false"
        />
      </div>
    </div>

    <div v-else-if="clientStore.isLoading" class="h-full w-full flex justify-center items-center">
      <LogoLoader size="lg" label="Chargement des clients..." />
    </div>

    <div v-else class="h-full w-full flex justify-center items-center">
      <emptyCards
        v-if="!isOnline"
        title="Mes clients"
        mainText="Vous n'êtes pas connecté à internet"
        subtitle="Vérifiez votre connexion internet et réessayez."
        :showAddButton="false"
        :isOffline="true"
      />
      <emptyCards
        v-else
        title="Mes clients"
        mainText="Vous n'avez aucun client."
        subtitle="Ajoutez votre premier client."
        btnLabel="Ajouter un client"
        :showAddButton="authStore.canEdit"
        @add="isOpen = true"
      />
    </div>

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
import headerNav from '../../navbar/headerNav.vue';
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
import { useAuthStore } from '../../../stores/authStore';
import { useTutorialStore } from '../../../stores/tutorialStore';
import { useNetworkStatus } from '../../../services/network';

const clientStore = useClientStore();
const authStore = useAuthStore();
const tutorialStore = useTutorialStore();
const { isOnline } = useNetworkStatus();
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
const searchQuery = ref('');
const currentPage = ref(1);
const pageSize = ref(12);
const selectedClient = ref<any>(null);
const clientToDelete = ref<any>(null);

const filteredClients = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return clientStore.clients;
  return clientStore.clients.filter(c =>
    [c.nom_complet, c.reference_client, c.email, c.telephone_1, c.ville]
      .some(v => (v || '').toLowerCase().includes(q))
  );
});

// Réinitialiser la page quand la recherche change
watch(searchQuery, () => {
  currentPage.value = 1;
});

const paginatedClients = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredClients.value.slice(start, start + pageSize.value);
});

function onCreated() {
  isOpen.value = false;
  tutorialStore.notifyAction('client_created');
  successTitle.value = "Client créé avec succès";
  successSubtitle.value = "Le nouveau client a été ajouté à votre liste.";
  isSuccess.value = true;
}

function onUpdated() {
  isEditOpen.value = false;
  successTitle.value = "Client mis à jour";
  successSubtitle.value = "Les informations du client ont été modifiées avec succès.";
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
  console.log("Partager client", client.id);
}

async function archiveClient(client: any) {
  const ok = await clientStore.archiveClient(client.id);
  if (ok) {
    successTitle.value = "Client archivé";
    successSubtitle.value = "Le client a été transféré dans les archives du cabinet.";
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
    await new Promise(resolve => setTimeout(resolve, 1000));
    isDeleting.value = false;
    if (ok) {
      isDeleteSuccess.value = true;
    }
  }
}

onMounted(() => {
  clientStore.fetchClients();
});
</script>

<style scoped>
.main-section { display: flex; flex-direction: column; height: 100%; }
.content-container { padding: 0.5rem; flex: 1; display: flex; flex-direction: column; }

.clients-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.5rem;
  width: 100%;
}

@media (min-width: 1200px) {
  .clients-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

.size-4 { width: 1rem; height: 1rem; }
.size-5 { width: 1.25rem; height: 1.25rem; }
</style>
