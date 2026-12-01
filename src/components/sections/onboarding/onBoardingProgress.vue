<template>
  <nav class="tour-progress" aria-label="Progression de la visite guidée">
    <ol class="dots">
      <li v-for="(stepItem, index) in computedSteps" :key="stepItem.number">
        <button
          type="button"
          class="dot-btn"
          :class="{
            done: stepItem.number < current,
            active: stepItem.number === current,
            upcoming: stepItem.number > current
          }"
          :disabled="stepItem.number > current || !clickable"
          :aria-label="`Étape ${stepItem.number} sur ${computedSteps.length} : ${stepItem.label}`"
          :aria-current="stepItem.number === current ? 'step' : undefined"
          @click="$emit('select', stepItem.number)"
        >
          <span class="dot" aria-hidden="true"></span>
        </button>
      </li>
    </ol>
  </nav>
</template>

<script setup>
import { computed } from 'vue';

const DEFAULT_STEP_LABELS = [
  'Bienvenue',
  'Collaborateurs',
  'Clients',
  'Dossiers'
];

const props = defineProps({
  current: { type: Number, default: 1 },
  total: { type: Number, default: 4 },
  clickable: { type: Boolean, default: true },
  labels: { type: Array, default: () => [] },
  showLabels: { type: Boolean, default: true } // conservé pour compat, non utilisé
});

defineEmits(['select']);

const computedSteps = computed(() => {
  const count = props.labels.length > 0 ? props.labels.length : props.total;

  return Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const customItem = props.labels[index];
    const fallbackLabel = DEFAULT_STEP_LABELS[index] || `Étape ${number}`;

    const label =
      typeof customItem === 'string'
        ? customItem
        : customItem?.label || fallbackLabel;

    return { number, label };
  });
});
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

.dots {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dot-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem;
  margin: 0;
  background: transparent;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  appearance: none;
  -webkit-tap-highlight-color: transparent;
}

.dot-btn:disabled {
  cursor: default;
}

.dot-btn:focus-visible {
  outline: 2px solid var(--primary-color, #0c306c);
  outline-offset: 2px;
}

.dot {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #cbd5e1;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

/* Étape complétée */
.dot-btn.done .dot {
  background-color: var(--primary-color, #0c306c);
  opacity: 0.55;
}

/* Étape active */
.dot-btn.active .dot {
  background-color: var(--primary-color, #0c306c);
  transform: scale(1.4);
}

/* Survol des points cliquables */
.dot-btn:not(:disabled):hover .dot {
  background-color: var(--primary-color, #0c306c);
  transform: scale(1.25);
}

.dot-btn.active:not(:disabled):hover .dot {
  transform: scale(1.5);
}

@media (prefers-reduced-motion: reduce) {
  .dot {
    transition: none;
  }
}
</style>