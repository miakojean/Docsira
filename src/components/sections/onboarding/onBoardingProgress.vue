<template>
  <nav class="tour-progress" aria-label="Progression de la visite guidée">
    <ol class="stepper">
      <li
        v-for="(stepItem, index) in computedSteps"
        :key="stepItem.number"
        class="step-item"
        :class="{
          done: stepItem.number < current,
          active: stepItem.number === current,
          upcoming: stepItem.number > current
        }"
      >
        <button
          type="button"
          class="step-btn"
          :disabled="stepItem.number > current || !clickable"
          :aria-label="`Aller à l'étape ${stepItem.number} sur ${computedSteps.length} : ${stepItem.label}`"
          :aria-current="stepItem.number === current ? 'step' : undefined"
          @click="$emit('select', stepItem.number)"
        >
          <span class="step-circle" aria-hidden="true">
            <svg
              v-if="stepItem.number < current"
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <template v-else>{{ stepItem.number }}</template>
          </span>

          <span v-if="showLabels" class="step-label">
            {{ stepItem.label }}
          </span>
        </button>

        <span
          v-if="index < computedSteps.length - 1"
          class="step-connector"
          :class="{ filled: stepItem.number < current }"
          aria-hidden="true"
        ></span>
      </li>
    </ol>
  </nav>
</template>

<script>
const DEFAULT_STEP_LABELS = [
  'Bienvenue',
  'Collaborateurs',
  'Clients',
  'Dossiers'
];

export default {
  name: 'OnBoardingProgress',
  props: {
    current: { type: Number, default: 1 },
    total: { type: Number, default: 4 },
    clickable: { type: Boolean, default: true },
    labels: { type: Array, default: () => [] },
    showLabels: { type: Boolean, default: true }
  },
  emits: ['select'],
  computed: {
    computedSteps() {
      const count = this.labels.length > 0 ? this.labels.length : this.total;

      return Array.from({ length: count }, (_, index) => {
        const number = index + 1;
        const customItem = this.labels[index];
        const fallbackLabel = DEFAULT_STEP_LABELS[index] || `Étape ${number}`;

        const label =
          typeof customItem === 'string'
            ? customItem
            : customItem?.label || fallbackLabel;

        return { number, label };
      });
    }
  }
};
</script>

<style scoped>
.tour-progress {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0.25rem 0;
  box-sizing: border-box;
}

.stepper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  max-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step-item {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.step-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.35rem 0.4rem;
  margin: 0;
  background: transparent;
  border: 0;
  border-radius: 999px;
  appearance: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.step-btn:disabled {
  cursor: default;
}

.step-btn:focus-visible {
  outline: 2px solid var(--primary-color, #0c306c);
  outline-offset: 3px;
}

/* Cercle numéroté (dimensions verrouillées pour éviter toute déformation) */
.step-circle {
  box-sizing: border-box;
  width: 30px;
  height: 30px;
  min-width: 30px;
  min-height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1;
  flex-shrink: 0;
  border: 1px solid #cbd5e1;
  background-color: #ffffff;
  color: #64748b;
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.2s ease;
}

/* Libellé de l'étape */
.step-label {
  font-size: 0.9rem;
  font-weight: 500;
  line-height: 1.2;
  color: #64748b;
  white-space: nowrap;
  transition: color 0.25s ease;
}

/* État ACTIF : cercle plein + halo discret + texte contrasté */
.step-item.active .step-circle {
  background-color: var(--primary-color, #0c306c);
  border-color: var(--primary-color, #0c306c);
  color: #ffffff;
  box-shadow: 0 0 0 4px rgba(12, 48, 108, 0.12);
}

.step-item.active .step-label {
  font-weight: 600;
  color: var(--primary-black-color, #0f172a);
}

/* État COMPLÉTÉ : teinte douce + coche de validation */
.step-item.done .step-circle {
  background-color: rgba(12, 48, 108, 0.1);
  border-color: var(--primary-color, #0c306c);
  color: var(--primary-color, #0c306c);
}

.step-item.done .step-label {
  font-weight: 500;
  color: var(--primary-black-color, #334155);
}

/* Interaction au survol des étapes cliquables */
.step-btn:not(:disabled):hover .step-circle {
  transform: scale(1.06);
}

.step-btn:not(:disabled):hover .step-label {
  color: var(--primary-color, #0c306c);
}

/* Ligne de liaison fluide */
.step-connector {
  display: block;
  width: clamp(24px, 4vw, 52px);
  height: 1px;
  margin: 0 clamp(0.45rem, 1.2vw, 0.9rem);
  background-color: #cbd5e1;
  flex-shrink: 0;
  transition: background-color 0.3s ease;
}

.step-connector.filled {
  background-color: var(--primary-color, #0c306c);
}

@media (max-width: 720px) {
  .step-label {
    display: none;
  }

  .step-connector {
    width: 28px;
    margin: 0 0.45rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .step-btn,
  .step-circle,
  .step-label,
  .step-connector {
    transition: none;
  }
}
</style>