<template>
  <BottomSheet
    :isOpen="isOpen"
    title="Notifications"
    :subtitle="subtitleText"
    @close="emit('close')"
  >
    <div class="notif-sheet">
      <!-- Filtres rapides par type + action tout marquer lu -->
      <div class="notif-toolbar">
        <div class="notif-filters" role="tablist" aria-label="Filtrer les notifications">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            type="button"
            role="tab"
            :aria-selected="activeFilter === tab.value"
            class="notif-chip"
            :class="{ active: activeFilter === tab.value }"
            @click="activeFilter = tab.value"
          >
            <span>{{ tab.label }}</span>
            <span v-if="tab.count > 0" class="notif-chip-count">{{ tab.count }}</span>
          </button>
        </div>

        <div class="notif-toolbar-actions">
          <button
            v-if="notificationStore.unreadCount > 0"
            type="button"
            class="mark-all-btn"
            @click="handleMarkAllRead"
          >
            Tout marquer lu
          </button>
          <button
            type="button"
            class="refresh-btn"
            :disabled="notificationStore.isRefreshing || !isOnline"
            aria-label="Actualiser les notifications"
            @click="notificationStore.refreshNotifications()"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke="currentColor"
              class="refresh-svg"
              :class="{ spinning: notificationStore.isRefreshing }"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
              />
            </svg>
          </button>
        </div>
      </div>

      <!-- État chargement initial -->
      <div
        v-if="notificationStore.isRefreshing && filteredNotifications.length === 0"
        class="notif-empty"
      >
        <p class="empty-title">Actualisation en cours...</p>
      </div>

      <!-- État vide -->
      <div v-else-if="filteredNotifications.length === 0" class="notif-empty">
        <div class="empty-bell-wrap" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="empty-bell-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
          </svg>
        </div>
        <p class="empty-title">Aucune notification</p>
        <p class="empty-sub">
          Les nouveaux commentaires, dossiers, clients et dossiers terminés apparaîtront ici.
        </p>
      </div>

      <!-- Liste des notifications -->
      <div v-else class="notif-list">
        <button
          v-for="item in filteredNotifications"
          :key="item.id"
          type="button"
          class="notif-card"
          :class="{ 'is-unread': !item.isRead }"
          @click="handleOpenNotification(item)"
        >
          <span class="notif-icon-box" :class="`kind-${item.kind}`" aria-hidden="true">
            <!-- Commentaire -->
            <svg
              v-if="item.kind === 'comment'"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.9"
              stroke="currentColor"
              class="notif-svg"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
            </svg>

            <!-- Nouveau dossier -->
            <svg
              v-else-if="item.kind === 'new_dossier'"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.9"
              stroke="currentColor"
              class="notif-svg"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
            </svg>

            <!-- Nouveau client -->
            <svg
              v-else-if="item.kind === 'new_client'"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.9"
              stroke="currentColor"
              class="notif-svg"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
            </svg>

            <!-- Dossier terminé -->
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.9"
              stroke="currentColor"
              class="notif-svg"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </span>

          <div class="notif-body">
            <div class="notif-head">
              <strong class="notif-title">{{ item.title }}</strong>
              <span class="notif-time">{{ formatNotificationTime(item) }}</span>
            </div>
            <p class="notif-sub">{{ item.subtitle }}</p>
            <div v-if="item.detail || item.isSelfAction" class="notif-meta-row">
              <span v-if="item.isSelfAction" class="self-tag">Vous</span>
              <span v-if="item.detail" class="notif-detail">{{ item.detail }}</span>
            </div>
          </div>

          <span v-if="!item.isRead" class="unread-dot" aria-label="Non lue"></span>
        </button>
      </div>
    </div>
  </BottomSheet>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import BottomSheet from './BottomSheet.vue';
import {
  isDateOnlyString,
  parseNotificationTimestamp,
  useNotificationStore,
  type AppNotification,
  type NotificationKind,
} from '../../stores/notificationStore';
import { useNetworkStatus } from '../../services/network';

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const router = useRouter();
const notificationStore = useNotificationStore();
const { isOnline } = useNetworkStatus();

type FilterKey = 'ALL' | NotificationKind;
const activeFilter = ref<FilterKey>('ALL');
const nowMs = ref(Date.now());
let clockTimer: number | null = null;

const subtitleText = computed(() => {
  const unread = notificationStore.unreadCount;
  if (unread === 0) return 'Toutes vos notifications sont à jour';
  return `${unread} notification${unread > 1 ? 's' : ''} non lue${unread > 1 ? 's' : ''}`;
});

const filterTabs = computed<Array<{ value: FilterKey; label: string; count: number }>>(() => [
  { value: 'ALL', label: 'Tout', count: notificationStore.notifications.length },
  { value: 'comment', label: 'Commentaires', count: notificationStore.countByKind.comment },
  { value: 'new_dossier', label: 'Dossiers', count: notificationStore.countByKind.new_dossier },
  { value: 'new_client', label: 'Clients', count: notificationStore.countByKind.new_client },
  { value: 'completed_dossier', label: 'Terminés', count: notificationStore.countByKind.completed_dossier },
]);

