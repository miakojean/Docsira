import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "../services/api";

export type SiraCategory =
  | 'FICHE_RENSEIGNEMENT'
  | 'IDENTIFICATION'
  | 'CONSTITUTION'
  | 'PROCEDURES'
  | 'LIVRABLES'
  | 'CLOTURE';

/** Document renvoyé par /affairs/<id>/documents/ (DocumentSerializer). */
export interface DossierDocument {
  id: string;
  affair: string;
  affair_title?: string;
  affair_reference?: string;
  title: string;
  file_name: string;
  extension: string;
  size: number;
  download_url: string;
  uploaded_at: string;
  updated_at?: string | null;
  /** Document dont celui-ci découle (null pour la racine). */
  parent: string | null;
  relation: DocumentRelation;
  version: number;
  version_note?: string;
  uploaded_by_name?: string | null;
  created_by_name?: string | null;
  updated_by_name?: string | null;
  category?: SiraCategory;
  valide?: boolean;
  pos_x: number | null;
  pos_y: number | null;
  is_deleted?: boolean;
  deleted_at?: string | null;
}

export interface DocumentLineage {
  rootId: string;
  latest: DossierDocument;
  versions: DossierDocument[];
}

/**
 * Regroupe les documents d'un dossier par lignée de versions (`UPDATED`).
 * Chaque lignée contient `latest` (version la plus récente) et `versions` triées du plus récent vers v1.
 */
export function buildDocumentVersionLineages(docs: DossierDocument[]): DocumentLineage[] {
  const byId = new Map<string, DossierDocument>();
  for (const doc of docs) {
    byId.set(doc.id, doc);
  }

  const rootCache = new Map<string, string>();
  const resolveRootId = (doc: DossierDocument): string => {
    if (rootCache.has(doc.id)) return rootCache.get(doc.id)!;
    const visited = new Set<string>([doc.id]);
    let curr: DossierDocument = doc;
    while (curr.relation === 'UPDATED' && curr.parent && byId.has(curr.parent) && !visited.has(curr.parent)) {
      curr = byId.get(curr.parent)!;
      visited.add(curr.id);
    }
    const rootId = curr.id;
    for (const id of visited) {
      rootCache.set(id, rootId);
    }
    return rootId;
  };

  const groups = new Map<string, DossierDocument[]>();
  for (const doc of docs) {
    const rootId = resolveRootId(doc);
    const list = groups.get(rootId) ?? [];
    list.push(doc);
    groups.set(rootId, list);
  }

  const lineages: DocumentLineage[] = [];
  for (const [rootId, items] of groups.entries()) {
    const sorted = [...items].sort((a, b) => {
      const verDiff = (b.version || 1) - (a.version || 1);
      if (verDiff !== 0) return verDiff;
      return new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime();
    });
    const latest = sorted[0];
    if (!latest) continue;
    lineages.push({
      rootId,
      latest,
      versions: sorted,
    });
  }

  lineages.sort(
    (a, b) => new Date(b.latest.uploaded_at).getTime() - new Date(a.latest.uploaded_at).getTime()
  );
  return lineages;
}

export type DocumentRelation = "INITIAL" | "ADDED" | "UPDATED";

export interface DocumentShareLink {
  id: string;
  document: string;
  token: string;
  share_url: string;
  created_at: string;
  expires_at: string | null;
  is_active: boolean;
  is_expired: boolean;
  download_count: number;
}

/** Extrait un message d'erreur lisible depuis une réponse DRF. */
function extractBackendError(data: any, fallback: string): string {
  if (!data) return fallback;
  if (typeof data.error === "string" && data.error) return data.error;
  if (Array.isArray(data.file) && data.file[0]) return String(data.file[0]);
  if (data.files && typeof data.files === "object") {
    if (Array.isArray(data.files.file) && data.files.file[0]) return String(data.files.file[0]);
    const first = Object.values(data.files)[0];
    if (Array.isArray(first) && first[0]) return String(first[0]);
  }
  if (typeof data.detail === "string" && data.detail) return data.detail;
  return fallback;
}

