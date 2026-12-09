<template>
  <nav class="mobile-tab-bar" aria-label="Navigation principale">
    <div class="tab-bar-grid">
      <button
        type="button"
        class="tab-item"
        data-tour="nav-dashboard"
        :class="{ active: route.path === '/dashboard' || route.path === '/dashboard/' }"
        @click="navigateTo('/dashboard')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="tab-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
        <span class="tab-label">Accueil</span>
      </button>

      <button
        type="button"
        class="tab-item"
        data-tour="nav-workspace"
        :class="{ active: route.path.includes('/dashboard/affairs') }"
        @click="navigateTo('/dashboard/affairs')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="tab-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
        <span class="tab-label">Dossiers</span>
      </button>

      <button
        type="button"
        class="tab-item"
        data-tour="nav-customers"
        :class="{ active: route.path === '/dashboard/Customer' || route.path === '/dashboard/Customer/' }"
        @click="navigateTo('/dashboard/Customer')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="tab-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
        <span class="tab-label">Clients</span>
      </button>

      <button
        type="button"
        class="tab-item"
        data-tour="nav-archives"
        :class="{ active: route.path.toLowerCase().includes('/dashboard/archives') }"
        @click="navigateTo('/dashboard/archives')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="tab-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
        </svg>
        <span class="tab-label">Archivage</span>
      </button>

      <button
        type="button"
        class="tab-item"
        data-tour="nav-menu"
        :class="{ active: isMenuRouteActive || isMenuOpen }"
        @click="isMenuOpen = true"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="tab-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
        </svg>
        <span class="tab-label">Menu</span>
      </button>
    </div>

    <BottomSheet
      :isOpen="isMenuOpen"
      title="Menu DocSira"
      subtitle="Espaces complémentaires et compte"
      @close="isMenuOpen = false"
    >
      <div class="menu-sheet-content">
        <button type="button" class="user-summary-card" @click="navigateFromSheet('/dashboard/settings')">
          <div class="user-summary-avatar">{{ userInitials }}</div>
          <div class="user-summary-copy">
            <strong class="user-summary-name">{{ fullUserName }}</strong>
            <span class="user-summary-meta">{{ authStore.user?.email || roleLabel }}</span>
          </div>
          <span class="user-summary-badge">{{ roleLabel }}</span>
        </button>

        <div class="menu-links-list">
          <button
            type="button"
            class="menu-sheet-btn"
            data-tour="settings-nav-collaborators"
            @click="navigateFromSheet('/dashboard/settings/collaborators')"
          >
            <span class="menu-btn-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-svg">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
              </svg>
              <span>Collaborateurs</span>
            </span>
            <span class="chevron">›</span>
          </button>

          <button
            type="button"
            class="menu-sheet-btn"
            data-tour="nav-settings"
            @click="navigateFromSheet('/dashboard/settings')"
          >
            <span class="menu-btn-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-svg">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
              <span>Paramètres</span>
            </span>
            <span class="chevron">›</span>
          </button>

          <button
            type="button"
            class="menu-sheet-btn"
            data-tour="nav-support"
            @click="navigateFromSheet('/dashboard/support')"
          >
            <span class="menu-btn-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-svg">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
              </svg>
              <span>Support & Tutoriels</span>
            </span>
            <span class="chevron">›</span>
          </button>

          <button
            type="button"
            class="menu-sheet-btn"
            data-tour="nav-trash"
            @click="navigateFromSheet('/dashboard/Customer/trash')"
          >
            <span class="menu-btn-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-svg">
                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
              <span>Corbeille</span>
            </span>
            <span class="chevron">›</span>
          </button>

          <button
            v-if="!isStandalone"
            type="button"
            class="menu-sheet-btn"
            @click="handleInstallFromMenu"
          >
            <span class="menu-btn-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-svg">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>Installer sur l'écran d'accueil</span>
            </span>
            <span class="chevron">›</span>
          </button>

          <button type="button" class="menu-sheet-btn is-logout" @click="handleLogout">
            <span class="menu-btn-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-svg">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
              </svg>
              <span>Déconnexion</span>
            </span>
          </button>
        </div>
      </div>
    </BottomSheet>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/authStore';
