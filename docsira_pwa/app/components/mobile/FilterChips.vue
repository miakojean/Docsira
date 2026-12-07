<template>
  <div class="filter-bar">
    <div class="chips-scroll" role="tablist" aria-label="Filtres">
      <button
        v-for="item in items"
        :key="item.value"
        type="button"
        role="tab"
        :aria-selected="modelValue === item.value"
        class="chip-pill"
        :class="{ active: modelValue === item.value }"
        @click="$emit('update:modelValue', item.value)"
      >
        <i
          v-if="item.dotColor && modelValue !== item.value"
          class="chip-dot"
          :style="{ backgroundColor: item.dotColor }"
        ></i>
        <span>{{ item.label }}</span>
        <span v-if="typeof item.count === 'number'" class="chip-count">{{ item.count }}</span>
      </button>
    </div>

    <div v-if="$slots.trailing" class="chips-trailing">
      <slot name="trailing"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface FilterChipItem {
  value: string;
  label: string;
  count?: number;
  dotColor?: string;
}

defineProps<{
  modelValue: string;
  items: FilterChipItem[];
}>();

defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
</script>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;
}

.chips-scroll {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 0.15rem 0.1rem;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.chips-scroll::-webkit-scrollbar {
  display: none;
}

.chip-pill {
  flex: 0 0 auto;
  min-height: 40px;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  font-size: 0.82rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, transform 0.14s ease;
}

.chip-pill:active {
  transform: scale(0.97);
}

.chip-pill.active {
  background: var(--brand-primary, #005792);
  border-color: var(--brand-primary, #005792);
  color: #ffffff;
}

.chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  flex-shrink: 0;
}

.chip-count {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.08rem 0.42rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  color: inherit;
}

.chip-pill.active .chip-count {
  background: rgba(255, 255, 255, 0.22);
}

.chips-trailing {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}
</style>

