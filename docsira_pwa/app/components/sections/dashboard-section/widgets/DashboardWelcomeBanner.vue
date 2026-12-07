<template>
  <section class="mobile-welcome">
    <div class="greeting-card">
      <div class="greeting-copy">
        <span class="greeting-date">{{ formattedToday }}</span>
        <h2 class="greeting-title">Bonjour {{ firstName }}</h2>
      </div>
      <span class="summary-chip">
        {{ workspaceDocumentsCount }} doc{{ workspaceDocumentsCount > 1 ? 's' : '' }} · {{ totalDossiers }} dossier{{ totalDossiers > 1 ? 's' : '' }}
      </span>
    </div>

    <div class="kpi-strip" data-tour="dashboard-cards">
      <button
        type="button"
        class="kpi-tile is-docs"
        @click="emit('focus-documents')"
      >
        <span class="kpi-val">{{ workspaceDocumentsCount }}</span>
        <span class="kpi-label">Documents actifs</span>
      </button>

      <button
        type="button"
        class="kpi-tile is-progress"
        @click="emit('navigate', '/dashboard/affairs?statut=EN_COURS')"
      >
        <span class="kpi-val">{{ activeDossiers }}</span>
        <span class="kpi-label">Dossiers en cours</span>
      </button>

      <button
        type="button"
        class="kpi-tile is-done"
        @click="emit('navigate', '/dashboard/affairs?statut=TERMINE')"
      >
        <span class="kpi-val">{{ completedDossiers }}</span>
        <span class="kpi-label">Terminés</span>
      </button>

      <button
        type="button"
        class="kpi-tile is-deadlines"
        @click="emit('focus-deadlines')"
      >
        <span class="kpi-val">{{ todayDeadlinesCount }}</span>
        <span class="kpi-label">Échéances du jour</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    userName?: string;
    totalDossiers?: number;
    activeDossiers?: number;
    completedDossiers?: number;
    workspaceDocumentsCount?: number;
    todayDeadlinesCount?: number;
  }>(),
  {
    userName: '',
    totalDossiers: 0,
    activeDossiers: 0,
    completedDossiers: 0,
    workspaceDocumentsCount: 0,
    todayDeadlinesCount: 0,
  }
);

const emit = defineEmits<{
  (e: 'navigate', path: string): void;
  (e: 'focus-deadlines'): void;
  (e: 'focus-documents'): void;
}>();

const firstName = computed(() => {
  const cleaned = props.userName?.trim() || '';
  if (!cleaned) return 'Collaborateur';
  return cleaned.split(/\s+/)[0] || cleaned;
});

const formattedToday = computed(() => {
  const txt = new Date().toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
});
</script>

<style scoped>
.mobile-welcome {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.greeting-card {
  background: linear-gradient(125deg, #002945 0%, #005792 100%);
  color: #ffffff;
  border-radius: 16px;
  padding: 1rem 1.1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  box-shadow: 0 8px 22px rgba(0, 87, 146, 0.2);
}

.greeting-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.greeting-date {
  font-size: 0.74rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.78);
}

.greeting-title {
  margin: 0;
  font-size: 1.22rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.summary-chip {
  flex-shrink: 0;
  padding: 0.32rem 0.65rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
}

.kpi-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}

.kpi-tile {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.78rem 0.85rem;
  min-height: 76px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.25rem;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  transition: transform 0.15s ease;
}

.kpi-tile:active {
  transform: scale(0.98);
}

.kpi-val {
  font-size: 1.32rem;
  font-weight: 800;
  color: var(--brand-dark, #002945);
  line-height: 1;
}

.kpi-label {
  font-size: 0.74rem;
  font-weight: 600;
  color: #64748b;
  line-height: 1.15;
}
</style>