import { usePwaInstall } from '../../composables/usePwaInstall';
import BottomSheet from './BottomSheet.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { isStandalone, triggerInstall } = usePwaInstall();

const isMenuOpen = ref(false);

const isMenuRouteActive = computed(() =>
  route.path.includes('/dashboard/settings') ||
  route.path.includes('/dashboard/collaborators') ||
  route.path.includes('/dashboard/support') ||
  route.path.includes('/dashboard/Customer/trash')
);

const fullUserName = computed(() => {
  const first = authStore.user?.first_name?.trim() || '';
  const last = authStore.user?.last_name?.trim() || '';
  return `${first} ${last}`.trim() || authStore.user?.username || 'Mon compte';
});

const userInitials = computed(() => {
  const parts = fullUserName.value.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return ((parts[0]?.charAt(0) ?? '') + (parts[1]?.charAt(0) ?? '')).toUpperCase() || 'DS';
  }
  return fullUserName.value.slice(0, 2).toUpperCase() || 'DS';
});

const roleLabel = computed(() => {
  if (authStore.userRole === 'owner') return 'Propriétaire';
  if (authStore.userRole === 'admin') return 'Admin';
  if (authStore.userRole === 'viewer') return 'Lecteur';
  return 'Collaborateur';
});

function navigateTo(path: string) {
  void router.push(path);
}

function navigateFromSheet(path: string) {
  isMenuOpen.value = false;
  void router.push(path);
}

async function handleInstallFromMenu() {
  isMenuOpen.value = false;
  await triggerInstall();
}

async function handleLogout() {
  isMenuOpen.value = false;
  await authStore.Logout();
}
</script>

<style scoped>
.mobile-tab-bar {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 80;
  max-width: 440px;
  margin: 0 auto;
  height: 62px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(22px) saturate(180%);
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.78);
  box-shadow:
    0 12px 32px rgba(0, 41, 69, 0.15),
    0 2px 8px rgba(15, 23, 42, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.tab-bar-grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center;
  gap: 3px;
  padding: 0;
}

.tab-item {
  border: none;
  background: transparent;
  height: 52px;
  padding: 0.25rem 0.15rem;
  min-height: 48px;
  border-radius: 999px;
  color: #64748b;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease;
}

.tab-item:active {
  transform: scale(0.95);
}

.tab-item.active {
  color: var(--brand-primary, #005792);
  background: rgba(0, 87, 146, 0.12);
  box-shadow: 0 2px 8px rgba(0, 87, 146, 0.08);
}

.tab-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.tab-label {
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.menu-sheet-content {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.user-summary-card {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 0.9rem;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  text-align: left;
}

.user-summary-avatar {
  width: 42px;
  height: 42px;
  border-radius: 999px;
  background: linear-gradient(135deg, #002945, #005792);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-summary-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.user-summary-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-summary-meta {
  font-size: 0.76rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-summary-badge {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--brand-primary, #005792);
  background: #eff6ff;
  border: 1px solid #dbeafe;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  flex-shrink: 0;
}

.menu-links-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.menu-sheet-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 0.95rem;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.92rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: transform 0.14s ease, background-color 0.14s ease;
}

.menu-sheet-btn:active {
  transform: scale(0.98);
  background: #f8fafc;
}

.menu-btn-left {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.menu-svg {
  width: 20px;
  height: 20px;
  color: var(--brand-primary, #005792);
}

.chevron {
  font-size: 1.15rem;
  color: #94a3b8;
  line-height: 1;
}

.menu-sheet-btn.is-logout {
  margin-top: 0.25rem;
  color: #dc2626;
  background: #fef2f2;
  border-color: #fecaca;
}

.menu-sheet-btn.is-logout .menu-svg {
  color: #dc2626;
}
</style>

