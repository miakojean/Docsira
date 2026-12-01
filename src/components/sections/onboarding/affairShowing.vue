<template>
  <section class="on-boarding">

    <div class="content">
      <!-- Colonne Gauche : Hub Interactif des Dossiers & Moteur SIRA -->
      <div class="visual-hub animate-step" style="--step: 0" aria-hidden="true">
        <div class="hub-orbit-container">
          <!-- Anneaux concentriques en pointillés -->
          <svg class="orbit-rings" viewBox="0 0 420 420" fill="none">
            <circle cx="210" cy="210" r="175" stroke="#cbd5e1" stroke-width="1.25" stroke-dasharray="4 4" />
            <circle cx="210" cy="210" r="125" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3" />
            <!-- Axes cardinaux -->
            <line x1="210" y1="35" x2="210" y2="115" stroke="#cbd5e1" stroke-width="1.25" stroke-dasharray="3 3" />
            <line x1="210" y1="305" x2="210" y2="385" stroke="#cbd5e1" stroke-width="1.25" stroke-dasharray="3 3" />
            <line x1="35" y1="210" x2="115" y2="210" stroke="#cbd5e1" stroke-width="1.25" stroke-dasharray="3 3" />
            <line x1="305" y1="210" x2="385" y2="210" stroke="#cbd5e1" stroke-width="1.25" stroke-dasharray="3 3" />
          </svg>

          <!-- Carte Centrale : Dossier / Affair -->
          <div class="center-affair-card" :class="{ 'is-highlighted': activeIndex !== null }">
            <span class="verified-badge" title="Suivi SIRA actif">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>

            <div class="center-avatar">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                <path d="M2 10h20" />
              </svg>
            </div>

            <div class="center-title">Dossier SIRA</div>
            <div class="center-subtitle">CONST-2026-001</div>

            <!-- Jauge de progression SIRA -->
            <div class="sira-meter">
              <div class="sira-meter-header">
                <span>Avancement</span>
                <span class="sira-percent">90%</span>
              </div>
              <div class="sira-track">
                <div class="sira-fill"></div>
              </div>
            </div>

            <div class="card-footer-status">
              <div class="milestone-pill" title="5 jalons SIRA">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="check-mini">✓</span>
              </div>
              <span class="more-dots">v4</span>
            </div>
          </div>

          <!-- Nœuds périphériques : Jalons SIRA du Dossier -->
          <div class="orbit-node node-tl" :class="{ 'node-active': activeIndex === 1 }">
            <div class="mini-avatar bg-indigo">45%</div>
            <span class="stage-badge badge-id">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="2" />
                <path d="M15 8h2" />
                <path d="M15 12h2" />
              </svg>
              Identification
            </span>
          </div>

          <div class="orbit-node node-tr" :class="{ 'node-active': activeIndex === 1 }">
            <div class="mini-avatar bg-purple">60%</div>
            <span class="stage-badge badge-const">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              Constitution
            </span>
          </div>

          <div class="orbit-node node-br" :class="{ 'node-active': activeIndex === 1 }">
            <div class="mini-avatar bg-emerald">90%</div>
            <span class="stage-badge badge-livrable">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Livrables
            </span>
          </div>

          <div class="orbit-node node-bl" :class="{ 'node-active': activeIndex === 3 }">
            <div class="mini-avatar bg-violet">100%</div>
            <span class="stage-badge badge-cloture">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              Clôture
            </span>
          </div>

          <!-- Badges utilitaires cardinaux -->
          <div class="utility-pin pin-top" :class="{ 'pin-active': activeIndex === 1 }" title="Procédures (75%)">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>

          <div class="utility-pin pin-right" :class="{ 'pin-active': activeIndex === 2 }" title="Versionnage du dossier">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>

          <div class="utility-pin pin-bottom" :class="{ 'pin-active': activeIndex === 0 }" title="Créer un dossier">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
              <line x1="12" y1="10" x2="12" y2="16" />
              <line x1="9" y1="13" x2="15" y2="13" />
            </svg>
          </div>

          <div class="utility-pin pin-left" :class="{ 'pin-active': activeIndex === 2 }" title="Pièces & Documents">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Colonne Droite : Panneau éditorial structuré -->
      <div class="text-frame">
        <div class="text-header">
          <h3 class="animate-step" style="--step: 1">Piloter vos dossiers & affaires</h3>
          <p class="lead animate-step" style="--step: 2">
            Structurez vos missions juridiques et comptables avec le suivi automatisé SIRA.
          </p>
        </div>

        <ul class="feature-list">
          <li
            v-for="(feature, i) in features"
            :key="feature.title"
            class="feature-item animate-step"
            :style="{ '--step': i + 3 }"
            @mouseenter="activeIndex = i"
            @mouseleave="activeIndex = null"
          >
            <span class="feature-icon" :class="feature.theme" aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path v-for="d in feature.paths" :key="d" :d="d" />
                <circle v-if="feature.circle" :cx="feature.circle.cx" :cy="feature.circle.cy" :r="feature.circle.r" />
                <rect v-if="feature.rect" :x="feature.rect.x" :y="feature.rect.y" :width="feature.rect.w" :height="feature.rect.h" :rx="feature.rect.rx" />
              </svg>
            </span>
            <div class="feature-copy">
              <h4>{{ feature.title }}</h4>
              <p>{{ feature.text }}</p>
            </div>
          </li>
        </ul>

        <div class="card-footer">
          <button
            class="btn-prev animate-step"
            style="--step: 0"
            @click="router.back()"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 15.75 3 12m0 0 3.75-3.75M3 12h18" />
            </svg>
            Précédent
          </button>

            <button
              class="btn-prev animate-step"
              style="--step: 0"
              type="button"
              @click="skipOnboarding"
            >
              Passer les étapes
            </button>

          <button
            class="btn-continue animate-step"
            style="--step: 0"
              @click="router.push('/dashboard')"
          >
              Terminer
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m5 12 4 4L19 6" />
            </svg>
          </button>
        </div>
        <on-boarding-progress
            :current="step"
            :total="totalSteps"
            :labels="stepLabels"
            @select="goToStep"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import OnBoardingProgress from './OnBoardingProgress.vue';