const filteredNotifications = computed(() => {
  if (activeFilter.value === 'ALL') return notificationStore.notifications;
  return notificationStore.notifications.filter((n) => n.kind === activeFilter.value);
});

function stopClockTimer() {
  if (clockTimer !== null) {
    window.clearInterval(clockTimer);
    clockTimer = null;
  }
}

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      nowMs.value = Date.now();
      stopClockTimer();
      clockTimer = window.setInterval(() => {
        nowMs.value = Date.now();
      }, 30000);
      if (isOnline.value) {
        void notificationStore.refreshNotifications();
      }
    } else {
      stopClockTimer();
    }
  }
);

onUnmounted(() => {
  stopClockTimer();
});

async function handleOpenNotification(item: AppNotification) {
  await notificationStore.markAsRead(item);
  emit('close');
  void router.push(item.route);
}

async function handleMarkAllRead() {
  await notificationStore.markAllAsRead();
}

function formatNotificationTime(item: AppNotification): string {
  const raw = String(item.createdAt || '').trim();
  if (!raw) return '';
  const ts = parseNotificationTimestamp(raw);
  if (ts <= 0) return '';

  const targetDate = new Date(ts);
  const nowDate = new Date(nowMs.value);
  const startOfToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
  const startOfTarget = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfTarget) / 86400000);

  if (item.isDateOnly || isDateOnlyString(raw)) {
    if (dayDiff <= 0) return "Aujourd'hui";
    if (dayDiff === 1) return 'Hier';
    if (dayDiff < 7) return `Il y a ${dayDiff} j`;
    return targetDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  const diffSec = Math.max(0, Math.floor((nowMs.value - ts) / 1000));
  if (diffSec < 60) return "À l'instant";
  if (diffSec < 3600) {
    const mins = Math.floor(diffSec / 60);
    return `Il y a ${mins} min`;
  }

  const hhmm = targetDate.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (dayDiff <= 0) return `Aujourd'hui · ${hhmm}`;
  if (dayDiff === 1) return `Hier · ${hhmm}`;
  const dateLabel = targetDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return `${dateLabel} · ${hhmm}`;
}
</script>

<style scoped>
.notif-sheet {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.notif-toolbar {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.notif-filters {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 0.1rem;
}

.notif-filters::-webkit-scrollbar {
  display: none;
}

.notif-chip {
  flex: 0 0 auto;
  min-height: 36px;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 0.76rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
}

.notif-chip.active {
  background: var(--brand-primary, #005792);
  border-color: var(--brand-primary, #005792);
  color: #ffffff;
}

.notif-chip-count {
  padding: 0.05rem 0.38rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  font-size: 0.68rem;
  font-weight: 800;
}

.notif-chip.active .notif-chip-count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.notif-toolbar-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
}

.mark-all-btn {
  min-height: 36px;
  padding: 0.32rem 0.75rem;
  border-radius: 10px;
  border: 1px solid #dbeafe;
  background: #eff6ff;
  color: var(--brand-primary, #005792);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.refresh-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.refresh-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.refresh-svg {
  width: 17px;
  height: 17px;
}

.refresh-svg.spinning {
  animation: notif-spin 0.8s linear infinite;
}

@keyframes notif-spin {
  to {
    transform: rotate(360deg);
  }
}

.notif-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.notif-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 0.8rem 0.85rem;
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  text-align: left;
  cursor: pointer;
  transition: transform 0.14s ease, background-color 0.14s ease;
}

.notif-card:active {
  transform: scale(0.98);
}

.notif-card.is-unread {
  background: #f8fbff;
  border-color: #cbdcf0;
}

.notif-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notif-icon-box.kind-comment {
  background: #eff6ff;
  color: #005792;
}

.notif-icon-box.kind-new_dossier {
  background: #eef2ff;
  color: #4f46e5;
}

.notif-icon-box.kind-new_client {
  background: #f0fdfa;
  color: #0d9488;
}

.notif-icon-box.kind-completed_dossier {
  background: #ecfdf5;
  color: #059669;
}

.notif-svg {
  width: 19px;
  height: 19px;
}

.notif-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.notif-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
}

.notif-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-time {
  font-size: 0.7rem;
  font-weight: 600;
  color: #94a3b8;
  white-space: nowrap;
  flex-shrink: 0;
}

.notif-sub {
  margin: 0;
  font-size: 0.78rem;
  color: #475569;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.1rem;
}

.self-tag {
  font-size: 0.65rem;
  font-weight: 700;
  color: #475569;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 0.08rem 0.45rem;
}

.notif-detail {
  font-size: 0.71rem;
  font-weight: 600;
  color: #64748b;
}

.unread-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--brand-primary, #005792);
  margin-top: 0.35rem;
  flex-shrink: 0;
}

.notif-empty {
  padding: 1.6rem 1rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
}

.empty-bell-wrap {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.empty-bell-svg {
  width: 24px;
  height: 24px;
}

.empty-title {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 700;
  color: #334155;
}

.empty-sub {
  margin: 0;
  max-width: 280px;
  font-size: 0.78rem;
  color: #64748b;
  line-height: 1.4;
}
</style>

