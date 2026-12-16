import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "../services/api";
import { useNotificationStore } from "./notificationStore";

export type TypeClient = "PERSONNE_PHYSIQUE" | "PERSONNE_MORALE";
export type StatutClient = "ACTIF" | "INACTIF" | "PROSPECT" | "ARCHIVE";

// Correspond à ClientSerializer
export interface ClientListItem {
  id: string; // UUID
  reference_client: string;
  type_client: TypeClient;
  statut: StatutClient;
  nom_complet: string;
  nom: string;
  prenoms: string;
  raison_sociale: string;
  telephone_1: string;
  telephone_2: string;
  email: string;
  adresse: string;
  ville: string;
  commune: string;
  pays?: string;
  charge_de_clientele: number | string | null;
  date_creation: string;
  date_premier_contact: string | null;
}

export interface ClientPayload {
  type_client: TypeClient;
  statut?: StatutClient;
  nom?: string;
  prenoms?: string;
  date_naissance?: string | null;
  lieu_naissance?: string;
  raison_sociale?: string;
  forme_juridique?: string;
  numero_rccm?: string;
  numero_cc?: string;
  representant_legal_nom?: string;
  representant_legal_fonction?: string;
  telephone_1: string;
  telephone_2?: string;
  email?: string;
  adresse?: string;
  ville?: string;
  commune?: string;
  pays?: string;
  notes?: string;
}

/** Récupère toutes les pages d'un endpoint DRF paginé (ou une simple liste). */
async function fetchAllPages(url: string): Promise<ClientListItem[] | null> {
  const items: ClientListItem[] = [];
  const separator = url.includes("?") ? "&" : "?";
  let page = 1;
  for (;;) {
    const response = await api(`${url}${separator}page=${page}`, "GET");
    if (!response.ok) return null;
    const data = await response.json();
    if (Array.isArray(data)) return data;
    items.push(...(data.results ?? []));
    if (!data.next) return items;
    page += 1;
  }
}