/** Récupère toutes les pages d'un endpoint DRF paginé de documents. */
async function fetchAllDocumentPages(url: string): Promise<DossierDocument[] | null> {
  const items: DossierDocument[] = [];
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

export const useDocumentStore = defineStore("documents", () => {
  const documents = ref<DossierDocument[]>([]);
  const allDocuments = ref<DossierDocument[]>([]);
  const trashDocuments = ref<DossierDocument[]>([]);
  const isLoading = ref(false);
  const isUploading = ref(false);
  const errorMessage = ref("");

  const WORKSPACE_DOCS_CACHE_KEY = "docsira_pwa:workspace_documents_cache";

  function saveWorkspaceDocsCache(items: DossierDocument[]) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(WORKSPACE_DOCS_CACHE_KEY, JSON.stringify(items.slice(0, 150)));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadWorkspaceDocsCache(): DossierDocument[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(WORKSPACE_DOCS_CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as DossierDocument[]) : [];
    } catch {
      return [];
    }
  }

  async function fetchAllDocuments() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllDocumentPages("/affairs/documents/");
      if (!items) {
        const cached = loadWorkspaceDocsCache();
        if (cached.length > 0 && allDocuments.value.length === 0) {
          allDocuments.value = cached;
        }
        errorMessage.value = "Impossible de charger les documents";
        return false;
      }
      allDocuments.value = items;
      saveWorkspaceDocsCache(items);
      return true;
    } catch (error) {
      console.error(error);
      const cached = loadWorkspaceDocsCache();
      if (cached.length > 0 && allDocuments.value.length === 0) {
        allDocuments.value = cached;
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  function saveAffairDocsCache(affairId: string, items: DossierDocument[]) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(`docsira_pwa:affair_docs_cache:${affairId}`, JSON.stringify(items.slice(0, 150)));
    } catch {
      // ignore storage quota errors
    }
  }

  function loadAffairDocsFallback(affairId: string): DossierDocument[] {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(`docsira_pwa:affair_docs_cache:${affairId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed as DossierDocument[];
          }
        }
      } catch {
        // ignore storage errors
      }
    }
    const source = allDocuments.value.length > 0 ? allDocuments.value : loadWorkspaceDocsCache();
    return source.filter((doc) => String(doc.affair) === String(affairId));
  }

  async function fetchDocuments(affairId: string) {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllDocumentPages(`/affairs/${affairId}/documents/`);
      if (!items) {
        const fallback = loadAffairDocsFallback(affairId);
        if (fallback.length > 0) {
          documents.value = fallback;
        } else if (documents.value.length > 0 && String(documents.value[0]?.affair) !== String(affairId)) {
          documents.value = [];
        }
        errorMessage.value = "Impossible de charger les documents";
        return false;
      }
      documents.value = items;
      saveAffairDocsCache(affairId, items);
      return true;
    } catch (error) {
      console.error(error);
      const fallback = loadAffairDocsFallback(affairId);
      if (fallback.length > 0) {
        documents.value = fallback;
      } else if (documents.value.length > 0 && String(documents.value[0]?.affair) !== String(affairId)) {
        documents.value = [];
      }
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /** Envoie des fichiers choisis sur le disque dur de l'utilisateur. */
  async function uploadDocuments(affairId: string, files: File[], category?: SiraCategory) {
    if (files.length === 0) return false;
    isUploading.value = true;
    errorMessage.value = "";
    try {
      const form = new FormData();
      for (const file of files) form.append("files", file, file.name);
      if (category) form.append("category", category);

      const response = await api(`/affairs/${affairId}/documents/`, "POST", form);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = extractBackendError(data, "Import des documents impossible");
        return false;
      }
      const created = Array.isArray(data) ? data : [data];
      documents.value = [...created, ...documents.value];
      allDocuments.value = [...created, ...allDocuments.value];
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isUploading.value = false;
    }
  }

  /** Dépose une nouvelle version d'un document : elle est reliée à la dernière version active. */
  async function uploadNewVersion(
    id: string,
    file: File,
    options?: {
      versionNote?: string;
      title?: string;
      category?: SiraCategory;
      posX?: number;
      posY?: number;
    }
  ) {
    isUploading.value = true;
    errorMessage.value = "";
    try {
      const form = new FormData();
      form.append("file", file, file.name);
      if (options?.versionNote?.trim()) form.append("version_note", options.versionNote.trim());
      if (options?.title?.trim()) form.append("title", options.title.trim());
      if (options?.category) form.append("category", options.category);
      if (options?.posX != null && !isNaN(options.posX)) form.append("pos_x", String(Math.round(options.posX)));
      if (options?.posY != null && !isNaN(options.posY)) form.append("pos_y", String(Math.round(options.posY)));

      const response = await api(`/affairs/documents/${id}/versions/`, "POST", form);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = extractBackendError(data, "Mise à jour du document impossible");
        return null;
      }
      const newDoc = data as DossierDocument;
      if (!documents.value.some((d) => d.id === newDoc.id)) {
        documents.value = [newDoc, ...documents.value];
      }
      if (!allDocuments.value.some((d) => d.id === newDoc.id)) {
        allDocuments.value = [newDoc, ...allDocuments.value];
      }
      return newDoc;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return null;
    } finally {
      isUploading.value = false;
    }
  }

  /** Récupère la lignée complète des versions d'un document (de la plus récente à v1). */
  async function fetchDocumentVersions(docId: string): Promise<DossierDocument[]> {
    errorMessage.value = "";
    try {
      const items = await fetchAllDocumentPages(`/affairs/documents/${docId}/versions/?page_size=50`);
      return items ?? [];
    } catch (error) {
      console.error(error);
      errorMessage.value = "Impossible de récupérer l'historique des versions";
      return [];
    }
  }

  /** Restaure une ancienne version (crée une nouvelle version non destructive). */
  async function restoreDocumentVersion(docId: string, versionNote?: string): Promise<DossierDocument | null> {
    isUploading.value = true;
    errorMessage.value = "";
    try {
      const payload = versionNote?.trim() ? { version_note: versionNote.trim() } : {};
      const response = await api(`/affairs/documents/${docId}/versions/restore/`, "POST", payload);
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        errorMessage.value = extractBackendError(data, "Restauration de la version impossible");
        return null;
      }
      const restoredDoc = data as DossierDocument;
      if (!documents.value.some((d) => d.id === restoredDoc.id)) {
        documents.value = [restoredDoc, ...documents.value];
      }
      if (!allDocuments.value.some((d) => d.id === restoredDoc.id)) {
        allDocuments.value = [restoredDoc, ...allDocuments.value];
      }
      return restoredDoc;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return null;
    } finally {
      isUploading.value = false;
    }
  }

  /** Valide ou retire la validation d'un document. */
  async function toggleDocumentValidation(id: string, valide: boolean): Promise<boolean> {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/`, "PATCH", { valide });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        errorMessage.value = extractBackendError(data, "Mise à jour de la validation impossible");
        return false;
      }
      documents.value = documents.value.map((d) => (d.id === id ? data : d));
      allDocuments.value = allDocuments.value.map((d) => (d.id === id ? data : d));
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  /** Mémorise la position d'un document sur l'espace de travail. */
  async function moveDocument(id: string, x: number, y: number) {
    const local = documents.value.find((d) => d.id === id);
    if (local) {
      local.pos_x = x;
      local.pos_y = y;
    }
    try {
      await api(`/affairs/documents/${id}/`, "PATCH", { pos_x: x, pos_y: y });
    } catch (error) {
      console.error(error);
    }
  }

  async function renameDocument(id: string, title: string) {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/`, "PATCH", { title });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = data?.title?.[0] ?? "Renommage impossible";
        return false;
      }
      documents.value = documents.value.map((d) => (d.id === id ? data : d));
      allDocuments.value = allDocuments.value.map((d) => (d.id === id ? data : d));
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  async function deleteDocument(id: string) {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/`, "DELETE");
      if (!response.ok) {
        errorMessage.value = "Suppression du document impossible";
        return false;
      }
      // Le serveur recolle la chaîne : les suivants se rattachent au précédent
      const removed = documents.value.find((d) => d.id === id);
      documents.value = documents.value
        .filter((d) => d.id !== id)
        .map((d) => (d.parent === id ? { ...d, parent: removed?.parent ?? null } : d));
      allDocuments.value = allDocuments.value.filter((d) => d.id !== id);
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  /** Télécharge le contenu binaire (endpoint authentifié). */
  async function fetchFileBlob(id: string): Promise<Blob | null> {
    try {
      const response = await api(`/affairs/documents/${id}/download/`, "GET");
      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        errorMessage.value = extractBackendError(
          errData,
          `Impossible de récupérer le fichier (code ${response.status})`,
        );
        return null;
      }
      const buffer = await response.arrayBuffer();
      const contentType = response.headers.get("content-type") || "application/octet-stream";
      return new Blob([buffer], { type: contentType });
    } catch (error) {
      console.error("Erreur lors du téléchargement du fichier :", error);
      errorMessage.value = "Erreur réseau lors du chargement du document";
      return null;
    }
  }

  /** Met à jour la catégorie SIRA d'un document */
  async function updateDocumentCategory(id: string, category: SiraCategory) {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/`, "PATCH", { category });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        errorMessage.value = extractBackendError(data, "Mise à jour de la catégorie impossible");
        return false;
      }
      documents.value = documents.value.map((d) => (d.id === id ? data : d));
      allDocuments.value = allDocuments.value.map((d) => (d.id === id ? data : d));
      return true;
    } catch (err) {
      console.error(err);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  /** Déplace un document vers une autre affaire (dossier) du cabinet. */
  async function moveDocumentToAffair(id: string, targetAffairId: string) {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/`, "PATCH", { affair: targetAffairId });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = extractBackendError(data, "Déplacement du document impossible");
        return false;
      }
      documents.value = documents.value.filter((d) => d.id !== id);
      allDocuments.value = allDocuments.value.map((d) => (d.id === id ? data : d));
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  /** Récupère les liens de partage actifs d'un document. */
  async function fetchShareLinks(docId: string): Promise<DocumentShareLink[]> {
    try {
      const response = await api(`/affairs/documents/${docId}/share-links/`, "GET");
      if (!response.ok) return [];
      const data = await response.json().catch(() => []);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  /** Crée un lien de partage public (expirable ou permanent) pour un document. */
  async function createShareLink(
    docId: string,
    expiresInDays: number | null = 7,
  ): Promise<DocumentShareLink | null> {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${docId}/share-links/`, "POST", {
        expires_in_days: expiresInDays,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        errorMessage.value = extractBackendError(data, "Impossible de créer le lien de partage");
        return null;
      }
      return data as DocumentShareLink;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return null;
    }
  }

  /** Récupère tous les documents présents dans la corbeille du cabinet. */
  async function fetchTrashDocuments() {
    isLoading.value = true;
    errorMessage.value = "";
    try {
      const items = await fetchAllDocumentPages("/affairs/documents/?trash=true");
      if (!items) {
        errorMessage.value = "Impossible de charger la corbeille des documents";
        return false;
      }
      trashDocuments.value = items;
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /** Restaure un document depuis la corbeille. */
  async function restoreTrashDocument(id: string) {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/restore/`, "POST");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = extractBackendError(data, "Restauration du document impossible");
        return false;
      }
      const restored: DossierDocument | undefined = data?.document ?? trashDocuments.value.find((d) => d.id === id);
      trashDocuments.value = trashDocuments.value.filter((d) => d.id !== id);
      if (restored) {
        allDocuments.value = [restored, ...allDocuments.value.filter((d) => d.id !== id)];
      }
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  /** Supprime définitivement un document depuis la corbeille. */
  async function deleteDocumentPermanently(id: string) {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${id}/permanent-delete/`, "DELETE");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        errorMessage.value = data?.message || extractBackendError(data, "Suppression définitive du document impossible");
        return false;
      }
      trashDocuments.value = trashDocuments.value.filter((d) => d.id !== id);
      return true;
    } catch (error) {
      console.error(error);
      errorMessage.value = "Erreur serveur, veuillez réessayer plus tard";
      return false;
    }
  }

  /** Révoque un lien de partage existant. */
  async function revokeShareLink(docId: string, linkId: string): Promise<boolean> {
    errorMessage.value = "";
    try {
      const response = await api(`/affairs/documents/${docId}/share-links/${linkId}/`, "DELETE");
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

  return {
    documents,
    allDocuments,
    trashDocuments,
    isLoading,
    isUploading,
    errorMessage,
    fetchDocuments,
    fetchAllDocuments,
    fetchTrashDocuments,
    uploadDocuments,
    uploadNewVersion,
    fetchDocumentVersions,
    restoreDocumentVersion,
    toggleDocumentValidation,
    moveDocument,
    moveDocumentToAffair,
    renameDocument,
    deleteDocument,
    restoreTrashDocument,
    deleteDocumentPermanently,
    updateDocumentCategory,
    fetchFileBlob,
    fetchShareLinks,
    createShareLink,
    revokeShareLink,
  };
});
