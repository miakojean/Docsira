<template>
  <section class="on-boarding">

    <div class="content">
      <!-- Colonne Gauche : Hub Collaboratif Interactif (CustomUser) -->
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

          <!-- Carte Centrale : CustomUser -->
          <div class="center-user-card" :class="{ 'is-highlighted': activeIndex !== null }">
            <span class="verified-badge" title="Compte vérifié">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>

            <div class="center-avatar">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>

            <div class="center-title">CustomUser</div>
            <div class="center-subtitle">Collaborateur</div>

            <div class="skeleton-lines">
              <span class="line-long"></span>
              <span class="line-short"></span>
            </div>

            <div class="card-footer-status">
              <div class="seat-pill">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="check-mini">✓</span>
              </div>
              <span class="more-dots">•••</span>
            </div>
          </div>

          <!-- Nœuds périphériques : Rôles & Collaborateurs -->
          <div class="orbit-node node-tl" :class="{ 'node-active': activeIndex === 1 }">
            <div class="mini-avatar bg-indigo">AD</div>
            <span class="role-badge badge-admin">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Admin
            </span>
          </div>

          <div class="orbit-node node-tr" :class="{ 'node-active': activeIndex === 1 }">
            <div class="mini-avatar bg-purple">ED</div>
            <span class="role-badge badge-editor-purple">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              </svg>
              Éditeur
            </span>
          </div>

          <div class="orbit-node node-br" :class="{ 'node-active': activeIndex === 3 }">
            <div class="mini-avatar bg-emerald">CL</div>
            <span class="role-badge badge-editor-green">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              Actif
            </span>
          </div>

          <div class="orbit-node node-bl" :class="{ 'node-active': activeIndex === 1 }">
            <div class="mini-avatar bg-violet">LC</div>
            <span class="role-badge badge-reader">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Lecteur
            </span>
          </div>

          <!-- Badges utilitaires cardinaux -->
          <div class="utility-pin pin-top" :class="{ 'pin-active': activeIndex === 1 }" title="Permissions">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </div>

          <div class="utility-pin pin-right" :class="{ 'pin-active': activeIndex === 2 }" title="Historique d'activité">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>

          <div class="utility-pin pin-bottom" :class="{ 'pin-active': activeIndex === 0 }" title="Ajouter un collaborateur">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>

          <div class="utility-pin pin-left" :class="{ 'pin-active': activeIndex === 2 }" title="Suivi en temps réel">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Colonne Droite : Panneau éditorial structuré -->
      <div class="text-frame">
        <div class="text-header">
          <h3 class="animate-step" style="--step: 1">Gérer vos collaborateurs</h3>
          <p class="lead animate-step" style="--step: 2">
            Configurez les comptes, attribuez des rôles et collaborez efficacement.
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
            style="--step: 7"
            @click="router.push('/onboarding')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 15.75 3 12m0 0 3.75-3.75M3 12h18" />
            </svg>
            précédent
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
            style="--step: 7"
              @click="router.push('/onboarding/clients')"
          >
            Continuer
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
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
  step: { type: Number, default: 2 },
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
    title: 'Ajouter un collaborateur',
    text: "Enregistrez de nouveaux membres d'équipe en quelques secondes.",
    theme: 'theme-blue',
    paths: [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M19 8v6',
      'M22 11h-6'
    ],
    circle: { cx: 9, cy: 7, r: 4 }
  },
  {
    title: 'Définir les rôles & accès',
    text: 'Attribuez des rôles sur mesure (Admin, Collaborateur, etc.).',
    theme: 'theme-purple',
    paths: [
      'm15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4',
      'm21 2-9.6 9.6'
    ],
    circle: { cx: 7.5, cy: 15.5, r: 5.5 }
  },
  {
    title: "Suivre l'activité",
    text: 'Visualisez les actions et modifications en temps réel sur les dossiers.',
    theme: 'theme-green',
    paths: [
      'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8',
      'M3 3v5h5',
      'M12 7v5l4 2'
    ]
  },
  {
    title: 'Gérer les statuts & archivage',
    text: 'Activez ou désactivez des comptes pour libérer des sièges de licence.',
    theme: 'theme-amber',
    rect: { x: 2, y: 6, w: 20, h: 12, rx: 6 },
    circle: { cx: 16, cy: 12, r: 2 }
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

/* ---------- Fond animé ---------- */
.bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.blob {
  position: absolute;
  width: 38vmax;
  height: 38vmax;
  border-radius: 50%;
  filter: blur(85px);
  opacity: 0.35;
  will-change: transform;
}

@keyframes driftBlue {
  0%   { transform: translate(0, 0) scale(1); }
  100% { transform: translate(4vmax, 3vmax) scale(1.12); }
}

@keyframes driftGreen {
  0%   { transform: translate(0, 0) scale(1); }
  100% { transform: translate(-4vmax, -3vmax) scale(1.12); }
}

/* ---------- Zone Stepper ---------- */
.progress-header {
  width: 100%;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  max-width: 900px;
  margin: 0 auto;
  padding: 0.55rem 0.75rem;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #dbe3ee;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
}

.progress {
  width: 100%;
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

/* ---------- Colonne Gauche : Hub Collaboratif ---------- */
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

.center-user-card {
  position: relative;
  z-index: 3;
  width: 160px;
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

.center-user-card.is-highlighted {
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
  border-radius: 50%;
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
  font-size: 0.78rem;
  font-weight: 500;
  color: #64748b;
  margin-top: 0.15rem;
}

.skeleton-lines {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 0.8rem 0;
  padding: 0 0.35rem;
}

.skeleton-lines span {
  height: 5px;
  border-radius: 99px;
  background: #e2e8f0;
}

.skeleton-lines .line-long { width: 88%; }
.skeleton-lines .line-short { width: 62%; }

.card-footer-status {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.55rem;
  border-top: 1px solid #f1f5f9;
}

.seat-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #f1f5f9;
  padding: 3px 6px;
  border-radius: 99px;
}

.seat-pill .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #10b981;
}

.seat-pill .check-mini {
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
  color: #94a3b8;
  letter-spacing: 1px;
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

.node-tl { top: 40px; left: 28px; }
.node-tr { top: 40px; right: 28px; }
.node-br { bottom: 40px; right: 28px; }
.node-bl { bottom: 40px; left: 28px; }

.mini-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  border: 3px solid #ffffff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
}

.bg-indigo  { background: linear-gradient(135deg, #2563eb, #1d4ed8); }
.bg-purple  { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
.bg-emerald { background: linear-gradient(135deg, #10b981, #059669); }
.bg-violet  { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }

.role-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  border: 1px solid #e2e8f0;
  white-space: nowrap;
}

.badge-admin         { background: #2563eb; color: #ffffff; border-color: #2563eb; }
.badge-editor-purple { color: #6d28d9; border-color: #ddd6fe; background: #f5f3ff; }
.badge-editor-green  { color: #047857; border-color: #a7f3d0; background: #ecfdf5; }
.badge-reader        { color: #5b21b6; border-color: #ede9fe; background: #faf5ff; }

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

.btn-prev{
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  background: #f4f3f9;
  color: var(--primary-color);
  border-radius: 10px;
  padding: 0.75rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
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

@keyframes floatIdle {
  0%, 100% {
    transform: translateY(0);
    box-shadow: 0 4px 12px rgba(12, 48, 108, 0.16);
  }
  50% {
    transform: translateY(-5px);
    box-shadow: 0 10px 22px rgba(12, 48, 108, 0.26);
  }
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
  .blob { animation: none; }
  .animate-step,
  .btn-continue.animate-step {
    animation: none;
    opacity: 1;
  }
}
</style>