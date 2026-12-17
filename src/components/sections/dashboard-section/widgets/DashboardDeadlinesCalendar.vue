<template>
  <aside class="right-panel">
    <!-- En-tête : Bouton Aujourd'hui + Profil utilisateur -->
    <div class="panel-topbar">
      <button
        type="button"
        class="today-reset-btn"
        title="Revenir à la date du jour"
        @click="goToday"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="icon-svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
        </svg>
        <span>Aujourd'hui</span>
      </button>

      <div class="user-profile-block">
        <div class="user-copy">
          <span class="user-name">{{ userName || 'Cabinet' }}</span>
          <button type="button" class="view-profile-btn" @click="emit('navigate', '/dashboard/settings')">
            Voir le profil
          </button>
        </div>
        <div class="user-avatar">{{ userInitials }}</div>
      </div>
    </div>

    <!-- Calendrier mensuel totalement déplié + sélecteur défilant Mois / Année -->
    <div class="cal-section">
      <div class="cal-head">
        <div class="cal-title-row">
          <span class="cal-title">Calendrier</span>
          <div class="cal-arrows">
            <button type="button" class="arrow-mini" aria-label="Mois précédent" @click="shiftMonth(-1)">‹</button>
            <button type="button" class="arrow-mini" aria-label="Mois suivant" @click="shiftMonth(1)">›</button>
          </div>
        </div>

        <div class="picker-anchor" @click.stop>
          <button
            type="button"
            class="month-pill-btn"
            :aria-expanded="isPickerOpen"
            title="Choisir un mois et une année"
            @click="isPickerOpen = !isPickerOpen"
          >
            <span>{{ shortMonthLabel }}</span>
            <span class="pill-caret">▾</span>
          </button>

          <div v-if="isPickerOpen" class="month-year-picker">
            <div class="picker-col">
              <span class="picker-col-label">Mois</span>
              <div class="picker-scroll">
                <button
                  v-for="(mName, mIdx) in MONTH_NAMES"
                  :key="mName"
                  type="button"
                  class="picker-option"
                  :class="{ active: mIdx === viewMonth }"
                  @click="selectMonth(mIdx)"
                >
                  {{ mName }}
                </button>
              </div>
            </div>

            <div class="picker-col">
              <span class="picker-col-label">Année</span>
              <div class="picker-scroll">
                <button
                  v-for="yr in selectableYears"
                  :key="yr"
                  type="button"
                  class="picker-option"
                  :class="{ active: yr === viewYear }"
                  @click="selectYear(yr)"
                >
                  {{ yr }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Grille mensuelle complète dépliée en permanence -->
      <div class="month-grid-wrap">
        <div class="month-weekdays">
          <span v-for="d in WEEKDAY_SHORT" :key="d">{{ d }}</span>
        </div>
        <div class="month-grid">
          <span v-for="b in leadingBlanks" :key="`b-${b}`" class="m-blank"></span>
          <button
            v-for="cell in monthCells"
            :key="cell.iso"
            type="button"
            class="m-day"
            :class="{
              selected: cell.iso === selectedDate,
              today: cell.iso === todayIso && cell.iso !== selectedDate,
            }"
            @click="selectDay(cell.iso)"
          >
            <span>{{ cell.day }}</span>
            <i
              v-if="cell.hasPending || cell.hasCompleted"
              class="m-dot"
              :class="{ overdue: cell.hasOverdue, done: !cell.hasPending }"
            ></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Liste des deadlines prévues sous le calendrier -->
    <div class="deadlines-block">
      <div class="sub-head">
        <span class="sub-title">
          {{ hasDayFilter ? `Deadlines · ${shortSelectedDate}` : 'Deadlines prévues' }}
        </span>
        <div class="dl-head-actions">
          <button
            v-if="hasDayFilter && pendingDeadlines.length > 0"
            type="button"
            class="btn-soft-view"
            @click="showAllPlanned = true"
          >
            Toutes
          </button>
          <button
            v-if="canManageDeadlines"
            type="button"
            class="btn-add-mini"
            @click="emit('add-deadline', selectedDate)"
          >
            + Fixer
          </button>
        </div>
      </div>

      <div v-if="isLoading && deadlines.length === 0" class="muted-note">
        Chargement des échéances...
      </div>

      <ul v-else-if="displayedDeadlines.length > 0" class="deadline-list">
        <li
          v-for="item in displayedDeadlines"
          :key="item.id"
          class="deadline-row"
          :class="{ completed: item.is_completed, overdue: isOverdue(item) }"
          @click="openDeadlineDetail(item)"
        >
          <div class="deadline-info">
            <div class="dl-top-line">
              <span class="dl-date-tag">{{ shortDate(item.due_date) }}</span>
              <span class="dl-title">{{ item.title }}</span>
            </div>

            <div class="dl-meta">
              <span v-if="item.due_time">{{ item.due_time.slice(0, 5) }}</span>
              <span v-if="isOverdue(item)" class="dl-overdue-badge">En retard</span>
              <span class="dl-prio" :class="`p-${item.priority.toLowerCase()}`">{{ priorityLabel(item.priority) }}</span>
              <button
                v-if="item.affair_id"
                type="button"
                class="dl-affair-link"
                @click.stop="emit('open-affair', item.affair_id)"
              >
                {{ item.affair_reference || item.affair_title }}
              </button>
            </div>
          </div>

          <span class="dl-chevron" aria-hidden="true">›</span>
        </li>
      </ul>

      <div v-else class="muted-note">
        Aucune deadline prévue.
      </div>
    </div>

    <!-- Section Nouveaux clients -->
    <div class="clients-block">
      <div class="sub-head">
        <span class="sub-title">Nouveaux clients</span>
        <button type="button" class="btn-soft-view" @click="emit('navigate', '/dashboard/customers')">
          Tout voir
        </button>
      </div>

      <div v-if="recentClients.length === 0" class="muted-note">
        Aucun client récent enregistré.
      </div>

      <ul v-else class="clients-list">
        <li v-for="(client, idx) in recentClients" :key="client.id" class="client-item">
          <button
            type="button"
            class="client-item-btn"
            @click="emit('open-client', client)"
          >
            <div class="client-avatar" :style="{ background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }">
              {{ clientInitials(client.nom_complet) }}
            </div>
            <div class="client-copy">
              <span class="client-name">{{ client.nom_complet }}</span>
              <span class="client-sub">
                {{ client.type_client === 'PERSONNE_MORALE' ? 'Personne morale' : 'Personne physique' }} · {{ client.reference_client }}
              </span>
            </div>
            <span class="client-chevron" aria-hidden="true">›</span>
          </button>
        </li>
      </ul>
    </div>

    <Teleport to="body">
      <div
        v-if="selectedDeadline"
        class="dl-modal-backdrop"
        @click.self="closeDeadlineDetail"
      >
        <div
          class="dl-modal-card"
          role="dialog"
          aria-modal="true"
          aria-label="Détails de l'évènement"
        >
          <header class="dl-modal-header">
            <div class="dl-modal-head-copy">
              <h4 class="dl-modal-title">{{ selectedDeadline.title }}</h4>
              <span class="dl-modal-sub">{{ formattedFullDateTime(selectedDeadline) }}</span>
            </div>
            <button
              type="button"
              class="dl-modal-close"
              aria-label="Fermer"
              @click="closeDeadlineDetail"
            >
              ✕
            </button>
          </header>

          <div class="dl-detail-body">
            <div class="dl-detail-badges">
              <span
                class="dl-status-pill"
                :class="selectedDeadline.is_completed ? 'is-done' : isOverdue(selectedDeadline) ? 'is-overdue' : 'is-pending'"
              >
                {{ selectedDeadline.is_completed ? 'Terminée' : isOverdue(selectedDeadline) ? 'En retard' : 'À faire' }}
              </span>
              <span class="dl-prio" :class="`p-${selectedDeadline.priority.toLowerCase()}`">
                Priorité {{ priorityLabel(selectedDeadline.priority) }}
              </span>
            </div>

            <div class="dl-detail-card">
              <div class="dl-detail-row">
                <span class="dl-k">Date & heure</span>
                <strong class="dl-v">{{ formattedFullDateTime(selectedDeadline) }}</strong>
              </div>

              <div class="dl-detail-row">
                <span class="dl-k">Description</span>
                <p class="dl-desc" :class="{ 'is-empty': !selectedDeadline.description?.trim() }">
                  {{ selectedDeadline.description?.trim() || 'Aucune description renseignée.' }}
                </p>
              </div>

              <div v-if="selectedDeadline.affair_id" class="dl-detail-row">
                <span class="dl-k">Dossier lié</span>
                <button
                  type="button"
                  class="dl-affair-card-btn"
                  @click="openLinkedAffair(selectedDeadline.affair_id)"
                >
                  <div class="dl-affair-copy">
                    <strong>{{ selectedDeadline.affair_title || 'Voir le dossier' }}</strong>
                    <span v-if="selectedDeadline.affair_reference">{{ selectedDeadline.affair_reference }}</span>
                  </div>
                  <span class="dl-affair-arrow">›</span>
                </button>
              </div>

              <div v-if="selectedDeadline.created_by_name" class="dl-detail-row">
                <span class="dl-k">Fixée par</span>
                <strong class="dl-v">{{ selectedDeadline.created_by_name }}</strong>
              </div>
            </div>

            <div v-if="canManageDeadlines" class="dl-detail-actions">
              <button
                type="button"
                class="dl-btn-primary"
                :class="{ 'is-reopen': selectedDeadline.is_completed }"
                :disabled="!isOnline || isSaving"
                @click="emit('toggle-deadline', selectedDeadline)"
              >
                {{ selectedDeadline.is_completed ? 'Marquer à faire' : 'Marquer comme terminée' }}
              </button>

              <div v-if="isConfirmingDelete" class="dl-delete-confirm">
                <button
                  type="button"
                  class="dl-btn-danger"
                  :disabled="!isOnline || isSaving"
                  @click="confirmDeleteDeadline"
                >
                  Confirmer la suppression
                </button>
                <button
                  type="button"
                  class="dl-btn-cancel"
                  :disabled="isSaving"
                  @click="isConfirmingDelete = false"
                >
                  Annuler
                </button>
              </div>

              <button
                v-else
                type="button"
                class="dl-btn-danger-outline"
                :disabled="!isOnline || isSaving"
                @click="isConfirmingDelete = true"
              >
                Supprimer l'échéance
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </aside>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type {
  DashboardDeadline,
  DashboardRecentClient,
  DeadlinePriority,
} from '../../../../stores/dashboardStore';

