<template>
  <header class="mobile-app-bar">
    <div class="bar-inner">
      <div class="bar-left">
        <button
          v-if="headerState.showBack"
          type="button"
          class="bar-icon-btn"
          aria-label="Retour"
          @click="handleBack"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.2" stroke="currentColor" class="bar-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>

        <NuxtLink v-else to="/dashboard" class="brand-mini" aria-label="Accueil DocSira">
          <img :src="logoUrl" alt="DocSira" class="brand-logo" />
        </NuxtLink>

        <div class="title-stack">
          <h1 class="bar-title">{{ headerState.title || 'DocSira' }}</h1>
          <p v-if="headerState.subtitle" class="bar-subtitle">{{ headerState.subtitle }}</p>
        </div>
      </div>

      <div class="bar-right">
        <span v-if="!isOnline" class="offline-pill" title="Mode hors-ligne">
          Hors-ligne
        </span>

        <button
          v-if="headerState.searchable"
          type="button"
          class="bar-icon-btn"
          :class="{ 'is-active': headerState.isSearchExpanded || !!headerState.searchQuery }"
          aria-label="Rechercher"
          @click="toggleSearch"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="bar-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        </button>

        <button
          v-if="headerState.showMenuBtn"
          type="button"
          class="bar-icon-btn"
          aria-label="Options"
          @click="handleMenuClick"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.1" stroke="currentColor" class="bar-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
          </svg>
        </button>

        <div class="profile-anchor">
          <button
            type="button"
            class="profile-bubble-btn"
            title="Profil, notifications et paramètres"
            aria-label="Menu du profil"
            aria-haspopup="menu"
            :aria-expanded="isProfileMenuOpen"
            @click.stop="toggleProfileMenu"
          >
            <span class="profile-avatar">
              {{ userInitials }}
              <span
                v-if="notificationStore.unreadCount > 0"
                class="notif-count-badge"
                :aria-label="`${notificationStore.unreadCount} notifications non lues`"
              >
                {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
              </span>
              <i class="status-dot" :class="{ offline: !isOnline }" aria-hidden="true"></i>
            </span>
          </button>

          <!-- Backdrop transparent pour fermer la petite bulle au clic extérieur -->
          <div
            v-if="isProfileMenuOpen"
            class="popover-backdrop"
            aria-hidden="true"
            @click="isProfileMenuOpen = false"
          ></div>

          <!-- Petite bulle flottante du profil -->
          <Transition name="popover-pop">
            <div
              v-if="isProfileMenuOpen"
              class="profile-popover"
              role="menu"
              aria-label="Actions du compte"
            >
              <div class="popover-arrow" aria-hidden="true"></div>

              <div class="popover-header">
                <strong class="popover-user-name">{{ fullUserName }}</strong>
                <span class="popover-user-sub">{{ authStore.user?.email || roleLabel }}</span>
              </div>

              <div class="popover-actions">
                <button
                  type="button"
                  role="menuitem"
                  class="popover-item"
                  @click="openNotifications"
                >
                  <span class="popover-item-left">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="popover-svg">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
                    </svg>
                    <span>Notifications</span>
                  </span>
                  <span v-if="notificationStore.unreadCount > 0" class="popover-badge">
                    {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  class="popover-item"
                  @click="goToSettings"
                >
                  <span class="popover-item-left">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="popover-svg">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                    <span>Paramètres</span>
                  </span>
                </button>

                <div class="popover-divider"></div>

                <button
                  type="button"
                  role="menuitem"
                  class="popover-item is-logout"
                  @click="handleLogout"
                >
                  <span class="popover-item-left">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="popover-svg">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                    </svg>
                    <span>Déconnexion</span>
                  </span>
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <Transition name="search-expand">
      <div v-if="headerState.searchable && headerState.isSearchExpanded" class="search-drawer">
        <div class="search-box">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="search-box-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            ref="searchInputRef"
            v-model="headerState.searchQuery"
            type="search"
            class="search-box-input"
            :placeholder="headerState.searchPlaceholder || 'Rechercher...'"
            enterkeyhint="search"
          />
          <button
            v-if="headerState.searchQuery"
            type="button"
            class="search-clear-btn"
            aria-label="Effacer la recherche"
            @click="headerState.searchQuery = ''"
          >
            ✕
          </button>
        </div>
      </div>
    </Transition>

    <NotificationCenterSheet
      :isOpen="isNotificationsOpen"
      @close="isNotificationsOpen = false"
    />
  </header>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/authStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { useMobileHeader } from '../../composables/useMobileHeader';
import { useNetworkStatus } from '../../services/network';
import NotificationCenterSheet from './NotificationCenterSheet.vue';
import logoUrl from '../../assets/assets/svg/LOGO2.svg';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const { headerState } = useMobileHeader();
const { isOnline } = useNetworkStatus();

const searchInputRef = ref<HTMLInputElement | null>(null);
const isProfileMenuOpen = ref(false);
const isNotificationsOpen = ref(false);

const fullUserName = computed(() => {
  const first = authStore.user?.first_name?.trim() || '';
  const last = authStore.user?.last_name?.trim() || '';
  return `${first} ${last}`.trim() || authStore.user?.username || 'Mon compte';
});

const roleLabel = computed(() => {
  if (authStore.userRole === 'owner') return 'Propriétaire';
  if (authStore.userRole === 'admin') return 'Admin';
  if (authStore.userRole === 'viewer') return 'Lecteur';
  return 'Collaborateur';
});

const userInitials = computed(() => {
  const parts = fullUserName.value.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const a = parts[0]?.charAt(0) ?? '';
    const b = parts[1]?.charAt(0) ?? '';
    return (a + b).toUpperCase() || 'DS';
  }
  return fullUserName.value.slice(0, 2).toUpperCase() || 'DS';
});

function handleBack() {
  if (headerState.onBack) {
    headerState.onBack();
    return;
  }
  void router.push(headerState.backTo || '/dashboard');
}

function handleMenuClick() {
  headerState.onMenuClick?.();
}

async function toggleSearch() {
  headerState.isSearchExpanded = !headerState.isSearchExpanded;
  if (headerState.isSearchExpanded) {
    await nextTick();
    searchInputRef.value?.focus();
  }
}

function toggleProfileMenu() {
  isProfileMenuOpen.value = !isProfileMenuOpen.value;
}

function openNotifications() {
  isProfileMenuOpen.value = false;
  isNotificationsOpen.value = true;
}

function goToSettings() {
  isProfileMenuOpen.value = false;
  void router.push('/dashboard/settings');
}

async function handleLogout() {
  isProfileMenuOpen.value = false;
  await authStore.Logout();
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isProfileMenuOpen.value) {
    isProfileMenuOpen.value = false;
  }
}

