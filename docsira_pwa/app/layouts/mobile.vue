<template>
  <div class="mobile-shell">
    <MobileHeader />

    <div v-if="!isOnline" class="offline-banner" role="status">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="offline-icon">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M8.288 15.038a5.25 5.25 0 0 1 7.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 0 1 1.06 0Z" />
      </svg>
      <span>Vous êtes actuellement en mode hors-ligne</span>
    </div>

    <main class="mobile-shell-main">
      <div class="mobile-shell-inner">
        <slot></slot>
      </div>
    </main>

    <MobileTabBar />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import MobileHeader from '../components/mobile/MobileHeader.vue';
import MobileTabBar from '../components/mobile/MobileTabBar.vue';
import { useNetworkStatus } from '../services/network';

const { isOnline } = useNetworkStatus();

onMounted(() => {
  if (!isOnline.value) return;
  const routesToPreload = [
    '/dashboard',
    '/dashboard/affairs',
    '/dashboard/Customer',
    '/dashboard/archives',
    '/dashboard/settings',
  ];
  for (const path of routesToPreload) {
    void preloadRouteComponents(path).catch(() => {});
  }
});
</script>

<style scoped>
.mobile-shell {
  min-height: 100dvh;
  width: 100%;
  background: var(--bg-app, #f4f6fa);
  display: flex;
  flex-direction: column;
}

.offline-banner {
  background: #fffbeb;
  border-bottom: 1px solid #fde68a;
  color: #92400e;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.45rem 0.85rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.offline-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.mobile-shell-main {
  flex: 1;
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
}

.mobile-shell-inner {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>

