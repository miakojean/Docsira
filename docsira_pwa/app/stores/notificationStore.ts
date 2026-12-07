import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { useAuthStore } from './authStore';
import { useClientStore } from './clientStore';
import { useCommentStore, type AffairComment } from './commentStore';
import { useClientDossierStore } from './dossierStore';

export type NotificationKind =
  | 'comment'
  | 'new_dossier'
  | 'new_client'
  | 'completed_dossier';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  subtitle: string;
  detail?: string;
  createdAt: string;
  isDateOnly?: boolean;
  isSelfAction?: boolean;
  isRead: boolean;
  route: string;
  affairId?: string;
  clientId?: string;
  badgeCount?: number;
}

interface PersistedNotificationState {
  readIds: string[];
  selfActionIds: string[];
  localTimestamps: Record<string, string>;
  selfHistoryItems: AppNotification[];
}

const RECENT_WINDOW_MS = 14 * 24 * 60 * 60 * 1000; // 14 jours
const MAX_STORED_IDS = 500;
const MAX_SELF_HISTORY = 30;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateOnlyString(val?: string | null): boolean {
  return DATE_ONLY_RE.test(String(val || '').trim());
}

export function parseNotificationTimestamp(iso?: string | null): number {
  const cleaned = String(iso || '').trim();
  if (!cleaned) return 0;
  if (isDateOnlyString(cleaned)) {
    const parts = cleaned.split('-');
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return 0;
    return new Date(y, m - 1, d, 12, 0, 0).getTime();
  }
  const ts = new Date(cleaned).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

function toLocalDateParts(iso?: string | null): { y: number; m: number; d: number } | null {
  const cleaned = String(iso || '').trim();
  if (!cleaned) return null;
  if (isDateOnlyString(cleaned)) {
    const parts = cleaned.split('-');
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
    return { y, m: m - 1, d };
  }
  const dt = new Date(cleaned);
  if (Number.isNaN(dt.getTime())) return null;
  return { y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate() };
}

function sameLocalDay(isoA?: string | null, isoB?: string | null): boolean {
  const a = toLocalDateParts(isoA);
  const b = toLocalDateParts(isoB);
  if (!a || !b) return false;
  return a.y === b.y && a.m === b.m && a.d === b.d;
}

export const useNotificationStore = defineStore('notifications', () => {
  const authStore = useAuthStore();
  const dossierStore = useClientDossierStore();
  const clientStore = useClientStore();
  const commentStore = useCommentStore();

  const isRefreshing = ref(false);
  const lastRefreshedAt = ref<string | null>(null);
  const readIds = ref<string[]>([]);
  const selfActionIds = ref<string[]>([]);
  const localTimestamps = ref<Record<string, string>>({});
  const selfHistoryItems = ref<AppNotification[]>([]);
  const loadedForUserKey = ref<string | null>(null);

  function getUserKey(): string {
    const u = authStore.user;
    if (u?.id) return String(u.id);
    if (u?.username) return u.username;
    return 'anonymous';
  }

  function storageKey(userKey: string): string {
    return `docsira_pwa:notifications_state:${userKey}`;
  }

  function ensureStateLoaded() {
    if (typeof window === 'undefined') return;
    const key = getUserKey();
    if (loadedForUserKey.value === key) return;
    loadedForUserKey.value = key;
    try {
      const raw = localStorage.getItem(storageKey(key));
      if (!raw) {
        readIds.value = [];
        selfActionIds.value = [];
        localTimestamps.value = {};
        selfHistoryItems.value = [];
        return;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedNotificationState>;
      readIds.value = Array.isArray(parsed.readIds)
        ? parsed.readIds.filter((v): v is string => typeof v === 'string')
        : [];
      selfActionIds.value = Array.isArray(parsed.selfActionIds)
        ? parsed.selfActionIds.filter((v): v is string => typeof v === 'string')
        : [];
      localTimestamps.value =
        parsed.localTimestamps && typeof parsed.localTimestamps === 'object'
          ? { ...parsed.localTimestamps }
          : {};
      selfHistoryItems.value = Array.isArray(parsed.selfHistoryItems)
        ? parsed.selfHistoryItems.slice(0, MAX_SELF_HISTORY)
        : [];
    } catch {
      readIds.value = [];
      selfActionIds.value = [];
      localTimestamps.value = {};
      selfHistoryItems.value = [];
    }
  }

  function persistState() {
    if (typeof window === 'undefined') return;
    const key = getUserKey();
    loadedForUserKey.value = key;
    try {
      const payload: PersistedNotificationState = {
        readIds: readIds.value.slice(-MAX_STORED_IDS),
        selfActionIds: selfActionIds.value.slice(-MAX_STORED_IDS),
        localTimestamps: localTimestamps.value,
        selfHistoryItems: selfHistoryItems.value.slice(0, MAX_SELF_HISTORY),
      };
      localStorage.setItem(storageKey(key), JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }

  function isCurrentUser(actorId?: string | number | null, actorUsername?: string | null): boolean {
    const me = authStore.user;
    if (!me) return false;
    if (me.id != null && me.id !== '' && actorId != null && actorId !== '') {
      if (String(me.id) === String(actorId)) return true;
    }
    if (me.username && actorUsername && me.username === actorUsername) {
      return true;
    }
    return false;
  }

  /**
   * Enregistre une action effectuée directement par l'utilisateur connecté :
   * elle apparaît dans l'historique déjà lue (jamais en « nouveau »), avec son heure exacte.
   */
  function recordSelfAction(notifId: string, exactIso?: string | null) {
    ensureStateLoaded();
    if (!selfActionIds.value.includes(notifId)) {
      selfActionIds.value = [...selfActionIds.value, notifId];
    }
    if (!readIds.value.includes(notifId)) {
      readIds.value = [...readIds.value, notifId];
    }
    const ts = exactIso && !isDateOnlyString(exactIso) ? exactIso : new Date().toISOString();
    localTimestamps.value = {
      ...localTimestamps.value,
      [notifId]: ts,
    };
    persistState();
  }

  /**
   * Enregistre un commentaire envoyé par l'utilisateur connecté dans l'historique des notifications.
   */
  function recordSelfComment(
    affairId: string,
    dossierTitle: string,
    comment: AffairComment,
    detail?: string
  ) {
    ensureStateLoaded();
    const snippet = comment.content.length > 90 ? `${comment.content.slice(0, 90)}…` : comment.content;
    const notifId = `self_comment:${comment.id}`;
    const entry: AppNotification = {
      id: notifId,
      kind: 'comment',
      title: `Commentaire · ${dossierTitle}`,
      subtitle: snippet,
      detail,
      createdAt: comment.created_at || new Date().toISOString(),
      isDateOnly: false,
      isSelfAction: true,
      isRead: true,
      route: `/dashboard/affairs/${affairId}?tab=comments`,
      affairId,
    };
    const filtered = selfHistoryItems.value.filter((item) => item.id !== notifId);
    selfHistoryItems.value = [entry, ...filtered].slice(0, MAX_SELF_HISTORY);
    persistState();
  }

  const readIdSet = computed(() => {
    ensureStateLoaded();
    return new Set(readIds.value);
  });

  const selfActionSet = computed(() => {
    ensureStateLoaded();
    return new Set(selfActionIds.value);
  });

  const notifications = computed<AppNotification[]>(() => {
    ensureStateLoaded();
    const items: AppNotification[] = [];
    const readSet = readIdSet.value;
    const selfSet = selfActionSet.value;
    const tsOverrides = localTimestamps.value;
    const now = Date.now();

    const activeDossiers = dossierStore.allDossiers.filter(
      (d) => !d.is_deleted && !d.is_archived
    );
    const activeDossierIdSet = new Set(activeDossiers.map((d) => String(d.id)));

    // 1. Commentaires non lus des collaborateurs
    for (const d of activeDossiers) {
      const storeUnread = commentStore.getUnreadCount(d.id);
      const affairUnread = d.unread_comments_count ?? 0;
      const unreadCount = Math.max(storeUnread, affairUnread);
      if (unreadCount <= 0) continue;

      const latest = commentStore.getLatestUnread(d.id);
      const versionToken = latest?.id ? latest.id : `c${unreadCount}`;
      const notifId = `comment:${d.id}:${versionToken}`;
      const authorPrefix = latest?.author_name ? `${latest.author_name} : ` : '';
      const snippet = latest?.content
        ? latest.content.length > 90
          ? `${latest.content.slice(0, 90)}…`
          : latest.content
        : `${unreadCount} nouveau${unreadCount > 1 ? 'x' : ''} commentaire${unreadCount > 1 ? 's' : ''}`;

      const rawTs =
        latest?.created_at ||
        d.last_activiation_date ||
        d.creation_date ||
        new Date().toISOString();

      items.push({
        id: notifId,
        kind: 'comment',
        title: `Commentaire · ${d.title}`,
        subtitle: `${authorPrefix}${snippet}`,
        detail: `${d.client?.nom_complet || 'Client'} · ${d.reference_affair}`,
        createdAt: rawTs,
        isDateOnly: isDateOnlyString(rawTs),
        isSelfAction: false,
        isRead: readSet.has(notifId),
        route: `/dashboard/affairs/${d.id}?tab=comments`,
        affairId: d.id,
        badgeCount: unreadCount,
      });
    }

    // Historique des commentaires envoyés par l'utilisateur lui-même (toujours lus)
    for (const selfComment of selfHistoryItems.value) {
      if (selfComment.affairId && !activeDossierIdSet.has(String(selfComment.affairId))) {
        continue;
      }
      const ageMs = now - parseNotificationTimestamp(selfComment.createdAt);
      if (ageMs > RECENT_WINDOW_MS) continue;
      items.push({
        ...selfComment,
        isRead: true,
        isSelfAction: true,
      });
    }

    // 2. Nouveaux dossiers (créés dans les 14 derniers jours)
    for (const d of activeDossiers) {
      const notifId = `new_dossier:${d.id}`;
      const localTs = tsOverrides[notifId];
      const hasPreciseActivitySameDay =
        Boolean(d.last_activiation_date) &&
        !isDateOnlyString(d.last_activiation_date) &&
        sameLocalDay(d.last_activiation_date, d.creation_date);
      const rawTs =
        localTs ||
        (hasPreciseActivitySameDay ? d.last_activiation_date! : d.creation_date);

      const createdMs = parseNotificationTimestamp(rawTs);
      if (createdMs <= 0 || now - createdMs > RECENT_WINDOW_MS) continue;

      const isOwn =
        selfSet.has(notifId) ||
        isCurrentUser(d.created_by?.id, d.created_by?.username);

      const creatorSuffix = d.created_by_name ? ` · par ${d.created_by_name}` : '';
      items.push({
        id: notifId,
        kind: 'new_dossier',
        title: `Nouveau dossier · ${d.title}`,
        subtitle: `${d.client?.nom_complet || 'Client'} · ${d.reference_affair}${creatorSuffix}`,
        createdAt: rawTs,
        isDateOnly: isDateOnlyString(rawTs),
        isSelfAction: isOwn,
        isRead: isOwn || readSet.has(notifId),
        route: `/dashboard/affairs/${d.id}`,
        affairId: d.id,
      });
    }

    // 3. Dossiers terminés (actifs dans le Workspace)
    for (const d of activeDossiers) {
      const isDone =
        d.statut === 'TERMINE' ||
        d.statut === 'CLOTURE' ||
        (d.progression ?? 0) >= 100;
      if (!isDone) continue;

      const notifId = `completed_dossier:${d.id}`;
      const rawTs =
        tsOverrides[notifId] ||
        d.last_activiation_date ||
        d.termination_date ||
        d.creation_date ||
        new Date().toISOString();

      const isOwn = selfSet.has(notifId);

      items.push({
        id: notifId,
        kind: 'completed_dossier',
        title: `Dossier terminé · ${d.title}`,
        subtitle: `${d.client?.nom_complet || 'Client'} · ${d.reference_affair} · 100% SIRA`,
        createdAt: rawTs,
        isDateOnly: isDateOnlyString(rawTs),
        isSelfAction: isOwn,
        isRead: isOwn || readSet.has(notifId),
        route: `/dashboard/affairs/${d.id}`,
        affairId: d.id,
      });
    }

    // 4. Nouveaux clients (créés dans les 14 derniers jours)
    for (const c of clientStore.clients) {
      if (c.statut === 'ARCHIVE') continue;
      const notifId = `new_client:${c.id}`;
      const rawTs = tsOverrides[notifId] || c.date_creation;
      const createdMs = parseNotificationTimestamp(rawTs);
      if (createdMs <= 0 || now - createdMs > RECENT_WINDOW_MS) continue;

      const isOwn =
        selfSet.has(notifId) ||
        isCurrentUser(c.charge_de_clientele);

      const typeLabel =
        c.type_client === 'PERSONNE_MORALE' ? 'Entreprise' : 'Particulier';
      items.push({
        id: notifId,
        kind: 'new_client',
        title: `Nouveau client · ${c.nom_complet}`,
        subtitle: `${typeLabel} · ${c.reference_client}`,
        createdAt: rawTs,
        isDateOnly: isDateOnlyString(rawTs),
        isSelfAction: isOwn,
        isRead: isOwn || readSet.has(notifId),
        route: `/dashboard/Customer?q=${encodeURIComponent(c.nom_complet)}`,
        clientId: c.id,
      });
    }

    items.sort((a, b) => {
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return parseNotificationTimestamp(b.createdAt) - parseNotificationTimestamp(a.createdAt);
    });

    return items;
  });

  const unreadCount = computed(
    () => notifications.value.filter((n) => !n.isRead).length
  );

  const countByKind = computed<Record<NotificationKind, number>>(() => {
    const counts: Record<NotificationKind, number> = {
      comment: 0,
      new_dossier: 0,
      new_client: 0,
      completed_dossier: 0,
    };
    for (const n of notifications.value) {
      counts[n.kind] += 1;
    }
    return counts;
  });

  async function refreshNotifications() {
    if (isRefreshing.value) return;
    isRefreshing.value = true;
    try {
      ensureStateLoaded();
      await Promise.all([
        dossierStore.fetchAllDossiers(),
        clientStore.fetchClients(),
      ]);

      // Charger un aperçu détaillé des commentaires non lus (max 8 dossiers récents)
      const dossiersWithUnread = dossierStore.allDossiers
        .filter((d) => !d.is_deleted && !d.is_archived && (d.unread_comments_count ?? 0) > 0)
        .slice(0, 8);

      if (dossiersWithUnread.length > 0) {
        await Promise.all(
          dossiersWithUnread.map((d) => commentStore.fetchUnreadStatus(d.id))
        );
      }

      lastRefreshedAt.value = new Date().toISOString();
    } catch (err) {
      console.error('[Notifications] Erreur de rafraîchissement :', err);
    } finally {
      isRefreshing.value = false;
    }
  }

  async function markAsRead(notification: AppNotification) {
    ensureStateLoaded();
    if (!readIds.value.includes(notification.id)) {
      readIds.value = [...readIds.value, notification.id];
      persistState();
    }
    if (notification.kind === 'comment' && notification.affairId && !notification.isSelfAction) {
      const ok = await commentStore.markAsRead(notification.affairId);
      if (ok) {
        dossierStore.setDossierUnreadComments(notification.affairId, 0);
      }
    }
  }

  async function markAllAsRead() {
    ensureStateLoaded();
    const current = notifications.value;
    const merged = new Set(readIds.value);
    const commentAffairIds = new Set<string>();

    for (const item of current) {
      merged.add(item.id);
      if (item.kind === 'comment' && item.affairId && !item.isRead && !item.isSelfAction) {
        commentAffairIds.add(item.affairId);
      }
    }

    readIds.value = Array.from(merged);
    persistState();

    if (commentAffairIds.size > 0) {
      await Promise.all(
        Array.from(commentAffairIds).map(async (affairId) => {
          const ok = await commentStore.markAsRead(affairId);
          if (ok) {
            dossierStore.setDossierUnreadComments(affairId, 0);
          }
        })
      );
    }
  }

  return {
    isRefreshing,
    lastRefreshedAt,
    notifications,
    unreadCount,
    countByKind,
    recordSelfAction,
    recordSelfComment,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
  };
});
