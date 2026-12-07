<template>
  <Transition name="install-slide">
    <div v-if="shouldShow" class="install-banner" role="region" aria-label="Installer DocSira">
      <div class="install-left">
        <img :src="logoUrl" alt="DocSira" class="install-logo" />
        <div class="install-copy">
          <strong class="install-title">Installer DocSira</strong>
          <span v-if="isIosFallback" class="install-sub">
            Touchez Partager puis « Sur l'écran d'accueil »
          </span>
          <span v-else class="install-sub">
            Accès rapide plein écran depuis votre téléphone
          </span>
        </div>
      </div>

      <div class="install-actions">
        <button
          v-if="!isIosFallback"
          type="button"
          class="install-btn"
          @click="triggerInstall"
        >
          Installer
        </button>
        <button
          type="button"
          class="dismiss-btn"
          aria-label="Masquer la bannière"
          @click="dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import logoUrl from '../../assets/assets/svg/LOGO2.svg';

const STORAGE_KEY = 'docsira_pwa:install_dismissed';
const PUBLIC_AUTH_PATHS = new Set(['/', '/login', '/register', '/auth-code']);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const route = useRoute();
const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null);
const isDismissed = ref(true);
const isStandalone = ref(false);
const isMobileScreen = ref(false);
const isIos = ref(false);

const isIosFallback = computed(() => isIos.value && !deferredPrompt.value);

const shouldShow = computed(() => {
  if (!isMobileScreen.value || isStandalone.value || isDismissed.value) return false;
  if (PUBLIC_AUTH_PATHS.has(route.path)) return false;
  return Boolean(deferredPrompt.value) || isIos.value;
});

function handleBeforeInstallPrompt(event: Event) {
  event.preventDefault();
  deferredPrompt.value = event as BeforeInstallPromptEvent;
}

function handleAppInstalled() {
  deferredPrompt.value = null;
  isStandalone.value = true;
}

async function triggerInstall() {
  if (!deferredPrompt.value) return;
  await deferredPrompt.value.prompt();
  const choice = await deferredPrompt.value.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
  if (choice.outcome === 'accepted') {
    deferredPrompt.value = null;
  } else {
    dismiss();
  }
}

function dismiss() {
  isDismissed.value = true;
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return;
  isDismissed.value = localStorage.getItem(STORAGE_KEY) === '1';
  isStandalone.value =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  const mq = window.matchMedia('(max-width: 1023px)');
  isMobileScreen.value = mq.matches;
  mq.addEventListener('change', (e) => {
    isMobileScreen.value = e.matches;
  });
  isIos.value = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleAppInstalled);
});

onUnmounted(() => {
  if (typeof window === 'undefined') return;
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.removeEventListener('appinstalled', handleAppInstalled);
});
</script>

<style scoped>
.install-banner {
  position: fixed;
  left: 0.75rem;
  right: 0.75rem;
  bottom: calc(86px + env(safe-area-inset-bottom, 0px));
  z-index: 98;
  background: #002945;
  color: #ffffff;
  border-radius: 16px;
  padding: 0.65rem 0.85rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  box-shadow: 0 12px 28px rgba(0, 41, 69, 0.32);
}

.install-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.install-logo {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #ffffff;
  padding: 4px;
  object-fit: contain;
  flex-shrink: 0;
}

.install-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.install-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #ffffff;
}

.install-sub {
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.82);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.install-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.install-btn {
  padding: 0.42rem 0.8rem;
  border-radius: 10px;
  border: none;
  background: #ffffff;
  color: #005792;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.dismiss-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 999px;
  border: none;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.install-slide-enter-active,
.install-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.install-slide-enter-from,
.install-slide-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>

