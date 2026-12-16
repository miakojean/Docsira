<template>
  <section class="charts-grid">
    <!-- Carousel horizontal swipeable sur mobile -->
    <div ref="trackRef" class="charts-carousel" @scroll.passive="onCarouselScroll">
      <!-- Graphique 1 : Donut Dossiers terminés / En cours / Archivés -->
      <article class="chart-card">
      <header class="card-head">
        <div>
          <h4 class="card-title">Dossiers terminés & archivés</h4>
          <span class="card-sub">
            Répartition sur {{ totalDossiers }} dossier{{ totalDossiers > 1 ? 's' : '' }}
          </span>
        </div>
      </header>

      <div class="donut-body">
        <div class="donut-wrap">
          <svg viewBox="0 0 130 130" class="donut-svg" aria-label="Répartition des dossiers">
            <circle class="donut-track" cx="65" cy="65" :r="RADIUS" />
            <circle
              v-for="seg in donutSegments"
              :key="seg.key"
              class="donut-seg"
              cx="65"
              cy="65"
              :r="RADIUS"
              :stroke="seg.color"
              :stroke-dasharray="`${seg.length} ${CIRCUMFERENCE}`"
              :stroke-dashoffset="-seg.offset"
            />
          </svg>
          <div class="donut-center">
            <span class="donut-pct">{{ completedPercentage }}%</span>
            <span class="donut-label">Terminés</span>
          </div>
        </div>

        <ul class="donut-legend">
          <li v-for="seg in donutSegments" :key="seg.key" class="legend-row">
            <span class="legend-left">
              <i class="legend-dot" :style="{ backgroundColor: seg.color }"></i>
              <span>{{ seg.label }}</span>
            </span>
            <span class="legend-val">{{ seg.count }} ({{ seg.pct }}%)</span>
          </li>
        </ul>
      </div>
    </article>

    <!-- Graphique 2 : Évolution mensuelle (Créés, Terminés, Archivés) -->
    <article class="chart-card">
      <header class="card-head">
        <div>
          <h4 class="card-title">Évolution sur 6 mois</h4>
          <span class="card-sub">Créés, terminés et archivés par mois</span>
        </div>

        <div class="bars-legend">
          <span class="bar-leg-item"><i class="legend-dot" style="background: #005792"></i>Créés</span>
          <span class="bar-leg-item"><i class="legend-dot" style="background: #10b981"></i>Terminés</span>
          <span class="bar-leg-item"><i class="legend-dot" style="background: #7c3aed"></i>Archivés</span>
        </div>
      </header>

      <div class="bars-chart">
        <div class="bars-plot">
          <div class="grid-lines" aria-hidden="true">
            <span class="grid-line"></span>
            <span class="grid-line"></span>
            <span class="grid-line"></span>
          </div>

          <div
            v-for="point in monthlySeries"
            :key="point.key"
            class="month-col"
            :title="`${point.label} : ${point.created} créé(s), ${point.completed} terminé(s), ${point.archived} archivé(s)`"
          >
            <div class="bars-pair">
              <span
                class="bar-col bar-created"
                :style="{ height: `${barHeight(point.created)}%` }"
              ></span>
              <span
                class="bar-col bar-completed"
                :style="{ height: `${barHeight(point.completed)}%` }"
              ></span>
              <span
                class="bar-col bar-archived"
                :style="{ height: `${barHeight(point.archived)}%` }"
              ></span>
            </div>
            <span class="month-label">{{ point.label }}</span>
          </div>
        </div>
      </div>
      </article>
    </div>

    <div class="carousel-dots" role="tablist" aria-label="Graphiques analytiques">
      <button
        type="button"
        class="dot-btn"
        :class="{ active: activeSlide === 0 }"
        aria-label="Afficher la répartition des dossiers"
        @click="scrollToSlide(0)"
      ></button>
      <button
        type="button"
        class="dot-btn"
        :class="{ active: activeSlide === 1 }"
        aria-label="Afficher l'évolution sur 6 mois"
        @click="scrollToSlide(1)"
      ></button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { DashboardMonthlyPoint } from '../../../../stores/dashboardStore';

const trackRef = ref<HTMLElement | null>(null);
const activeSlide = ref(0);

function onCarouselScroll() {
  const el = trackRef.value;
  if (!el || el.clientWidth <= 0) return;
  activeSlide.value = el.scrollLeft >= el.clientWidth * 0.45 ? 1 : 0;
}

function scrollToSlide(index: number) {
  const el = trackRef.value;
  if (!el) return;
  activeSlide.value = index;
  el.scrollTo({
    left: index * el.clientWidth,
    behavior: 'smooth',
  });
}