export const useClientStore = defineStore("client", () => {
  const clients = ref<ClientListItem[]>([]);
  const trashClients = ref<ClientListItem[]>([]);
  const archivedClients = ref<ClientListItem[]>([]);
  const isLoading = ref(false);
  const fieldErrors = ref<Record<string, string>>({});
  const errorMessage = ref("");

  const CLIENTS_CACHE_KEY = "docsira_pwa:clients_cache";
  const ARCHIVED_CLIENTS_CACHE_KEY = "docsira_pwa:archived_clients_cache";

  function saveListCache(key: string, items: ClientListItem[]) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(key, JSON.stringify(items.slice(0, 200)));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadListCache(key: string): ClientListItem[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ClientListItem[]) : [];
    } catch {
      return [];
    }
  }

  async function fetchClients() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllPages("/Client/");
      if (!items) {
        const cached = loadListCache(CLIENTS_CACHE_KEY);
        if (cached.length > 0 && clients.value.length === 0) {
          clients.value = cached;
        }
        errorMessage.value = "Impossible de charger la liste des clients";
        return false;
      }
      clients.value = items;
      saveListCache(CLIENTS_CACHE_KEY, items);
      return true;
    } catch (error) {
      console.error(error);
      const cached = loadListCache(CLIENTS_CACHE_KEY);
      if (cached.length > 0 && clients.value.length === 0) {
        clients.value = cached;
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchArchivedClients() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllPages("/Client/archives/");
      if (!items) {
        const cached = loadListCache(ARCHIVED_CLIENTS_CACHE_KEY);
        if (cached.length > 0 && archivedClients.value.length === 0) {
          archivedClients.value = cached;
        }
        errorMessage.value = "Impossible de charger les clients archivés";
        return false;
      }
      archivedClients.value = items;
      saveListCache(ARCHIVED_CLIENTS_CACHE_KEY, items);
      return true;
    } catch (error) {
      console.error(error);
      const cached = loadListCache(ARCHIVED_CLIENTS_CACHE_KEY);
      if (cached.length > 0 && archivedClients.value.length === 0) {
        archivedClients.value = cached;
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchTrashClients() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllPages("/Client/?trash=true");
      if (!items) {
        errorMessage.value = "Impossible de charger la corbeille";
        return false;
      }
      trashClients.value = items;
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function archiveClient(id: string): Promise<boolean> {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/Client/${id}/archive/`, "POST");
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        errorMessage.value = data?.message || "Impossible d'archiver le client";
        return false;
      }

      const found = clients.value.find((c) => c.id === id);
      clients.value = clients.value.filter((c) => c.id !== id);
      if (found) {
        archivedClients.value = [{ ...found, statut: "ARCHIVE" }, ...archivedClients.value];
      } else {
        await fetchArchivedClients();
      }
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function restoreArchivedClient(id: string): Promise<boolean> {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/Client/${id}/archive/`, "DELETE");
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        errorMessage.value = data?.message || "Impossible de restaurer le client";
        return false;
      }

      const found = archivedClients.value.find((c) => c.id === id);
      archivedClients.value = archivedClients.value.filter((c) => c.id !== id);
      if (found) {
        clients.value = [{ ...found, statut: "ACTIF" }, ...clients.value];
      } else {
        await fetchClients();
      }
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function addClient(payload: ClientPayload) {
    isLoading.value = true;
    errorMessage.value = "";
    fieldErrors.value = {};
    try {
      const cleaned = Object.fromEntries(
        Object.entries(payload).filter(([, v]) => v !== "" && v !== null && v !== undefined),
      );
      const response = await api("/Client/", "POST", cleaned);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errors = data?.errors ?? {};
        for (const [key, value] of Object.entries(errors)) {
          fieldErrors.value[key] = Array.isArray(value) ? String(value[0]) : String(value);
        }
        errorMessage.value =
          fieldErrors.value.non_field_errors || data?.message || "Création du client impossible";
        return false;
      }
      if (data?.client) {
        clients.value.unshift(data.client);
        if (data.client.id) {
          useNotificationStore().recordSelfAction(
            `new_client:${data.client.id}`,
            data.client.date_creation || new Date().toISOString(),
          );
        }
      }
      await fetchClients();
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateClient(id: string, payload: ClientPayload) {
    isLoading.value = true;
    errorMessage.value = "";
    fieldErrors.value = {};
    try {
      const cleaned = Object.fromEntries(
        Object.entries(payload).filter(([, v]) => v !== "" && v !== null && v !== undefined),
      );
      const response = await api(`/Client/${id}/`, "PATCH", cleaned);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errors = data?.errors ?? {};
        for (const [key, value] of Object.entries(errors)) {
          fieldErrors.value[key] = Array.isArray(value) ? String(value[0]) : String(value);
        }
        errorMessage.value =
          fieldErrors.value.non_field_errors || data?.message || "Modification du client impossible";
        return false;
      }
      
      const index = clients.value.findIndex(c => c.id === id);
      if (index !== -1 && data?.client) {
        clients.value[index] = data.client;
      }
      const archIndex = archivedClients.value.findIndex(c => c.id === id);
      if (archIndex !== -1 && data?.client) {
        archivedClients.value[archIndex] = data.client;
      }
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteClient(id: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/Client/${id}/`, "DELETE");
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        errorMessage.value = data?.message || "Suppression du client impossible";
        return false;
      }
      clients.value = clients.value.filter(c => c.id !== id);
      archivedClients.value = archivedClients.value.filter(c => c.id !== id);
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function restoreClient(id: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/Client/${id}/restore/`, "POST");
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        errorMessage.value = data?.message || "Restauration du client impossible";
        return false;
      }
      trashClients.value = trashClients.value.filter(c => c.id !== id);
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteClientPermanently(id: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/Client/${id}/permanent-delete/`, "DELETE");
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        errorMessage.value = data?.message || "Suppression définitive du client impossible";
        return false;
      }
      trashClients.value = trashClients.value.filter(c => c.id !== id);
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  function findCachedClientById(id: string): ClientListItem | null {
    const targetId = String(id);
    return (
      clients.value.find((c) => String(c.id) === targetId) ??
      archivedClients.value.find((c) => String(c.id) === targetId) ??
      loadListCache(CLIENTS_CACHE_KEY).find((c) => String(c.id) === targetId) ??
      null
    );
  }

  async function fetchClientById(id: string): Promise<ClientListItem | null> {
    try {
      const response = await api(`/Client/${id}/`, "GET");
      if (response.ok) {
        return (await response.json()) as ClientListItem;
      }
      return findCachedClientById(id);
    } catch (error) {
      console.error(error);
      return findCachedClientById(id);
    }
  }

  return {
    clients,
    trashClients,
    archivedClients,
    isLoading,
    fieldErrors,
    errorMessage,
    fetchClients,
    fetchArchivedClients,
    fetchTrashClients,
    fetchClientById,
    archiveClient,
    restoreArchivedClient,
    addClient,
    updateClient,
    deleteClient,
    restoreClient,
    deleteClientPermanently,
  };
});
