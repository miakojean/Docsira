import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '../services/api';

export type DeadlinePriority = 'BASSE' | 'NORMALE' | 'HAUTE' | 'URGENTE';

export interface DashboardRecentDossier {
  id: string;
  reference_affair: string;
  title: string;
  statut: string;
  priority: string;
  progression: number;
  client_name: string;
  documents_count: number;
  last_activiation_date: string;
  creation_date: string;
}

export interface DashboardMonthlyPoint {
  key: string;
  label: string;
  created: number;
  completed: number;
  archived: number;
}

export interface DashboardRecentClient {
  id: string;
  nom_complet: string;
  type_client: string;
  reference_client: string;
  date_creation: string;
}

export interface DashboardStats {
  total_dossiers: number;
  completed_dossiers: number;
  completed_percentage: number;
  archived_dossiers: number;
  archived_percentage: number;
  active_dossiers: number;
  total_clients: number;
  total_collaborators: number;
  documents_in_progress: number;
  total_documents: number;
  new_dossiers_count: number;
  new_clients_count: number;
  monthly_activity: DashboardMonthlyPoint[];
  recent_dossiers: DashboardRecentDossier[];
  recent_clients: DashboardRecentClient[];
}

export interface DashboardDeadline {
  id: string;
  title: string;
  description: string;
  due_date: string;
  due_time: string | null;
  priority: DeadlinePriority;
  is_completed: boolean;
  affair_id: string | null;
  affair_title: string;
  affair_reference: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface DeadlinePayload {
  title: string;
  description?: string;
  due_date: string;
  due_time?: string | null;
  priority?: DeadlinePriority;
  is_completed?: boolean;
  affair_id?: string | null;
}

const DEFAULT_STATS: DashboardStats = {
  total_dossiers: 0,
  completed_dossiers: 0,
  completed_percentage: 0,
  archived_dossiers: 0,
  archived_percentage: 0,
  active_dossiers: 0,
  total_clients: 0,
  total_collaborators: 0,
  documents_in_progress: 0,
  total_documents: 0,
  new_dossiers_count: 0,
  new_clients_count: 0,
  monthly_activity: [],
  recent_dossiers: [],
  recent_clients: [],
};

function sortDeadlines(list: DashboardDeadline[]): DashboardDeadline[] {
  return [...list].sort((a, b) => {
    const dateCmp = a.due_date.localeCompare(b.due_date);
    if (dateCmp !== 0) return dateCmp;
    const timeCmp = (a.due_time || '99:99').localeCompare(b.due_time || '99:99');
    if (timeCmp !== 0) return timeCmp;
    return a.created_at.localeCompare(b.created_at);
  });
}

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats>({ ...DEFAULT_STATS });
  const deadlines = ref<DashboardDeadline[]>([]);
  const isLoadingStats = ref(false);
  const isLoadingDeadlines = ref(false);
  const isSavingDeadline = ref(false);
  const error = ref<string | null>(null);

  async function fetchDashboardStats() {
    isLoadingStats.value = true;
    error.value = null;
    try {
      const response = await api('/affairs/dashboard-stats/', 'GET');
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        error.value = err.error || err.detail || 'Impossible de charger les statistiques.';
        return null;
      }
      const data = (await response.json()) as DashboardStats;
      stats.value = { ...DEFAULT_STATS, ...data };
      return stats.value;
    } catch (err) {
      console.error('fetchDashboardStats error:', err);
      error.value = 'Erreur réseau lors du chargement des statistiques.';
      return null;
    } finally {
      isLoadingStats.value = false;
    }
  }

  async function fetchDeadlines(month?: string) {
    isLoadingDeadlines.value = true;
    try {
      const url = month
        ? `/affairs/deadlines/?month=${encodeURIComponent(month)}`
        : '/affairs/deadlines/';
      const response = await api(url, 'GET');
      if (!response.ok) return null;
      const data = (await response.json()) as DashboardDeadline[];
      deadlines.value = sortDeadlines(Array.isArray(data) ? data : []);
      return deadlines.value;
    } catch (err) {
      console.error('fetchDeadlines error:', err);
      return null;
    } finally {
      isLoadingDeadlines.value = false;
    }
  }

  async function createDeadline(payload: DeadlinePayload) {
    isSavingDeadline.value = true;
    error.value = null;
    try {
      const body = {
        ...payload,
        due_time: payload.due_time ? payload.due_time : null,
        affair_id: payload.affair_id ? payload.affair_id : null,
      };
      const response = await api('/affairs/deadlines/', 'POST', body);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        error.value = data.error || data.detail || "Impossible d'enregistrer la deadline.";
        return null;
      }
      const created = data as DashboardDeadline;
      deadlines.value = sortDeadlines([...deadlines.value, created]);
      return created;
    } catch (err) {
      console.error('createDeadline error:', err);
      error.value = "Erreur réseau lors de l'enregistrement.";
      return null;
    } finally {
      isSavingDeadline.value = false;
    }
  }

  async function updateDeadline(id: string, payload: Partial<DeadlinePayload>) {
    isSavingDeadline.value = true;
    error.value = null;
    try {
      const body: Record<string, unknown> = { ...payload };
      if ('due_time' in body && !body.due_time) body.due_time = null;
      if ('affair_id' in body && !body.affair_id) body.affair_id = null;

      const response = await api(`/affairs/deadlines/${id}/`, 'PATCH', body);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        error.value = data.error || data.detail || 'Impossible de modifier la deadline.';
        return null;
      }
      const updated = data as DashboardDeadline;
      deadlines.value = sortDeadlines(
        deadlines.value.map((d) => (d.id === id ? updated : d)),
      );
      return updated;
    } catch (err) {
      console.error('updateDeadline error:', err);
      error.value = 'Erreur réseau lors de la mise à jour.';
      return null;
    } finally {
      isSavingDeadline.value = false;
    }
  }

  async function toggleDeadlineComplete(deadline: DashboardDeadline) {
    return updateDeadline(deadline.id, { is_completed: !deadline.is_completed });
  }

  async function deleteDeadline(id: string) {
    isSavingDeadline.value = true;
    error.value = null;
    try {
      const response = await api(`/affairs/deadlines/${id}/`, 'DELETE');
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        error.value = data.error || data.detail || 'Impossible de supprimer la deadline.';
        return false;
      }
      deadlines.value = deadlines.value.filter((d) => d.id !== id);
      return true;
    } catch (err) {
      console.error('deleteDeadline error:', err);
      error.value = 'Erreur réseau lors de la suppression.';
      return false;
    } finally {
      isSavingDeadline.value = false;
    }
  }

  function reset() {
    stats.value = { ...DEFAULT_STATS };
    deadlines.value = [];
    error.value = null;
  }

  return {
    stats,
    deadlines,
    isLoadingStats,
    isLoadingDeadlines,
    isSavingDeadline,
    error,
    fetchDashboardStats,
    fetchDeadlines,
    createDeadline,
    updateDeadline,
    toggleDeadlineComplete,
    deleteDeadline,
    reset,
  };
});