const WEEKDAY_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];
const AVATAR_COLORS = ['#005792', '#f97316', '#7c3aed', '#0d9488'];

const props = withDefaults(
  defineProps<{
    deadlines: DashboardDeadline[];
    recentClients?: DashboardRecentClient[];
    userName?: string;
    canEdit?: boolean;
    canManageDeadlines?: boolean;
    isOnline?: boolean;
    isLoading?: boolean;
    isSaving?: boolean;
  }>(),
  {
    recentClients: () => [],
    userName: '',
    canEdit: true,
    canManageDeadlines: false,
    isOnline: true,
    isLoading: false,
    isSaving: false,
  },
);

const emit = defineEmits<{
  (e: 'add-deadline', dateIso: string): void;
  (e: 'open-affair', affairId: string): void;
  (e: 'open-client', client: DashboardRecentClient): void;
  (e: 'navigate', path: string): void;
  (e: 'toggle-deadline', deadline: DashboardDeadline): void;
  (e: 'delete-deadline', deadline: DashboardDeadline): void;
}>();

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const now = new Date();
const nowTimestamp = ref(Date.now());
let clockTimer: ReturnType<typeof setInterval> | null = null;
const todayIso = computed(() => toIsoDate(new Date(nowTimestamp.value)));
const selectedDate = ref<string>(todayIso.value);
const viewYear = ref<number>(now.getFullYear());
const viewMonth = ref<number>(now.getMonth());
const isPickerOpen = ref(false);
const showAllPlanned = ref(true);
const selectedDeadlineId = ref<string | null>(null);
const isConfirmingDelete = ref(false);

