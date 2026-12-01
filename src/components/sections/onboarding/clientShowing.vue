<template>
  <section class="on-boarding">
    <div class="content">
      <div class="client-preview animate-step" style="--step: 0">
        <div class="preview-heading">
          <div>
            <p class="eyebrow">Répertoire</p>
            <h2>Vos clients</h2>
          </div>
          <button type="button" class="add-client" aria-label="Ajouter un client">+</button>
        </div>

        <div class="search-preview" aria-hidden="true">
          <span class="search-icon">⌕</span>
          <span>Rechercher un client</span>
        </div>

        <ul class="client-list" aria-label="Exemples de clients">
          <li v-for="client in clients" :key="client.name" class="client-row">
            <span class="client-avatar" :class="client.color">{{ client.initials }}</span>
            <span class="client-info">
              <strong>{{ client.name }}</strong>
              <small>{{ client.category }}</small>
            </span>
            <span class="client-status">Actif</span>
          </li>
        </ul>

        <p class="preview-note">Un aperçu de votre répertoire dans Docsira</p>
      </div>

      <div class="text-frame">
        <div class="text-header">
          <h3 class="animate-step" style="--step: 1">Centraliser vos clients</h3>
          <p class="lead animate-step" style="--step: 2">
            Retrouvez les informations de vos clients et leurs dossiers au même endroit.
          </p>
        </div>

        <ul class="feature-list">
          <li
            v-for="(feature, index) in features"
            :key="feature.title"
            class="feature-item animate-step"
            :style="{ '--step': index + 3 }"
          >
            <span class="feature-check" aria-hidden="true">✓</span>
            <div>
              <h4>{{ feature.title }}</h4>
              <p>{{ feature.description }}</p>
            </div>
          </li>
        </ul>

        <div class="card-footer">
          <button class="btn-prev" type="button" @click="router.push('/onboarding/customer')">
            Précédent
          </button>
          <button class="btn-skip" type="button" @click="skipOnboarding">
            Passer les étapes
          </button>
          <button class="btn-continue" type="button" @click="router.push('/onboarding/affairs')">
            Continuer
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <OnBoardingProgress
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
import { useRouter } from 'vue-router';
import OnBoardingProgress from './OnBoardingProgress.vue';

const props = defineProps({
  step: { type: Number, default: 3 },
  totalSteps: { type: Number, default: 4 },
  stepLabels: {
    type: Array,
    default: () => ['Bienvenue', 'Collaborateurs', 'Clients', 'Dossiers']
  }
});

const router = useRouter();
const stepRoutes = [
  '/onboarding',
  '/onboarding/customer',
  '/onboarding/clients',
  '/onboarding/affairs'
];
const goToStep = (step) => router.push(stepRoutes[step - 1] || '/dashboard');
const skipOnboarding = () => router.push('/dashboard');

const clients = [
  { name: 'Atelier Horizon', category: 'Entreprise', initials: 'AH', color: 'blue' },
  { name: 'Maison des Arts', category: 'Association', initials: 'MA', color: 'violet' },
  { name: 'Camille Bernard', category: 'Particulier', initials: 'CB', color: 'green' }
];

const features = [
  {
    title: 'Ajouter vos clients',
    description: 'Créez une fiche dédiée pour chaque entreprise ou particulier.'
  },
  {
    title: 'Retrouver leurs informations',
    description: 'Consultez rapidement les coordonnées et les détails utiles.'
  },
  {
    title: 'Relier clients et dossiers',
    description: 'Accédez aux affaires associées depuis chaque fiche client.'
  }
];
</script>

<style scoped>
.on-boarding {
  --stagger-delay: 110ms;
  width: 100%;
  min-height: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: auto;
  padding: 1.5rem 2.25rem 1.75rem;
  background: var(--adn-white-color, #f8fafc);
}

.content {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  align-items: center;
  gap: 2.5rem;
  width: min(1200px, 100%);
  min-height: 100%;
  margin: 0 auto;
}

.client-preview {
  max-width: 470px;
  width: 100%;
  justify-self: center;
  padding: 1.5rem;
  box-sizing: border-box;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 20px 45px -15px rgba(12, 48, 108, 0.12);
}

.preview-heading,
.client-row,
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.eyebrow {
  margin: 0 0 0.2rem;
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.preview-heading h2 {
  margin: 0;
  color: #0f172a;
  font-size: 1.45rem;
}

.add-client {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 12px;
  background: var(--primary-color, #0c306c);
  color: white;
  font-size: 1.5rem;
}

.search-preview {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 1.25rem 0 0.75rem;
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #94a3b8;
  font-size: 0.85rem;
}

.search-icon {
  font-size: 1.3rem;
  line-height: 1;
}

.client-list {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.client-row {
  gap: 0.75rem;
  padding: 0.7rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.client-avatar {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
}

.client-avatar.blue { background: #dbeafe; color: #1d4ed8; }
.client-avatar.violet { background: #ede9fe; color: #6d28d9; }
.client-avatar.green { background: #d1fae5; color: #047857; }

.client-info {
  display: grid;
  flex: 1;
  gap: 0.15rem;
  min-width: 0;
}

.client-info strong {
  overflow: hidden;
  color: #1e293b;
  font-size: 0.88rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.client-info small {
  color: #64748b;
  font-size: 0.75rem;
}

.client-status {
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-size: 0.7rem;
  font-weight: 600;
}

.preview-note {
  margin: 1rem 0 0;
  color: #94a3b8;
  font-size: 0.72rem;
  text-align: center;
}

.text-frame {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.75rem 2rem;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 20px 45px -15px rgba(12, 48, 108, 0.08);
}

.text-header h3 {
  margin: 0 0 0.4rem;
  color: var(--primary-black-color, #0f172a);
  font-size: 1.3rem;
  font-weight: 600;
}

.lead {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
  line-height: 1.5;
}

.feature-list {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
}

.feature-check {
  display: grid;
  width: 26px;
  height: 26px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  background: #eff6ff;
  color: #2563eb;
  font-weight: 700;
}

.feature-item h4 {
  margin: 0 0 0.25rem;
  color: #1e293b;
  font-size: 0.9rem;
}

.feature-item p {
  margin: 0;
  color: #64748b;
  font-size: 0.8rem;
  line-height: 1.45;
}

.card-footer {
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.btn-prev,
.btn-skip,
.btn-continue {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  border: 0;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.btn-prev,
.btn-skip {
  background: #f1f5f9;
  color: var(--primary-color, #0c306c);
}

.btn-continue {
  background: var(--primary-color, #0c306c);
  color: #fff;
}

.btn-continue:hover {
  background: #16428b;
}

.animate-step {
  opacity: 0;
  animation: fade-slide-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: calc(var(--step, 0) * var(--stagger-delay));
}

@keyframes fade-slide-up {
  from { opacity: 0; transform: translateY(20px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@media (max-width: 960px) {
  .on-boarding { padding: 1.25rem; }
  .content { grid-template-columns: 1fr; gap: 1.25rem; }
  .client-preview { max-width: none; }
  .text-frame { padding: 1.4rem; }
}

@media (max-width: 520px) {
  .card-footer { flex-wrap: wrap; }
  .btn-prev, .btn-skip, .btn-continue { flex: 1 1 auto; }
}

@media (prefers-reduced-motion: reduce) {
  .animate-step {
    animation: none;
    opacity: 1;
  }
}
</style>
