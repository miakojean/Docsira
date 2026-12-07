<template>
  <Teleport to="body">
    <Transition name="sheet-slide">
      <div v-if="isOpen" class="sheet-backdrop" @click.self="emit('close')">
        <div
          class="sheet-panel"
          role="dialog"
          aria-modal="true"
          :style="{
            maxHeight,
            transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
            transition: isDragging ? 'none' : undefined,
          }"
          @click.stop
        >
          <div
            class="sheet-handle-bar"
            aria-hidden="true"
            @touchstart.passive="onDragStart"
            @touchmove.passive="onDragMove"
            @touchend="onDragEnd"
          >
            <span class="sheet-handle"></span>
          </div>

          <header
            v-if="title || subtitle"
            class="sheet-header"
            @touchstart.passive="onDragStart"
            @touchmove.passive="onDragMove"
            @touchend="onDragEnd"
          >
            <div class="sheet-titles">
              <h3 v-if="title" class="sheet-title">{{ title }}</h3>
              <p v-if="subtitle" class="sheet-subtitle">{{ subtitle }}</p>
            </div>
            <button
              type="button"
              class="sheet-close-btn"
              aria-label="Fermer"
              @click="emit('close')"
            >
              ✕
            </button>
          </header>

          <div class="sheet-body">
            <slot></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    title?: string;
    subtitle?: string;
    maxHeight?: string;
  }>(),
  {
    title: '',
    subtitle: '',
    maxHeight: '88dvh',
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const dragStartY = ref<number | null>(null);
const dragOffsetY = ref(0);
const isDragging = ref(false);

function onDragStart(event: TouchEvent) {
  const touch = event.touches[0];
  if (!touch) return;
  dragStartY.value = touch.clientY;
  isDragging.value = true;
}

function onDragMove(event: TouchEvent) {
  if (!isDragging.value || dragStartY.value === null) return;
  const touch = event.touches[0];
  if (!touch) return;
  const delta = touch.clientY - dragStartY.value;
  dragOffsetY.value = delta > 0 ? delta : 0;
}

function onDragEnd() {
  if (!isDragging.value) return;
  const shouldClose = dragOffsetY.value > 72;
  dragStartY.value = null;
  isDragging.value = false;
  dragOffsetY.value = 0;
  if (shouldClose) {
    emit('close');
  }
}

watch(
  () => props.isOpen,
  (open) => {
    dragOffsetY.value = 0;
    dragStartY.value = null;
    isDragging.value = false;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = open ? 'hidden' : '';
    }
  }
);

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<style scoped>
.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1150;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.sheet-panel {
  width: 100%;
  max-width: 560px;
  background: #ffffff;
  border-radius: 22px 22px 0 0;
  box-shadow: 0 -16px 40px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
}

.sheet-handle-bar {
  display: flex;
  justify-content: center;
  padding: 0.55rem 0 0.35rem;
  flex-shrink: 0;
}

.sheet-handle {
  width: 42px;
  height: 5px;
  border-radius: 999px;
  background: #cbd5e1;
}

.sheet-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.35rem 1.15rem 0.75rem;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
}

.sheet-titles {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.sheet-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #002945;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sheet-subtitle {
  margin: 0;
  font-size: 0.78rem;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sheet-close-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  margin: -6px -6px 0 0;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.sheet-body {
  padding: 0.75rem 1.15rem 0.25rem;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

:global(.sheet-slide-enter-active),
:global(.sheet-slide-leave-active) {
  transition: opacity 0.22s ease;
}

:global(.sheet-slide-enter-active .sheet-panel),
:global(.sheet-slide-leave-active .sheet-panel) {
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

:global(.sheet-slide-enter-from),
:global(.sheet-slide-leave-to) {
  opacity: 0;
}

:global(.sheet-slide-enter-from .sheet-panel),
:global(.sheet-slide-leave-to .sheet-panel) {
  transform: translateY(100%);
}
</style>

