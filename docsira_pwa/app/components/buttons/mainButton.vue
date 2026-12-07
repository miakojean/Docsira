<template>
  <button :type="type" class="main-button" :disabled="disabled || isLoading">
    <span v-if="!isLoading">
      {{ label }}
    </span>
    <span class="loading loading-spinner loading-md" v-else></span>
  </button>
</template>

<script>
export default {
  props: {
    type: {
      type: String,
      default: 'submit',
    },
    isLoading: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: 'Commencer',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
};
</script>

<style scoped>
.main-button {
  padding: 0.85rem 1rem;
  min-height: 48px;
  width: 100%;
  max-width: 350px;
  border-radius: 12px;
  border: none;
  background: var(--primary-color, #005792);
  color: #fff;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease, transform 0.15s ease, opacity 0.15s ease;
}

.main-button:hover:not(:disabled) {
  background: var(--primary-color-dark, #004778);
  color: #fff;
  transform: translateY(-1px);
}

.main-button:active:not(:disabled) {
  transform: scale(0.98);
}

.main-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