function isOverdue(item: DashboardDeadline): boolean {
  if (item.is_completed) return false;
  if (item.due_date < todayIso.value) return true;
  if (item.due_date === todayIso.value && item.due_time) {
    const [y, m, d] = item.due_date.split('-').map(Number);
    const [hh, mm, ss = 0] = item.due_time.split(':').map(Number);
    const dueDt = new Date(y || 1970, (m || 1) - 1, d || 1, hh || 0, mm || 0, ss || 0);
    return dueDt.getTime() < nowTimestamp.value;
  }
  return false;
}

const selectedDeadline = computed<DashboardDeadline | null>(() => {
  if (!selectedDeadlineId.value) return null;
  return props.deadlines.find((d) => String(d.id) === String(selectedDeadlineId.value)) ?? null;
});

const selectableYears = computed(() => {
  const baseYear = now.getFullYear();
  const years: number[] = [];
  for (let y = baseYear - 5; y <= baseYear + 5; y += 1) {
    years.push(y);
  }
  return years;
});

const userInitials = computed(() => {
  const raw = (props.userName || 'DS').trim();
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return raw.slice(0, 2).toUpperCase();
});

const deadlinesMap = computed(() => {
  const map = new Map<string, { pending: number; overdue: number; completed: number }>();
  for (const dl of props.deadlines) {
    const entry = map.get(dl.due_date) || { pending: 0, overdue: 0, completed: 0 };
    if (dl.is_completed) {
      entry.completed += 1;
    } else {
      entry.pending += 1;
      if (isOverdue(dl)) entry.overdue += 1;
    }
    map.set(dl.due_date, entry);
  }
  return map;
});

