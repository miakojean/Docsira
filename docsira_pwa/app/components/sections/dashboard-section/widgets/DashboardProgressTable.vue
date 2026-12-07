<template>
  <section class="progress-section">
    <header class="section-head">
      <h4 class="section-title">Dossiers du Workspace</h4>
      <button type="button" class="btn-view-all" @click="emit('view-all')">
        Tout voir
      </button>
    </header>

    <div v-if="isLoading && dossiers.length === 0" class="state-card">
      <span class="state-muted">Chargement des dossiers en cours...</span>
    </div>

    <div v-else-if="!isOnline && filteredDossiers.length === 0" class="state-card offline-card">
      <img :src="offlineSvg" alt="Hors ligne" class="offline-img" />
      <div>
        <p class="state-main">Vous n'êtes pas connecté à internet</p>
        <p class="state-muted">Vérifiez votre connexion internet et réessayez.</p>
      </div>
    </div>

    <div v-else-if="filteredDossiers.length === 0" class="state-card">
      <p class="state-main">
        {{ searchQuery ? `Aucun dossier trouvé pour « ${searchQuery} »` : 'Aucun dossier actif pour le moment.' }}
      </p>
    </div>

    <div v-else class="cards-stack">
      <button
        v-for="dossier in displayedDossiers"
        :key="dossier.id"
        type="button"
        class="recent-dossier-card"
        @click="emit('open-dossier', dossier.id)"
      >
        <div class="card-top">
          <div class="card-title-row">
            <i class="status-dot" :style="{ backgroundColor: statusColor(dossier.statut) }"></i>
            <span class="row-name">{{ dossier.title }}</span>
          </div>
          <span class="status-chip" :style="{ color: statusColor(dossier.statut) }">
            {{ statusLabel(dossier.statut) }}
          </span>
        </div>

        <div class="card-meta">
          <span>{{ dossier.client_name || 'Client' }}</span>
          <span>·</span>
          <span class="row-ref">{{ dossier.reference_affair }}</span>
        </div>

        <div class="col-progress">
          <span class="mini-track">
            <span class="mini-fill" :style="{ width: `${dossier.progression}%` }"></span>
          </span>
          <span class="mini-pct">{{ dossier.progression }}% SIRA</span>
        </div>
      </button>

      <button
        v-if="!searchQuery.trim() && filteredDossiers.length > DEFAULT_VISIBLE"
        type="button"
        class="btn-toggle-more"
        @click="showAll = !showAll"
      >
        {{ showAll ? 'Réduire la liste' : `Afficher tout (${filteredDossiers.length})` }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { DashboardRecentDossier } from '../../../../stores/dashboardStore';
import offlineSvg from '../../../../assets/assets/svg/undraw_no-signal_nqfa.svg';

const props = withDefaults(
  defineProps<{
    dossiers: DashboardRecentDossier[];
    searchQuery?: string;
    isLoading?: boolean;
    isOnline?: boolean;
  }>(),
  {
    searchQuery: '',
    isLoading: false,
    isOnline: true,
  },
);

const emit = defineEmits<{
  (e: 'open-dossier', id: string): void;
  (e: 'view-all'): void;
}>();

const DEFAULT_VISIBLE = 6;
const showAll = ref(false);

const filteredDossiers = computed(() => {
  const q = props.searchQuery.trim().toLowerCase();
  if (!q) return props.dossiers;
  return props.dossiers.filter(
    (d) =>
      d.title.toLowerCase().includes(q) ||
      d.reference_affair.toLowerCase().includes(q) ||
      d.client_name.toLowerCase().includes(q),
  );
});

const displayedDossiers = computed(() => {
  if (props.searchQuery.trim() || showAll.value) return filteredDossiers.value;
  return filteredDossiers.value.slice(0, DEFAULT_VISIBLE);
});

function statusLabel(statut: string): string {
  const map: Record<string, string> = {
    NOUVEAU: 'Nouveau',
    EN_COURS: 'En cours',
    EN_ATTENTE: 'En attente',
    BLOQUE: 'Bloqué',
    TERMINE: 'Terminé',
    CLOTURE: 'Clôturé',
    ANNULE: 'Annulé',
  };
  return map[statut] || statut;
}

function statusColor(statut: string): string {
  const map: Record<string, string> = {
    NOUVEAU: '#6d28d9',
    EN_COURS: '#005792',
    EN_ATTENTE: '#f59e0b',
    BLOQUE: '#ef4444',
    TERMINE: '#10b981',
    CLOTURE: '#10b981',
    ANNULE: '#94a3b8',
  };
  return map[statut] || '#005792';
}
</script>

<style scoped>
.progress-section {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.section-title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 700;
  color: #0f172a;
  text-align: left;
}

.btn-view-all {
  min-height: 38px;
  padding: 0.4rem 0.9rem;
  border-radius: 10px;
  border: none;
  background: var(--primary-color, #005792);
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-view-all:hover {
  background: var(--primary-color-dark, #005380);
}

.btn-toggle-more {
  width: 100%;
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid #dbe3ee;
  background: #ffffff;
  color: var(--brand-primary, #005792);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.cards-stack {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.recent-dossier-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.9rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  text-align: left;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.recent-dossier-card:active {
  transform: scale(0.98);
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  flex: 1;
}

.row-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.status-chip {
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
}

.card-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.77rem;
  color: #64748b;
}

.row-ref {
  font-weight: 600;
  color: #475569;
}

.col-progress {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.mini-track {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.mini-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--primary-color, #005792);
}

.mini-pct {
  font-size: 0.73rem;
  font-weight: 700;
  color: var(--brand-primary, #005792);
  white-space: nowrap;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.state-card {
  background: #ffffff;
  border: 1px dashed #dbe3ee;
  border-radius: 16px;
  padding: 1.3rem;
  text-align: center;
}

.offline-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  text-align: left;
}

.offline-img {
  width: 60px;
  height: 60px;
  object-fit: contain;
}

.state-main {
  margin: 0 0 0.2rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
}

.state-muted {
  margin: 0;
  font-size: 0.77rem;
  color: #64748b;
}

@media (max-width: 720px) {
  .table-head {
    display: none;
  }

  .table-row {
    grid-template-columns: 1fr auto;
    gap: 0.45rem 0.75rem;
  }

  .col-client {
    grid-column: 1 / 2;
    font-size: 0.74rem;
  }

  .col-progress {
    grid-column: 2 / 3;
    width: 100px;
  }

  .col-status {
    grid-column: 1 / -1;
  }
}
</style>