const props = defineProps({
  step: { type: Number, default: 4 },
  totalSteps: { type: Number, default: 4 },
  stepLabels: {
    type: Array,
    default: () => ['Bienvenue', 'Collaborateurs', 'Clients', 'Dossiers']
  }
});

const emit = defineEmits(['continue', 'go-to']);

const router = useRouter();
const stepRoutes = [
  '/onboarding',
  '/onboarding/customer',
  '/onboarding/clients',
  '/onboarding/affairs'
];
const goToStep = (step) => router.push(stepRoutes[step - 1] || '/dashboard');
const skipOnboarding = () => router.push('/dashboard');

const activeIndex = ref(null);

const features = ref([
  {
    title: 'Créer & référencer un dossier',
    text: 'Générez automatiquement une référence unique selon le domaine (Constitution, Comptabilité, Fiscalité, Contentieux).',
    theme: 'theme-blue',
    paths: [
      'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
      'M12 10v6',
      'M9 13h6'
    ]
  },
  {
    title: 'Suivre la progression avec SIRA',
    text: 'Avancement calculé par jalons : Identification (45%), Constitution (60%), Procédures (75%) et Livrables (90%).',
    theme: 'theme-purple',
    paths: [
      'M3 3v16a2 2 0 0 0 2 2h16',
      'm19 9-5 5-4-4-3 3'
    ]
  },
  {
    title: 'Historique & versionnage automatique',
    text: 'Chaque ajout ou mise à jour de pièce enregistre une version horodatée pour une traçabilité complète.',
    theme: 'theme-green',
    paths: [
      'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8',
      'M3 3v5h5',
      'M12 7v5l4 2'
    ]
  },
  {
    title: 'Clôturer & archiver à 100%',
    text: 'Finalisez le dossier une fois la mission achevée et conservez l’ensemble des documents classés.',
    theme: 'theme-amber',
    paths: [
      'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
      'm9 13 2 2 4-4'
    ]
  }
]);
</script>

