import { computed, onMounted, ref } from 'vue';

const DISMISS_STORAGE_KEY = 'docsira_pwa:install_dismissed_until';
const DISMISS_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 jours

const isInitialized = ref(false);
const isStandalone = ref(false);
const isIos = ref(false);
const isInAppBrowser = ref(false);
const isSecureContext = ref(true);
const isDismissed = ref(true);
const isReadyToShow = ref(false);
const isGuideSheetOpen = ref(false);

interface NativeBeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void> | void;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const fallbackDeferredPrompt = ref<NativeBeforeInstallPromptEvent | null>(null);

export function usePwaInstall() {
  const nuxtApp = useNuxtApp();
  const pwa = nuxtApp.$pwa;

  if (import.meta.client && !isInitialized.value) {
    isInitialized.value = true;

    const standaloneMatches =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    isStandalone.value = standaloneMatches || Boolean(pwa?.isPWAInstalled);
    isIos.value = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    isInAppBrowser.value = /FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|Messenger|; wv\)/i.test(
      window.navigator.userAgent
    );
    isSecureContext.value = window.isSecureContext;

    try {
      const untilRaw = localStorage.getItem(DISMISS_STORAGE_KEY);
      const until = untilRaw ? Number(untilRaw) : 0;
      isDismissed.value = Number.isFinite(until) && until > Date.now();
    } catch {
      isDismissed.value = false;
    }

    const mqStandalone = window.matchMedia('(display-mode: standalone)');
    mqStandalone.addEventListener('change', (e) => {
      if (e.matches) isStandalone.value = true;
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      fallbackDeferredPrompt.value = e as NativeBeforeInstallPromptEvent;
    });

    window.addEventListener('appinstalled', () => {
      isStandalone.value = true;
      fallbackDeferredPrompt.value = null;
      isGuideSheetOpen.value = false;
    });

    // Délai court pour une apparition discrète après l'ouverture de l'app
    window.setTimeout(() => {
      isReadyToShow.value = true;
    }, 2000);
  }

  onMounted(() => {
    if (pwa?.isPWAInstalled) {
      isStandalone.value = true;
    }
  });

  const canNativeInstall = computed(
    () => Boolean(fallbackDeferredPrompt.value) || Boolean(nuxtApp.$pwa?.showInstallPrompt)
  );

  const canShowDiscreetPrompt = computed(
    () =>
      isReadyToShow.value &&
      !isStandalone.value &&
      !isDismissed.value
  );

  function dismissBanner() {
    isDismissed.value = true;
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now() + DISMISS_DURATION_MS));
    } catch {
      // ignore storage errors
    }
  }

  async function triggerInstall() {
    if (isStandalone.value) return;

    // 1. Appel synchrone direct si beforeinstallprompt a été capturé après montage
    if (fallbackDeferredPrompt.value) {
      const promptEvent = fallbackDeferredPrompt.value;
      fallbackDeferredPrompt.value = null;
      await Promise.resolve(promptEvent.prompt());
      const choice = await promptEvent.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
      if (choice.outcome === 'accepted') {
        isStandalone.value = true;
      } else {
        dismissBanner();
      }
      return;
    }

    // 2. Prompt capturé tôt par @vite-pwa/nuxt (avant montage Vue)
    const livePwa = nuxtApp.$pwa;
    if (livePwa?.showInstallPrompt) {
      const choice = await livePwa.install().catch(() => undefined);
      if (choice?.outcome === 'accepted') {
        isStandalone.value = true;
      } else if (choice?.outcome === 'dismissed') {
        dismissBanner();
      }
      return;
    }

    // 3. iOS Safari, navigateur intégré (WhatsApp…) ou HTTP local : guide clair en BottomSheet
    isGuideSheetOpen.value = true;
  }

  function closeGuideSheet() {
    isGuideSheetOpen.value = false;
  }

  return {
    isStandalone,
    isIos,
    isInAppBrowser,
    isSecureContext,
    isDismissed,
    isGuideSheetOpen,
    canNativeInstall,
    canShowDiscreetPrompt,
    triggerInstall,
    dismissBanner,
    closeGuideSheet,
  };
}

