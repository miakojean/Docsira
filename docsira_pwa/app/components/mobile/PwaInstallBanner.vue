<template>
  <Transition name="discreet-pop">
    <div
      v-if="shouldShow"
      class="discreet-install-wrap"
      :class="{ 'discreet-install-wrap--auth': isAuthPage }"
      role="region"
      aria-label="Installer DocSira sur l'écran d'accueil"
    >
      <div
        role="button"
        tabindex="0"
        class="discreet-install-pill"
        @click="triggerInstall"
        @keydown.enter.prevent="triggerInstall"
        @keydown.space.prevent="triggerInstall"
      >
        <img :src="logoUrl" alt="" class="pill-logo" />
        <span class="pill-text">Installer DocSira sur l'écran d'accueil</span>
        <span class="pill-action-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="pill-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
        </span>
        <button
          type="button"
          class="pill-close-btn"
          aria-label="Masquer le message d'installation"
          @click.stop="dismissBanner"
        >
          ✕
        </button>
      </div>
    </div>
  </Transition>

  <BottomSheet
    :isOpen="isGuideSheetOpen"
    title="Ajouter à l'écran d'accueil"
    subtitle="Installez DocSira comme une application sur votre téléphone"
    @close="closeGuideSheet"
  >
    <div v-if="isIos" class="guide-steps">
      <div class="guide-step">
        <span class="step-num">1</span>
        <div class="step-copy">
          <strong>Touchez le bouton Partager</strong>
          <span>L'icône carré avec une flèche vers le haut dans la barre de Safari.</span>
        </div>
      </div>

      <div class="guide-step">
        <span class="step-num">2</span>
        <div class="step-copy">
          <strong>Choisissez « Sur l'écran d'accueil »</strong>
          <span>Faites défiler le menu puis touchez « Ajouter » en haut à droite.</span>
        </div>
      </div>

      <button type="button" class="guide-done-btn" @click="closeGuideSheet">
        Compris
      </button>
    </div>

    <div v-else class="guide-steps">
      <div v-if="isInAppBrowser" class="guide-notice">
        <strong>Navigateur intégré détecté</strong>
        <span>
          L'installation directe est bloquée dans les navigateurs intégrés (WhatsApp, Messenger, Instagram…). Touchez <strong>⋮</strong> en haut à droite puis <strong>« Ouvrir dans Chrome »</strong>.
        </span>
      </div>

      <div v-else-if="!isSecureContext" class="guide-notice">
        <strong>Connexion locale HTTP détectée</strong>
        <span>
          Android impose le <strong>HTTPS</strong> (ou <code>localhost</code> via câble USB) pour afficher la fenêtre d'installation automatique en 1 clic. En attendant, vous pouvez l'ajouter manuellement :
        </span>
      </div>

      <div class="guide-step">
        <span class="step-num">1</span>
        <div class="step-copy">
          <strong>Ouvrez le menu du navigateur (⋮)</strong>
          <span>En haut à droite de Chrome, Edge ou Samsung Internet.</span>
        </div>
      </div>

      <div class="guide-step">
        <span class="step-num">2</span>
        <div class="step-copy">
          <strong>Sélectionnez « Installer l'application »</strong>
          <span>Ou « Ajouter à l'écran d'accueil » pour lancer DocSira en plein écran.</span>
        </div>
      </div>

      <button type="button" class="guide-done-btn" @click="closeGuideSheet">
        Compris
      </button>
    </div>
  </BottomSheet>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import BottomSheet from './BottomSheet.vue';
import { usePwaInstall } from '../../composables/usePwaInstall';
import logoUrl from '../../assets/assets/svg/LOGO2.svg';

const PUBLIC_AUTH_PATHS = new Set(['/', '/login', '/register', '/auth-code']);

const route = useRoute();
const isMobileScreen = ref(false);
let mqListener: ((e: MediaQueryListEvent) => void) | null = null;
let mqObj: MediaQueryList | null = null;

const {
  isIos,
  isInAppBrowser,
  isSecureContext,
  isGuideSheetOpen,
  canShowDiscreetPrompt,
  triggerInstall,
  dismissBanner,
  closeGuideSheet,
} = usePwaInstall();

const isAuthPage = computed(() => PUBLIC_AUTH_PATHS.has(route.path));

const shouldShow = computed(() => {
  if (!isMobileScreen.value || !canShowDiscreetPrompt.value) return false;
  return true;
});

onMounted(() => {
  if (typeof window === 'undefined') return;
  mqObj = window.matchMedia('(max-width: 1023px)');
  isMobileScreen.value = mqObj.matches;
  mqListener = (e: MediaQueryListEvent) => {
    isMobileScreen.value = e.matches;
  };
  mqObj.addEventListener('change', mqListener);
});

onUnmounted(() => {
  if (mqObj && mqListener) {
    mqObj.removeEventListener('change', mqListener);
  }
});
</script>

<style scoped>
.discreet-install-wrap {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: calc(84px + env(safe-area-inset-bottom, 0px));
  z-index: 90;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.discreet-install-wrap--auth {
  bottom: calc(18px + env(safe-area-inset-bottom, 0px));
}

.discreet-install-pill {
  pointer-events: auto;
  max-width: 348px;
  width: auto;
  min-height: 44px;
  padding: 0.4rem 0.45rem 0.4rem 0.65rem;
  border-radius: 999px;
  background: rgba(0, 41, 69, 0.9);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 10px 26px rgba(0, 41, 69, 0.28);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: transform 0.14s ease, opacity 0.14s ease;
  -webkit-tap-highlight-color: transparent;
}

.discreet-install-pill:active {
  transform: scale(0.97);
}

.pill-logo {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: #ffffff;
  padding: 3px;
  object-fit: contain;
  flex-shrink: 0;
}

.pill-text {
  font-size: 0.77rem;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pill-action-icon {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pill-svg {
  width: 14px;
  height: 14px;
  color: #ffffff;
}

.pill-close-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.pill-close-btn:active {
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

.discreet-pop-enter-active,
.discreet-pop-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.discreet-pop-enter-from,
.discreet-pop-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.96);
}

.guide-steps {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.guide-notice {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.7rem 0.85rem;
  border-radius: 12px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
}

.guide-notice strong {
  font-size: 0.82rem;
  font-weight: 700;
}

.guide-notice span {
  font-size: 0.75rem;
  line-height: 1.4;
}

.guide-notice code {
  font-size: 0.72rem;
  background: rgba(146, 64, 14, 0.1);
  padding: 0.05rem 0.3rem;
  border-radius: 4px;
}

.guide-step {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem 0.85rem;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.step-num {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--brand-primary, #005792);
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-copy {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.step-copy strong {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
}

.step-copy span {
  font-size: 0.78rem;
  color: #64748b;
  line-height: 1.35;
}

.guide-done-btn {
  width: 100%;
  min-height: 46px;
  border: none;
  border-radius: 12px;
  background: var(--brand-primary, #005792);
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}
</style>
