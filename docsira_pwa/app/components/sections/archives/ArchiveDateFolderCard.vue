<template>
  <article
    ref="cardRef"
    class="archive-folder-card"
    :class="{ 'is-menu-open': isMenuOpen }"
    :title="folder.name"
    @click="emit('open', folder)"
  >
    <button
      type="button"
      class="menu-trigger"
      aria-label="Actions du dossier d'archive"
      @click.stop="toggleMenu"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="menu-dots-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
      </svg>
    </button>

    <div class="folder-visual">
      <div class="folder-back"></div>

      <div class="folder-sheets" aria-hidden="true">
        <span class="sheet sheet-back"></span>
        <span class="sheet sheet-front"></span>
      </div>

      <div class="folder-front">
        <svg class="folder-front-svg" viewBox="0 0 210 125" preserveAspectRatio="none">
          <defs>
            <linearGradient :id="`archGrad-${folder.id}`" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ecbd04" />
              <stop offset="100%" stop-color="#bf9903" />
            </linearGradient>
          </defs>
          <path
            d="M 0,18
               A 16,16 0 0,1 16,2
               L 76,2
               C 94,2 100,20 118,20
               L 194,20
               A 16,16 0 0,1 210,36
               L 210,109
               A 16,16 0 0,1 194,125
               L 16,125
               A 16,16 0 0,1 0,109
               Z"
            :fill="`url(#archGrad-${folder.id})`"
            stroke="rgba(255, 255, 255, 0.2)"
            stroke-width="1.5"
          />
        </svg>

        <div class="folder-badge-row">
          <span class="count-pill">
            {{ folder.dossiers_count }} dossier{{ folder.dossiers_count > 1 ? 's' : '' }}
          </span>
        </div>
      </div>
    </div>

    <div class="folder-footer">
      <h4 class="folder-name">{{ folder.name }}</h4>
    </div>

    <Teleport to="body">
      <div
        v-if="isMenuOpen"
        class="archive-folder-dropdown"
        :style="dropdownStyle"
        @click.stop
      >
        <button type="button" class="dd-item" @click="handleOpen">
          Ouvrir ce dossier
        </button>
        <button
          v-if="canEdit"
          type="button"
          class="dd-item danger"
          @click="handleDelete"
        >
          Supprimer (envoyer à la corbeille)
        </button>
      </div>
    </Teleport>
  </article>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import type { ArchiveFolder } from '../../../stores/dossierStore';

const props = withDefaults(
  defineProps<{
    folder: ArchiveFolder;
    canEdit?: boolean;
  }>(),
  {
    canEdit: true,
  },
);

const emit = defineEmits<{
  (e: 'open', folder: ArchiveFolder): void;
  (e: 'delete', folder: ArchiveFolder): void;
}>();

const cardRef = ref<HTMLElement | null>(null);
const isMenuOpen = ref(false);
const dropdownStyle = ref<Record<string, string>>({});

function toggleMenu() {
  if (isMenuOpen.value) {
    isMenuOpen.value = false;
    return;
  }
  const rect = cardRef.value?.getBoundingClientRect();
  if (rect) {
    const left = Math.min(window.innerWidth - 230, Math.max(8, rect.right - 220));
    const top = Math.min(window.innerHeight - 130, Math.max(8, rect.top + 38));
    dropdownStyle.value = {
      top: `${top}px`,
      left: `${left}px`,
    };
  }
  isMenuOpen.value = true;
}

function handleOpen() {
  isMenuOpen.value = false;
  emit('open', props.folder);
}

function handleDelete() {
  isMenuOpen.value = false;
  emit('delete', props.folder);
}

function closeMenu() {
  isMenuOpen.value = false;
}

onMounted(() => {
  window.addEventListener('click', closeMenu);
});

onUnmounted(() => {
  window.removeEventListener('click', closeMenu);
});
</script>

<style scoped>
.archive-folder-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  border-radius: 14px;
  padding: 0.45rem 0.5rem;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: transform 0.16s ease;
}

.archive-folder-card:hover {
  transform: translateY(-3px);
}

.menu-trigger {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 4;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 8px;
  border: none;
  background: rgba(248, 250, 252, 0.92);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}

.archive-folder-card:hover .menu-trigger,
.archive-folder-card.is-menu-open .menu-trigger {
  opacity: 1;
}

.menu-trigger:hover {
  background: #eef4fb;
  color: var(--primary-color, #005792);
}

.menu-dots-svg {
  width: 18px;
  height: 18px;
}

.folder-visual {
  position: relative;
  width: 130px;
  height: 102px;
  margin-top: 0.15rem;
  filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.14));
}

.folder-back {
  position: absolute;
  inset: 0 8px 12px 8px;
  border-radius: 14px;
  background: #bf9903;
}

.folder-sheets {
  position: absolute;
  inset: 6px 16px 26px 16px;
}

.sheet {
  position: absolute;
  inset: 0;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #dbe3ee;
}

.sheet-back {
  transform: translateY(-4px) rotate(-2deg);
  background: #f1f5f9;
}

.sheet-front {
  transform: translateY(-1px) rotate(1.5deg);
}

.folder-front {
  position: relative;
  width: 100%;
  height: 100%;
  z-index: 2;
}

.folder-front-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.folder-badge-row {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
}

.count-pill {
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
}

.folder-footer {
  width: 100%;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.folder-name {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
  color: #0f172a;
  text-align: center;
}

.archive-folder-dropdown {
  position: fixed;
  z-index: 1500;
  width: 224px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.35rem;
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.dd-item {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #1e293b;
  font-size: 0.8rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.dd-item:hover {
  background: #eef4fb;
  color: var(--primary-color, #005792);
}

.dd-item.danger {
  color: #dc2626;
}

.dd-item.danger:hover {
  background: #fef2f2;
  color: #b91c1c;
}

@media (hover: none), (max-width: 1023px) {
  .menu-trigger {
    opacity: 1;
    width: 32px;
    height: 32px;
  }
}
</style>