const shortMonthLabel = computed(() => {
  const txt = new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('fr-FR', {
    month: 'short',
    year: 'numeric',
  });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
});

const shortSelectedDate = computed(() =>
  parseIso(selectedDate.value).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  }),
);

const leadingBlanks = computed(() => {
  const first = new Date(viewYear.value, viewMonth.value, 1).getDay();
  return (first + 6) % 7;
});

const monthCells = computed(() => {
  const total = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  return Array.from({ length: total }, (_, idx) => {
    const day = idx + 1;
    const iso = `${viewYear.value}-${String(viewMonth.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const info = deadlinesMap.value.get(iso);
    return {
      iso,
      day,
      hasPending: Boolean(info && info.pending > 0),
      hasOverdue: Boolean(info && info.overdue > 0),
      hasCompleted: Boolean(info && info.completed > 0),
    };
  });
});

const selectedDayDeadlines = computed(() =>
  props.deadlines.filter((d) => d.due_date === selectedDate.value),
);

const pendingDeadlines = computed(() =>
  props.deadlines.filter((d) => !d.is_completed),
);

const hasDayFilter = computed(
  () => !showAllPlanned.value && selectedDayDeadlines.value.length > 0,
);

const displayedDeadlines = computed(() => {
  if (hasDayFilter.value) return selectedDayDeadlines.value;
  if (pendingDeadlines.value.length > 0) return pendingDeadlines.value;
  return props.deadlines;
});

function selectDay(iso: string) {
  selectedDate.value = iso;
  showAllPlanned.value = false;
}

function goToday() {
  const t = new Date();
  nowTimestamp.value = t.getTime();
  viewYear.value = t.getFullYear();
  viewMonth.value = t.getMonth();
  selectedDate.value = todayIso.value;
  showAllPlanned.value = true;
}

function jumpToDate(iso: string) {
  const dt = parseIso(iso);
  viewYear.value = dt.getFullYear();
  viewMonth.value = dt.getMonth();
  selectedDate.value = iso;
}

function openDeadlineDetail(item: DashboardDeadline) {
  jumpToDate(item.due_date);
  isConfirmingDelete.value = false;
  selectedDeadlineId.value = item.id;
}

function closeDeadlineDetail() {
  selectedDeadlineId.value = null;
  isConfirmingDelete.value = false;
}

function openLinkedAffair(affairId: string) {
  closeDeadlineDetail();
  emit('open-affair', affairId);
}

function confirmDeleteDeadline() {
  if (!selectedDeadline.value) return;
  const target = selectedDeadline.value;
  closeDeadlineDetail();
  emit('delete-deadline', target);
}

function formattedFullDateTime(item: DashboardDeadline): string {
  const txt = parseIso(item.due_date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formatted = txt.charAt(0).toUpperCase() + txt.slice(1);
  if (item.due_time) {
    return `${formatted} · ${item.due_time.slice(0, 5)}`;
  }
  return `${formatted} · Toute la journée`;
}

function shiftMonth(delta: number) {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function selectMonth(monthIdx: number) {
  viewMonth.value = monthIdx;
}

function selectYear(yearVal: number) {
  viewYear.value = yearVal;
}

function shortDate(iso: string): string {
  return parseIso(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

function priorityLabel(p: DeadlinePriority): string {
  const map: Record<DeadlinePriority, string> = {
    BASSE: 'Basse',
    NORMALE: 'Normale',
    HAUTE: 'Haute',
    URGENTE: 'Urgente',
  };
  return map[p] || p;
}

function clientInitials(name: string): string {
  const parts = (name || 'CL').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (name || 'CL').slice(0, 2).toUpperCase();
}

function closePicker() {
  isPickerOpen.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && selectedDeadlineId.value) {
    closeDeadlineDetail();
  }
}

onMounted(() => {
  clockTimer = setInterval(() => {
    nowTimestamp.value = Date.now();
  }, 60_000);
  window.addEventListener('click', closePicker);
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer);
  window.removeEventListener('click', closePicker);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<style scoped>
.right-panel {
  background: #ffffff;
  border: 1px solid #e8edf4;
  border-radius: 18px;
  padding: 1.15rem 1.15rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
}

.panel-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.today-reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.34rem 0.72rem;
  border-radius: 8px;
  border: 1px solid #dbe3ee;
  background: #f8fafc;
  color: var(--primary-color, #005792);
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.today-reset-btn:hover {
  background: #eef4fb;
  border-color: rgba(0, 87, 146, 0.38);
}

.icon-svg {
  width: 15px;
  height: 15px;
}

.user-profile-block {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}

.user-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 0;
}

.user-name {
  font-size: 0.79rem;
  font-weight: 700;
  color: #0f172a;
  max-width: 135px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.view-profile-btn {
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: var(--primary-color, #005792);
  font-size: 0.69rem;
  font-weight: 600;
  cursor: pointer;
}

.view-profile-btn:hover {
  text-decoration: underline;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #005792 0%, #325aaf 100%);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cal-section {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.cal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.cal-title-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.cal-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
}

.cal-arrows {
  display: flex;
  gap: 0.15rem;
}

.arrow-mini {
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 6px;
  border: none;
  background: #f1f5f9;
  color: #475569;
  font-size: 0.9rem;
  line-height: 1;
  cursor: pointer;
}

.arrow-mini:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.picker-anchor {
  position: relative;
}

.month-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.68rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-size: 0.73rem;
  font-weight: 600;
  cursor: pointer;
}

.month-pill-btn:hover {
  background: #eef4fb;
  border-color: rgba(0, 87, 146, 0.35);
}

.pill-caret {
  font-size: 0.68rem;
  color: #64748b;
}

.month-year-picker {
  position: absolute;
  right: 0;
  top: calc(100% + 0.4rem);
  z-index: 40;
  width: 228px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.6rem;
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.14);
  display: grid;
  grid-template-columns: 1.2fr 0.85fr;
  gap: 0.5rem;
}

.picker-col {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.picker-col-label {
  font-size: 0.66rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  padding-left: 0.25rem;
}

.picker-scroll {
  max-height: 175px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
  padding-right: 0.15rem;
  scrollbar-width: thin;
}

.picker-option {
  width: 100%;
  padding: 0.34rem 0.5rem;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: #334155;
  font-size: 0.75rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.picker-option:hover {
  background: #f1f5f9;
}

.picker-option.active {
  background: var(--primary-color, #005792);
  color: #ffffff;
}

.month-grid-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.month-weekdays,
.month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.2rem;
  text-align: center;
}

.month-weekdays {
  font-size: 0.66rem;
  font-weight: 600;
  color: #94a3b8;
  padding-bottom: 0.15rem;
}

.m-blank {
  height: 32px;
}

.m-day {
  position: relative;
  height: 32px;
  padding: 0;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  font-size: 0.77rem;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

.m-day:hover {
  background: #f1f5f9;
}

.m-day.today {
  border-color: var(--primary-color, #005792);
  color: var(--primary-color, #005792);
}

.m-day.selected {
  background: linear-gradient(180deg, #005792 0%, #325aaf 100%);
  color: #ffffff;
  box-shadow: 0 6px 14px rgba(0, 87, 146, 0.24);
}

.m-dot {
  position: absolute;
  bottom: 3px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #f59e0b;
}

.m-dot.overdue {
  background: #dc2626;
}

.m-dot.done {
  background: #10b981;
}

.m-day.selected .m-dot {
  background: #ffffff;
}

.m-day.selected .m-dot.overdue {
  background: #fecaca;
}

.deadlines-block,
.clients-block {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding-top: 0.8rem;
  border-top: 1px solid #f1f5f9;
}

.sub-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.sub-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
}

.btn-soft-view {
  padding: 0.22rem 0.6rem;
  border-radius: 7px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-soft-view:hover {
  background: #eef4fb;
  color: var(--primary-color, #005792);
}

.dl-head-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.btn-add-mini {
  padding: 0.25rem 0.65rem;
  border-radius: 7px;
  border: none;
  background: var(--primary-color, #005792);
  color: #ffffff;
  font-size: 0.71rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-add-mini:hover {
  background: var(--primary-color-dark, #005380);
}

.deadline-list,
.clients-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.deadline-list {
  max-height: 205px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.deadline-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.52rem 0.62rem;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #eef2f7;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.deadline-row:hover {
  background: #eef4fb;
  border-color: rgba(0, 87, 146, 0.3);
}

.deadline-row.completed .dl-title {
  text-decoration: line-through;
  color: #94a3b8;
}

.deadline-row.overdue {
  background: #fef2f2;
  border-color: #fecaca;
}

.deadline-row.overdue:hover {
  background: #fee2e2;
  border-color: #fca5a5;
}

.deadline-row.overdue .dl-date-tag {
  background: #fee2e2;
  color: #b91c1c;
}

.deadline-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.24rem;
}

.dl-top-line {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}

.dl-date-tag {
  padding: 0.08rem 0.42rem;
  border-radius: 6px;
  background: rgba(0, 87, 146, 0.1);
  color: var(--primary-color, #005792);
  font-size: 0.66rem;
  font-weight: 700;
  flex-shrink: 0;
}

.dl-title {
  font-size: 0.78rem;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dl-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.68rem;
  color: #64748b;
}

.dl-overdue-badge {
  padding: 0.05rem 0.42rem;
  border-radius: 999px;
  background: #fee2e2;
  color: #b91c1c;
  font-weight: 700;
}

.dl-prio {
  padding: 0.05rem 0.38rem;
  border-radius: 999px;
  font-weight: 700;
}

.p-basse {
  background: #e2e8f0;
  color: #475569;
}

.p-normale {
  background: rgba(0, 87, 146, 0.12);
  color: var(--primary-color, #005792);
}

.p-haute {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.p-urgente {
  background: rgba(239, 68, 68, 0.15);
  color: #b91c1c;
}

.dl-affair-link {
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: var(--primary-color, #005792);
  font-size: 0.68rem;
  font-weight: 600;
  cursor: pointer;
}

.dl-chevron {
  font-size: 1.05rem;
  line-height: 1;
  color: #94a3b8;
  flex-shrink: 0;
}

.client-item {
  list-style: none;
}

.client-item-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.42rem 0.45rem;
  border: none;
  border-radius: 10px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.client-item-btn:hover,
.client-item-btn:active {
  background: #f1f5f9;
}

.client-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.client-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.client-chevron {
  font-size: 1.05rem;
  line-height: 1;
  color: #94a3b8;
  flex-shrink: 0;
}

.client-name {
  font-size: 0.79rem;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.client-sub {
  font-size: 0.68rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.muted-note {
  font-size: 0.76rem;
  color: #64748b;
}

.dl-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.dl-modal-card {
  width: 100%;
  max-width: 480px;
  max-height: 88vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 16px;
  padding: 1.2rem 1.25rem;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.dl-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.dl-modal-head-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.dl-modal-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: #0f172a;
}

.dl-modal-sub {
  font-size: 0.76rem;
  color: #64748b;
}

.dl-modal-close {
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  cursor: pointer;
  flex-shrink: 0;
}

.dl-modal-close:hover {
  color: #f10317;
}

.dl-detail-body {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.dl-detail-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.74rem;
}

.dl-status-pill {
  padding: 0.22rem 0.6rem;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.74rem;
}

.dl-status-pill.is-pending {
  background: rgba(0, 87, 146, 0.12);
  color: var(--primary-color, #005792);
}

.dl-status-pill.is-done {
  background: #dcfce7;
  color: #166534;
}

.dl-status-pill.is-overdue {
  background: #fee2e2;
  color: #b91c1c;
}

.dl-detail-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.dl-detail-row {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.dl-k {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.dl-v {
  font-size: 0.86rem;
  font-weight: 600;
  color: #0f172a;
}

.dl-desc {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.45;
  color: #1e293b;
  white-space: pre-wrap;
}

.dl-desc.is-empty {
  color: #94a3b8;
  font-style: italic;
}

.dl-affair-card-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  width: 100%;
  padding: 0.62rem 0.75rem;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.dl-affair-card-btn:hover {
  border-color: var(--primary-color, #005792);
  background: #f8fbff;
}

.dl-affair-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dl-affair-copy strong {
  font-size: 0.84rem;
  color: var(--primary-color, #005792);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dl-affair-copy span {
  font-size: 0.72rem;
  color: #64748b;
}

.dl-affair-arrow {
  font-size: 1.15rem;
  color: #94a3b8;
  flex-shrink: 0;
}

.dl-detail-actions {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.dl-delete-confirm {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.dl-btn-primary,
.dl-btn-danger,
.dl-btn-danger-outline,
.dl-btn-cancel {
  width: 100%;
  padding: 0.62rem 0.9rem;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}

.dl-btn-primary {
  background: var(--primary-color, #005792);
  color: #ffffff;
}

.dl-btn-primary.is-reopen {
  background: #f1f5f9;
  color: #0f172a;
  border-color: #cbd5e1;
}

.dl-btn-danger-outline {
  background: #ffffff;
  color: #dc2626;
  border-color: #fecaca;
}

.dl-btn-danger-outline:hover {
  background: #fef2f2;
}

.dl-btn-danger {
  background: #dc2626;
  color: #ffffff;
}

.dl-btn-cancel {
  background: #f1f5f9;
  color: #334155;
  border-color: #e2e8f0;
}

.dl-btn-primary:disabled,
.dl-btn-danger:disabled,
.dl-btn-danger-outline:disabled,
.dl-btn-cancel:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