<style scoped>
.on-boarding {
  --stagger-delay: 110ms;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 1.25rem;
  min-height: 100%;
  height: 100%;
  width: 100%;
  isolation: isolate;
  background: var(--adn-white-color, #f8fafc);
  padding: 1.5rem 2.25rem 1.75rem;
  box-sizing: border-box;
  overflow-x: hidden;
  overflow-y: auto;
}

.on-boarding > *:not(.bg) {
  position: relative;
  z-index: 1;
}

/* ---------- Grille Principale ---------- */
.content {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  align-items: center;
  gap: 2.5rem;
  max-width: 1200px;
  width: 100%;
  margin: auto;
  min-height: 0;
}

/* ---------- Colonne Gauche : Hub Dossiers & SIRA ---------- */
.visual-hub {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.hub-orbit-container {
  position: relative;
  width: 400px;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.orbit-rings {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.center-affair-card {
  position: relative;
  z-index: 3;
  width: 168px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 1.2rem 1rem 0.9rem;
  box-shadow: 0 18px 36px -10px rgba(12, 48, 108, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
}

.center-affair-card.is-highlighted {
  transform: scale(1.03);
  box-shadow: 0 22px 42px -10px rgba(12, 48, 108, 0.18);
}

.verified-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #e0f2fe;
  color: #0284c7;
  display: grid;
  place-items: center;
}

.center-avatar {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  color: var(--primary-color, #0c306c);
  display: grid;
  place-items: center;
  margin-bottom: 0.6rem;
  border: 3px solid #ffffff;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.18);
}

.center-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--primary-black-color, #0f172a);
  line-height: 1.2;
}

.center-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
  margin-top: 0.18rem;
  letter-spacing: 0.02em;
}

/* Mini barre de progression SIRA */
.sira-meter {
  width: 100%;
  margin: 0.75rem 0;
  padding: 0 0.25rem;
  box-sizing: border-box;
}

.sira-meter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.66rem;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 4px;
}

.sira-percent {
  color: #059669;
  font-weight: 700;
}

.sira-track {
  width: 100%;
  height: 6px;
  border-radius: 99px;
  background: #e2e8f0;
  overflow: hidden;
}

.sira-fill {
  width: 90%;
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #2563eb 0%, #10b981 100%);
}

.card-footer-status {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.55rem;
  border-top: 1px solid #f1f5f9;
}

.milestone-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #f1f5f9;
  padding: 3px 6px;
  border-radius: 99px;
}

.milestone-pill .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #10b981;
}

.milestone-pill .check-mini {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #10b981;
  color: #ffffff;
  font-size: 9px;
  font-weight: 700;
  display: grid;
  place-items: center;
  margin-left: 2px;
}

.more-dots {
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
  background: #f1f5f9;
  padding: 1px 6px;
  border-radius: 6px;
}

/* Nœuds orbitaux */
.orbit-node {
  position: absolute;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.orbit-node.node-active {
  transform: scale(1.12);
}

.node-tl { top: 40px; left: 22px; }
.node-tr { top: 40px; right: 22px; }
.node-br { bottom: 40px; right: 26px; }
.node-bl { bottom: 40px; left: 26px; }

.mini-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  border: 3px solid #ffffff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
}

