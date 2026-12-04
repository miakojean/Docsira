<template>
  <section class="progress-section">
    <header class="section-head">
      <h4 class="section-title">Progression des dossiers</h4>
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

    <div v-else class="table-card">
      <div class="table-head">
        <span>Dossier</span>
        <span>Client</span>
        <span>Avancement</span>
        <span>Statut</span>
      </div>

      <div class="table-body">
        <button
          v-for="(dossier, idx) in filteredDossiers"
          :key="dossier.id"
          type="button"
          class="table-row"
          :class="{ 'is-featured': idx === activeRowIndex }"
          @mouseenter="activeRowIndex = idx"
          @click="emit('open-dossier', dossier.id)"
        >
          <span class="col-title">
            <span class="row-name">{{ dossier.title }}</span>
            <span class="row-ref">{{ dossier.reference_affair }}</span>
          </span>

          <span class="col-client">{{ dossier.client_name || 'Client' }}</span>

          <span class="col-progress">
            <span class="mini-track">
              <span class="mini-fill" :style="{ width: `${dossier.progression}%` }"></span>
            </span>
            <span class="mini-pct">{{ dossier.progression }}%</span>
          </span>

          <span class="col-status">
            <i class="status-dot" :style="{ backgroundColor: statusColor(dossier.statut) }"></i>
            <span>{{ statusLabel(dossier.statut) }}</span>
          </span>
        </button>
      </div>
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

const activeRowIndex = ref(0);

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
  padding: 0.34rem 0.85rem;
  border-radius: 7px;
  border: none;
  background: var(--primary-color, #005792);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-view-all:hover {
  background: var(--primary-color-dark, #005380);
}

.table-card {
  background: #ffffff;
  border: 1px solid #e8edf4;
  border-radius: 16px;
  padding: 0.55rem 0.6rem;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03);
}

.table-head {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.05fr) 120px 115px;
  gap: 0.75rem;
  padding: 0.55rem 0.85rem 0.6rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
  border-bottom: 1px solid #f1f5f9;
}

.table-body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-top: 0.35rem;
}

.table-row {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.05fr) 120px 115px;
  gap: 0.75rem;
  align-items: center;
  padding: 0.68rem 0.85rem;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: #0f172a;
  font-size: 0.81rem;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

.table-row.is-featured {
  background: linear-gradient(90deg, #005792 0%, #325aaf 100%);
  color: #ffffff;
  box-shadow: 0 10px 22px rgba(0, 87, 146, 0.24);
}

.col-title {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.row-name {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-ref {
  font-size: 0.69rem;
  color: #64748b;
}

.table-row.is-featured .row-ref {
  color: rgba(255, 255, 255, 0.78);
}

.col-client {
  color: #475569;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-row.is-featured .col-client {
  color: rgba(255, 255, 255, 0.92);
}

.col-progress {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.mini-track {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.table-row.is-featured .mini-track {
  background: rgba(255, 255, 255, 0.28);
}

.mini-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--primary-color, #005792);
}

.table-row.is-featured .mini-fill {
  background: #ffffff;
}

.mini-pct {
  font-size: 0.72rem;
  font-weight: 700;
  min-width: 30px;
}

.col-status {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-size: 0.77rem;
  font-weight: 600;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.table-row.is-featured .status-dot {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.45);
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