const props = withDefaults(
  defineProps<{
    totalDossiers?: number;
    completedDossiers?: number;
    completedPercentage?: number;
    archivedDossiers?: number;
    activeDossiers?: number;
    monthlyActivity?: DashboardMonthlyPoint[];
  }>(),
  {
    totalDossiers: 0,
    completedDossiers: 0,
    completedPercentage: 0,
    archivedDossiers: 0,
    activeDossiers: 0,
    monthlyActivity: () => [],
  },
);

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const donutSegments = computed(() => {
  const total = Math.max(
    0,
    props.completedDossiers + props.activeDossiers + props.archivedDossiers,
  );
  const items = [
    { key: 'completed', label: 'Terminés', count: props.completedDossiers, color: '#10b981' },
    { key: 'active', label: 'En cours', count: props.activeDossiers, color: '#005792' },
    { key: 'archived', label: 'Archivés', count: props.archivedDossiers, color: '#7c3aed' },
  ];

  let accOffset = 0;
  return items.map((item) => {
    const ratio = total > 0 ? item.count / total : 0;
    const length = ratio * CIRCUMFERENCE;
    const offset = accOffset;
    accOffset += length;
    return {
      ...item,
      pct: total > 0 ? Math.round(ratio * 100) : 0,
      length,
      offset,
    };
  });
});

const monthlySeries = computed(() => {
  if (props.monthlyActivity && props.monthlyActivity.length > 0) {
    return props.monthlyActivity;
  }
  return [
    { key: 'm1', label: 'Juil', created: 0, completed: 0, archived: 0 },
    { key: 'm2', label: 'Août', created: 0, completed: 0, archived: 0 },
    { key: 'm3', label: 'Sept', created: 0, completed: 0, archived: 0 },
    { key: 'm4', label: 'Oct', created: 0, completed: 0, archived: 0 },
    { key: 'm5', label: 'Nov', created: 0, completed: 0, archived: 0 },
    { key: 'm6', label: 'Déc', created: 0, completed: 0, archived: 0 },
  ];
});

const maxBarValue = computed(() => {
  let maxVal = 1;
  for (const p of monthlySeries.value) {
    maxVal = Math.max(maxVal, p.created, p.completed, p.archived);
  }
  return maxVal;
});

function barHeight(val: number): number {
  if (val <= 0) return 6;
  return Math.max(14, Math.round((val / maxBarValue.value) * 100));
}
</script>

<style scoped>
.charts-grid {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.charts-carousel {
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.charts-carousel::-webkit-scrollbar {
  display: none;
}

.chart-card {
  flex: 0 0 100%;
  min-width: 0;
  scroll-snap-align: start;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.carousel-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.dot-btn {
  width: 8px;
  height: 8px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: #cbd5e1;
  cursor: pointer;
  transition: width 0.2s ease, background-color 0.2s ease;
}

.dot-btn.active {
  width: 22px;
  background: var(--brand-primary, #005792);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.card-title {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  text-align: left;
}

.card-sub {
  font-size: 0.73rem;
  color: #64748b;
}

.donut-body {
  display: flex;
  align-items: center;
  gap: 1.15rem;
}

.donut-wrap {
  position: relative;
  width: 118px;
  height: 118px;
  flex-shrink: 0;
}

.donut-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.donut-track {
  fill: none;
  stroke: #eef2f7;
  stroke-width: 12;
}

.donut-seg {
  fill: none;
  stroke-width: 12;
  transition: stroke-dasharray 0.5s ease, stroke-dashoffset 0.5s ease;
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.donut-pct {
  font-size: 1.3rem;
  font-weight: 800;
  line-height: 1.1;
  color: #0f172a;
}

.donut-label {
  font-size: 0.68rem;
  font-weight: 600;
  color: #64748b;
}

.donut-legend {
  list-style: none;
  margin: 0;
  padding: 0;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.legend-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  font-size: 0.77rem;
}

.legend-left {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: #475569;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.legend-val {
  font-weight: 700;
  color: #0f172a;
}

.bars-legend {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.bar-leg-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: #475569;
}

.bars-chart {
  flex: 1;
  display: flex;
  align-items: flex-end;
  min-height: 128px;
}

.bars-plot {
  position: relative;
  width: 100%;
  height: 126px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.5rem;
  align-items: end;
  padding-top: 0.4rem;
}

.grid-lines {
  position: absolute;
  inset: 0.4rem 0 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.grid-line {
  height: 1px;
  background: #f1f5f9;
}

.month-col {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 0.35rem;
}

.bars-pair {
  flex: 1;
  width: 100%;
  max-width: 34px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
}

.bar-col {
  flex: 1;
  min-width: 6px;
  max-width: 9px;
  border-radius: 999px 999px 3px 3px;
  transition: height 0.4s ease, opacity 0.15s ease;
}

.month-col:hover .bar-col {
  opacity: 0.85;
}

.bar-created {
  background: #005792;
}

.bar-completed {
  background: #10b981;
}

.bar-archived {
  background: #7c3aed;
}

.month-label {
  font-size: 0.69rem;
  font-weight: 600;
  color: #64748b;
}

@media (max-width: 900px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }

  .chart-card {
    padding: 0.9rem;
  }

  .donut-body {
    flex-direction: column;
    align-items: stretch;
  }

  .donut-wrap {
    margin: 0 auto;
  }
}
</style>