.bg-indigo  { background: linear-gradient(135deg, #2563eb, #1d4ed8); }
.bg-purple  { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
.bg-emerald { background: linear-gradient(135deg, #10b981, #059669); }
.bg-violet  { background: linear-gradient(135deg, #f59e0b, #d97706); }

.stage-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  border: 1px solid #e2e8f0;
  white-space: nowrap;
}

.badge-id       { background: #2563eb; color: #ffffff; border-color: #2563eb; }
.badge-const    { color: #6d28d9; border-color: #ddd6fe; background: #f5f3ff; }
.badge-livrable { color: #047857; border-color: #a7f3d0; background: #ecfdf5; }
.badge-cloture  { color: #b45309; border-color: #fde68a; background: #fffbeb; }

/* Pins utilitaires cardinaux */
.utility-pin {
  position: absolute;
  z-index: 3;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #1e293b;
  color: #ffffff;
  display: grid;
  place-items: center;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.16);
  border: 2.5px solid #ffffff;
  transition: transform 0.25s ease, background-color 0.25s ease;
}

.utility-pin.pin-active {
  background: var(--primary-color, #0c306c);
}

.pin-top    { top: 16px; left: 50%; transform: translateX(-50%); }
.pin-bottom { bottom: 16px; left: 50%; transform: translateX(-50%); }
.pin-left   { left: 16px; top: 50%; transform: translateY(-50%); }
.pin-right  { right: 16px; top: 50%; transform: translateY(-50%); }

.pin-top.pin-active    { transform: translateX(-50%) scale(1.18); }
.pin-bottom.pin-active { transform: translateX(-50%) scale(1.18); }
.pin-left.pin-active   { transform: translateY(-50%) scale(1.18); }
.pin-right.pin-active  { transform: translateY(-50%) scale(1.18); }

/* ---------- Colonne Droite : Panneau Éditorial ---------- */
.text-frame {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: rgb(255, 255, 255);
  backdrop-filter: blur(14px);
  border-radius: 22px;
  padding: 1.75rem 2rem;
  box-shadow: 0 20px 45px -15px rgba(12, 48, 108, 0.08);
}

.text-header h3 {
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--primary-black-color, #0f172a);
  margin: 0 0 0.4rem 0;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.text-header .lead {
  font-size: 0.8rem;
  font-weight: 400;
  color: #475569;
  margin: 0 0 1.15rem 0;
  line-height: 1.45;
}

.feature-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 0.95rem;
  padding: 0.72rem 0.6rem;
  border-top: 1px solid #e2e8f0;
  border-radius: 10px;
  transition: background-color 0.2s ease;
  cursor: default;
}

.feature-item:last-child {
  border-bottom: 1px solid #e2e8f0;
}

.feature-item:hover {
  background-color: rgba(241, 245, 249, 0.75);
}

.feature-icon {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  transition: transform 0.2s ease;
}

.feature-item:hover .feature-icon {
  transform: scale(1.06);
}

.theme-blue   { background: #e0f2fe; color: #0284c7; }
.theme-purple { background: #f3e8ff; color: #7e22ce; }
.theme-green  { background: #dcfce7; color: #15803d; }
.theme-amber  { background: #ffedd5; color: #c2410c; }

.feature-copy h4 {
  margin: 0 0 0.15rem 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--primary-black-color, #0f172a);
}

.feature-copy p {
  margin: 0;
  font-size: 0.7rem;
  line-height: 1.4;
  color: #64748b;
}

/* ---------- Footer & CTA ---------- */
.card-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.25rem;
}

.btn-prev {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  background: #f4f3f9;
  color: var(--primary-color, #0c306c);
  border: none;
  border-radius: 10px;
  padding: 0.75rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-prev:hover {
  background: #e8e6f3;
}

.btn-continue {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  background-color: var(--primary-color, #0c306c);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 0.75rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-continue svg {
  transition: transform 0.2s ease;
}

.btn-continue:hover {
  background-color: #16428b;
  animation-play-state: paused;
}

.btn-continue:hover svg {
  transform: translateX(4px);
}

.btn-continue:focus-visible {
  outline: 2px solid var(--primary-color, #0c306c);
  outline-offset: 3px;
}

.animate-step {
  opacity: 0;
  animation: fadeSlideUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: calc(var(--step, 0) * var(--stagger-delay));
}

@keyframes fadeSlideUp {
  0% {
    opacity: 0;
    transform: translateY(20px) scale(0.985);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .on-boarding {
    padding: 1.25rem;
  }

  .content {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .hub-orbit-container {
    transform: scale(0.8);
    margin: -2.25rem 0;
  }

  .text-frame {
    padding: 1.4rem;
  }

  .text-header h3 {
    font-size: 1.55rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .animate-step {
    animation: none;
    opacity: 1;
  }
}
</style>