watch(
  () => route.fullPath,
  () => {
    isProfileMenuOpen.value = false;
  }
);

let pollTimer: number | null = null;

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
  if (isOnline.value) {
    void notificationStore.refreshNotifications();
  }
  pollTimer = window.setInterval(() => {
    if (!isOnline.value) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    void notificationStore.refreshNotifications();
  }, 45000);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
});
</script>

<style scoped>
.mobile-app-bar {
  position: sticky;
  top: 0;
  z-index: 70;
  width: 100%;
  padding-top: env(safe-area-inset-top, 0px);
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.bar-inner {
  max-width: 720px;
  margin: 0 auto;
  height: 56px;
  padding: 0 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.bar-left {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
  flex: 1;
}

.brand-mini {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: transparent;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.brand-logo {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.title-stack {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.bar-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-subtitle {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-right {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.bar-icon-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.bar-icon-btn:active,
.bar-icon-btn.is-active {
  background: #eff6ff;
  color: var(--brand-primary, #005792);
}

.bar-svg {
  width: 21px;
  height: 21px;
}

.offline-pill {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.22rem 0.5rem;
  border-radius: 999px;
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  white-space: nowrap;
}

.profile-anchor {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.profile-bubble-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  z-index: 82;
}

.profile-avatar {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  background: linear-gradient(135deg, #002945, #005792);
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 87, 146, 0.22);
}

.notif-count-badge {
  position: absolute;
  top: -5px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-size: 0.62rem;
  font-weight: 800;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.35);
}

.status-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #10b981;
  border: 2px solid #ffffff;
}

.status-dot.offline {
  background: #ef4444;
}

.popover-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: transparent;
}

.profile-popover {
  position: absolute;
  top: calc(100% + 6px);
  right: 2px;
  z-index: 85;
  width: 228px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid #e2e8f0;
  box-shadow:
    0 14px 36px rgba(0, 41, 69, 0.16),
    0 4px 12px rgba(15, 23, 42, 0.08);
  padding: 0.45rem;
  transform-origin: top right;
}

.popover-arrow {
  position: absolute;
  top: -6px;
  right: 16px;
  width: 11px;
  height: 11px;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  border-left: 1px solid #e2e8f0;
  transform: rotate(45deg);
}

.popover-header {
  padding: 0.45rem 0.6rem 0.55rem;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 0.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.popover-user-name {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.popover-user-sub {
  font-size: 0.71rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.popover-actions {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.popover-item {
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 0.65rem;
  border: none;
  border-radius: 11px;
  background: transparent;
  color: #0f172a;
  font-size: 0.86rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  cursor: pointer;
  transition: background-color 0.14s ease, transform 0.12s ease;
}

.popover-item:active {
  background: #f1f5f9;
  transform: scale(0.98);
}

.popover-item-left {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.popover-svg {
  width: 18px;
  height: 18px;
  color: var(--brand-primary, #005792);
  flex-shrink: 0;
}

.popover-badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.popover-divider {
  height: 1px;
  background: #f1f5f9;
  margin: 0.2rem 0.35rem;
}

.popover-item.is-logout {
  color: #dc2626;
}

.popover-item.is-logout .popover-svg {
  color: #dc2626;
}

.popover-item.is-logout:active {
  background: #fef2f2;
}

.popover-pop-enter-active,
.popover-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.popover-pop-enter-from,
.popover-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.95);
}

.search-drawer {
  max-width: 720px;
  margin: 0 auto;
  padding: 0.25rem 0.75rem 0.65rem;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-box-icon {
  position: absolute;
  left: 0.85rem;
  width: 18px;
  height: 18px;
  color: #64748b;
  pointer-events: none;
}

.search-box-input {
  width: 100%;
  min-height: 44px;
  padding: 0.55rem 2.5rem 0.55rem 2.5rem;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font-size: 16px;
  outline: none;
}

.search-box-input:focus {
  border-color: var(--brand-primary, #005792);
  background: #ffffff;
}

.search-clear-btn {
  position: absolute;
  right: 0.25rem;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 0.85rem;
  cursor: pointer;
}

.search-expand-enter-active,
.search-expand-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.search-expand-enter-from,
.search-expand-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
