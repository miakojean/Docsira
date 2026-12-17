import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "../services/api";
import type { ClientListItem } from "./clientStore";
import { useNotificationStore } from "./notificationStore";

/** Dossier (Affair) renvoyé par GET /affairs/ (AffairSerializer). */
export interface Dossier {
  id: string;
  reference_affair: string;
  title: string;
  type_affair: string;
  statut: string;
  creation_date: string;
  last_activiation_date?: string;
  termination_date?: string | null;
  client: ClientListItem | null;
  progression?: number;
  documents_count?: number;
  /** Extensions des derniers documents (max 3), pour l'aperçu du dossier. */
  documents_preview?: string[];
  is_archived?: boolean;
  archive_folder?: string | null;
  archived_at?: string | null;
  is_deleted?: boolean;
  deleted_at?: string | null;
  comments_count?: number;
  unread_comments_count?: number;
  created_by_name?: string | null;
  created_by?: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    account_type?: string;
  } | null;
}

/** Récupère toutes les pages d'un endpoint DRF paginé (ou une simple liste). */
async function fetchAllPages(url: string): Promise<Dossier[] | null> {
  const items: Dossier[] = [];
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

export interface AffairShareLink {
  id: string;
  affair: string;
  token: string;
  share_url: string;
  created_at: string;
  expires_at: string | null;
  is_active: boolean;
  is_expired: boolean;
  download_count: number;
}

export interface DossierPayload {
  title: string;
  client_id: string;
  type_affair?: string;
  initial_document: File;
  initial_document_title?: string;
}

export interface ArchiveFolder {
  id: string;
  name: string;
  archive_date: string;
  created_at: string;
  dossiers_count: number;
  preview_titles: string[];
}

export const useClientDossierStore = defineStore("clientDossier", () => {
  // clientId -> dossiers du client
  const dossiersByClient = ref<Record<string, Dossier[]>>({});
  // Tous les dossiers actifs du cabinet (page workspace)
  const allDossiers = ref<Dossier[]>([]);
  // Grands dossiers d'archive regroupés par date
  const archiveFolders = ref<ArchiveFolder[]>([]);
  // Tous les dossiers archivés du cabinet (page archives)
  const archivedDossiers = ref<Dossier[]>([]);
  // Tous les dossiers dans la corbeille
  const trashDossiers = ref<Dossier[]>([]);
  const isLoading = ref(false);
  const errorMessage = ref("");
  const fieldErrors = ref<Record<string, string>>({});

  const RECENT_DOSSIERS_CACHE_KEY = "docsira_pwa:recent_dossiers_cache";

  function saveDossiersCache(items: Dossier[]) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(RECENT_DOSSIERS_CACHE_KEY, JSON.stringify(items.slice(0, 100)));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadDossiersCache(): Dossier[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(RECENT_DOSSIERS_CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Dossier[]) : [];
    } catch {
      return [];
    }
  }

  async function fetchAllDossiers() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllPages("/affairs/");
      if (!items) {
        const cached = loadDossiersCache();
        if (cached.length > 0 && allDossiers.value.length === 0) {
          allDossiers.value = cached;
        }
        errorMessage.value = "Impossible de charger les dossiers";
        return false;
      }
      allDossiers.value = items;
      saveDossiersCache(items);
      return true;
    } catch (error) {
      console.error(error);
      const cached = loadDossiersCache();
      if (cached.length > 0 && allDossiers.value.length === 0) {
        allDossiers.value = cached;
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  const ARCHIVE_FOLDERS_CACHE_KEY = "docsira_pwa:archive_folders_cache";
  const ARCHIVED_DOSSIERS_CACHE_KEY = "docsira_pwa:archived_dossiers_cache";

  function saveJsonCache<T>(key: string, items: T[]) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(key, JSON.stringify(items.slice(0, 150)));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadJsonCache<T>(key: string): T[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  async function fetchArchiveFolders() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api("/affairs/archive-folders/", "GET");
      if (!response.ok) {
        const cached = loadJsonCache<ArchiveFolder>(ARCHIVE_FOLDERS_CACHE_KEY);
        if (cached.length > 0 && archiveFolders.value.length === 0) {
          archiveFolders.value = cached;
        }
        errorMessage.value = "Impossible de charger les dossiers d'archive";
        return false;
      }
      const data = await response.json().catch(() => []);
      archiveFolders.value = Array.isArray(data) ? (data as ArchiveFolder[]) : [];
      saveJsonCache(ARCHIVE_FOLDERS_CACHE_KEY, archiveFolders.value);
      return true;
    } catch (error) {
      console.error(error);
      const cached = loadJsonCache<ArchiveFolder>(ARCHIVE_FOLDERS_CACHE_KEY);
      if (cached.length > 0 && archiveFolders.value.length === 0) {
        archiveFolders.value = cached;
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteArchiveFolder(folderId: string): Promise<{ ok: boolean; movedCount: number }> {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/archive-folders/${folderId}/`, "DELETE");
      if (!response.ok) {
        errorMessage.value = "Impossible de supprimer le dossier d'archive";
        return { ok: false, movedCount: 0 };
      }
      const data = await response.json().catch(() => ({}));
      const movedCount = Number(data?.moved_count ?? 0);

      archiveFolders.value = archiveFolders.value.filter((f) => f.id !== folderId);
      archivedDossiers.value = archivedDossiers.value.filter((d) => d.archive_folder !== folderId);
      return { ok: true, movedCount };
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return { ok: false, movedCount: 0 };
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchArchivedDossiers(folderId?: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const url = folderId
        ? `/affairs/archives/?folder=${encodeURIComponent(folderId)}`
        : "/affairs/archives/";
      const items = await fetchAllPages(url);
      if (!items) {
        const cached = loadJsonCache<Dossier>(ARCHIVED_DOSSIERS_CACHE_KEY);
        if (cached.length > 0 && archivedDossiers.value.length === 0) {
          archivedDossiers.value = cached;
        }
        errorMessage.value = "Impossible de charger les dossiers archivés";
        return false;
      }
      if (!folderId) {
        archivedDossiers.value = items;
        saveJsonCache(ARCHIVED_DOSSIERS_CACHE_KEY, items);
      } else {
        const others = archivedDossiers.value.filter((d) => d.archive_folder !== folderId);
        archivedDossiers.value = [...items, ...others];
        saveJsonCache(ARCHIVED_DOSSIERS_CACHE_KEY, archivedDossiers.value);
      }
      return true;
    } catch (error) {
      console.error(error);
      const cached = loadJsonCache<Dossier>(ARCHIVED_DOSSIERS_CACHE_KEY);
      if (cached.length > 0 && archivedDossiers.value.length === 0) {
        archivedDossiers.value = cached;
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function archiveDossier(id: string): Promise<boolean> {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${id}/archive/`, "POST");
      if (!response.ok) {
        errorMessage.value = "Impossible d'archiver le dossier";
        return false;
      }
      const data = await response.json().catch(() => null);

      // Retirer des dossiers actifs
      const found = allDossiers.value.find((d) => d.id === id);
      allDossiers.value = allDossiers.value.filter((d) => d.id !== id);
      for (const clientId of Object.keys(dossiersByClient.value)) {
        dossiersByClient.value[clientId] = (dossiersByClient.value[clientId] ?? []).filter((d) => d.id !== id);
      }

      // Ajouter aux archives avec le grand dossier du jour renvoyé par le backend
      if (data?.dossier) {
        archivedDossiers.value = [data.dossier as Dossier, ...archivedDossiers.value.filter((d) => d.id !== id)];
      } else if (found) {
        archivedDossiers.value = [
          {
            ...found,
            is_archived: true,
            archive_folder: data?.archive_folder?.id ?? found.archive_folder ?? null,
          },
          ...archivedDossiers.value,
        ];
      } else {
        await fetchArchivedDossiers();
      }
      await fetchArchiveFolders();
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function restoreDossier(id: string): Promise<boolean> {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${id}/archive/`, "DELETE");
      if (!response.ok) {
        errorMessage.value = "Impossible de restaurer le dossier";
        return false;
      }

      // Retirer des archives
      const found = archivedDossiers.value.find((d) => d.id === id);
      archivedDossiers.value = archivedDossiers.value.filter((d) => d.id !== id);

      // Ajouter aux dossiers actifs
      if (found) {
        allDossiers.value = [{ ...found, is_archived: false, archive_folder: null }, ...allDossiers.value];
      } else {
        await fetchAllDossiers();
      }
      await fetchArchiveFolders();
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchClientDossiers(clientId: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllPages(`/affairs/?client=${clientId}`);
      if (!items) {
        errorMessage.value = "Impossible de charger les dossiers";
        return false;
      }
      dossiersByClient.value = {
        ...dossiersByClient.value,
        [clientId]: items,
      };
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /** Charge un dossier précis (page de détail). */
  async function fetchDossier(id: string): Promise<Dossier | null> {
    try {
      const response = await api(`/affairs/${id}/`, "GET");
      if (!response.ok) return null;
      return (await response.json()) as Dossier;
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  async function addDossier(payload: DossierPayload) {
    isLoading.value = true;
    errorMessage.value = "";
    fieldErrors.value = {};
    try {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("client_id", payload.client_id);
      formData.append("type_affair", payload.type_affair || "AUTRE");
      formData.append("initial_document", payload.initial_document);
      formData.append(
        "initial_document_title",
        (payload.initial_document_title || "").trim() || "Fiche de renseignement"
      );

      const response = await api("/affairs/", "POST", formData);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        for (const [key, value] of Object.entries(data ?? {})) {
          fieldErrors.value[key] = Array.isArray(value) ? String(value[0]) : String(value);
        }
        errorMessage.value = "Création du dossier impossible";
        return false;
      }
      const current = dossiersByClient.value[payload.client_id] ?? [];
      dossiersByClient.value = {
        ...dossiersByClient.value,
        [payload.client_id]: [data, ...current],
      };
      allDossiers.value = [data, ...allDossiers.value];
      if (data?.id) {
        useNotificationStore().recordSelfAction(`new_dossier:${data.id}`, new Date().toISOString());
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

  async function updateDossier(
    id: string,
    payload: { title?: string; client_id?: string; type_affair?: string; statut?: string }
  ) {
    isLoading.value = true;
    errorMessage.value = "";
    fieldErrors.value = {};
    try {
      const response = await api(`/affairs/${id}/`, "PATCH", payload);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        for (const [key, value] of Object.entries(data ?? {})) {
          fieldErrors.value[key] = Array.isArray(value) ? String(value[0]) : String(value);
        }
        errorMessage.value = "Modification du dossier impossible";
        return false;
      }

      // Mise à jour dans allDossiers
      const idx = allDossiers.value.findIndex((d) => d.id === id);
      if (idx !== -1) {
        allDossiers.value[idx] = data;
      }

      // Mise à jour dans archivedDossiers
      const archIdx = archivedDossiers.value.findIndex((d) => d.id === id);
      if (archIdx !== -1) {
        archivedDossiers.value[archIdx] = data;
      }

      // Mise à jour dans dossiersByClient
      for (const clientId of Object.keys(dossiersByClient.value)) {
        dossiersByClient.value[clientId] = (dossiersByClient.value[clientId] ?? []).filter((d) => d.id !== id);
      }
      if (data.client?.id) {
        const cId = data.client.id;
        if (dossiersByClient.value[cId]) {
          dossiersByClient.value[cId] = [data, ...dossiersByClient.value[cId]];
        }
      }
      if (
        data?.id &&
        (data.statut === "TERMINE" || data.statut === "CLOTURE" || (data.progression ?? 0) >= 100)
      ) {
        useNotificationStore().recordSelfAction(
          `completed_dossier:${data.id}`,
          data.last_activiation_date || new Date().toISOString(),
        );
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

  async function deleteDossier(id: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${id}/`, "DELETE");
      if (!response.ok) {
        errorMessage.value = "Suppression du dossier impossible";
        return false;
      }
      allDossiers.value = allDossiers.value.filter((d) => d.id !== id);
      const removedArchived = archivedDossiers.value.find((d) => d.id === id);
      archivedDossiers.value = archivedDossiers.value.filter((d) => d.id !== id);
      if (removedArchived?.archive_folder) {
        await fetchArchiveFolders();
      }
      for (const clientId of Object.keys(dossiersByClient.value)) {
        dossiersByClient.value[clientId] = (dossiersByClient.value[clientId] ?? []).filter((d) => d.id !== id);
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

  async function fetchAffairShareLinks(affairId: string): Promise<AffairShareLink[]> {
    try {
      const response = await api(`/affairs/${affairId}/share-links/`, "GET");
      if (!response.ok) return [];
      const data = await response.json().catch(() => []);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  async function createAffairShareLink(
    affairId: string,
    expiresInDays: number | null = 7,
  ): Promise<AffairShareLink | null> {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${affairId}/share-links/`, "POST", {
        expires_in_days: expiresInDays,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        errorMessage.value = data?.error || "Impossible de créer le lien de partage du dossier";
        return null;
      }
      return data as AffairShareLink;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return null;
    }
  }

  async function fetchTrashDossiers() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllPages("/affairs/?trash=true");
      if (!items) {
        errorMessage.value = "Impossible de charger la corbeille des dossiers";
        return false;
      }
      trashDossiers.value = items;
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function restoreTrashDossier(id: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${id}/restore/`, "POST");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = data?.message || data?.error || "Restauration du dossier impossible";
        return false;
      }
      const restored: Dossier | undefined = data?.dossier ?? trashDossiers.value.find((d) => d.id === id);
      trashDossiers.value = trashDossiers.value.filter((d) => d.id !== id);
      if (restored) {
        if (restored.is_archived) {
          archivedDossiers.value = [restored, ...archivedDossiers.value.filter((d) => d.id !== id)];
        } else {
          allDossiers.value = [restored, ...allDossiers.value.filter((d) => d.id !== id)];
        }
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

  async function deleteDossierPermanently(id: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${id}/permanent-delete/`, "DELETE");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = data?.message || data?.error || "Suppression définitive du dossier impossible";
        return false;
      }
      trashDossiers.value = trashDossiers.value.filter((d) => d.id !== id);
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function revokeAffairShareLink(affairId: string, linkId: string): Promise<boolean> {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/${affairId}/share-links/${linkId}/`, "DELETE");
      if (!response.ok) {
        errorMessage.value = "Impossible de révoquer le lien de partage";
        return false;
      }
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  function setDossierUnreadComments(affairId: string, count: number) {
    allDossiers.value = allDossiers.value.map((d) =>
      d.id === affairId ? { ...d, unread_comments_count: count } : d
    );
    const updatedMap: Record<string, Dossier[]> = {};
    for (const [clientId, list] of Object.entries(dossiersByClient.value)) {
      updatedMap[clientId] = list.map((d) =>
        d.id === affairId ? { ...d, unread_comments_count: count } : d
      );
    }
    dossiersByClient.value = updatedMap;
  }

  return {
    dossiersByClient,
    allDossiers,
    archiveFolders,
    archivedDossiers,
    trashDossiers,
    isLoading,
    errorMessage,
    fieldErrors,
    fetchAllDossiers,
    fetchArchiveFolders,
    deleteArchiveFolder,
    fetchArchivedDossiers,
    fetchTrashDossiers,
    archiveDossier,
    restoreDossier,
    restoreTrashDossier,
    deleteDossierPermanently,
    fetchClientDossiers,
    fetchDossier,
    addDossier,
    updateDossier,
    deleteDossier,
    fetchAffairShareLinks,
    createAffairShareLink,
    revokeAffairShareLink,
    setDossierUnreadComments,
  };
});
