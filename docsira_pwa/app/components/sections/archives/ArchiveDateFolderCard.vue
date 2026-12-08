<template>
  <article
    class="archive-folder-card"
    :class="{ 'is-menu-open': isMenuOpen }"
    :title="folder.name"
    @click="emit('open', folder)"
  >
    <button
      v-if="canEdit"
      type="button"
      class="menu-trigger"
      aria-label="Actions du dossier d'archive"
      @click.stop="isMenuOpen = true"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="menu-dots-svg">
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
            <linearGradient :id="`archGrad-${uid}`" x1="0%" y1="0%" x2="0%" y2="100%">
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
            :fill="`url(#archGrad-${uid})`"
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
      <p v-if="folder.preview_titles?.length" class="folder-preview">
        {{ folder.preview_titles.slice(0, 2).join(' · ') }}
      </p>
    </div>

    <BottomSheet
      :isOpen="isMenuOpen"
      :title="folder.name"
      :subtitle="`${folder.dossiers_count} dossier${folder.dossiers_count > 1 ? 's' : ''}`"
      @close="isMenuOpen = false"
    >
      <div class="sheet-actions-list">
        <button type="button" class="sheet-action-btn" @click="handleOpen">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
          <span>Ouvrir ce dossier d'archive</span>
        </button>

        <button
          v-if="canEdit"
          type="button"
          class="sheet-action-btn is-danger"
          :disabled="!isOnline"
          @click="handleDelete"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
          </svg>
          <span>Mettre à la corbeille</span>
        </button>
      </div>
    </BottomSheet>
  </article>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue';
import type { ArchiveFolder } from '../../../stores/dossierStore';
import BottomSheet from '../../mobile/BottomSheet.vue';

const props = withDefaults(
  defineProps<{
    folder: ArchiveFolder;
    canEdit?: boolean;
    isOnline?: boolean;
  }>(),
  {
    canEdit: true,
    isOnline: true,
  },
);

const emit = defineEmits<{
  (e: 'open', folder: ArchiveFolder): void;
  (e: 'delete', folder: ArchiveFolder): void;
}>();

const uid = useId();
const isMenuOpen = ref(false);

function handleOpen() {
  isMenuOpen.value = false;
  emit('open', props.folder);
}

function handleDelete() {
  isMenuOpen.value = false;
  emit('delete', props.folder);
}
</script>

<style scoped>
/* Tuile archive style Gestionnaire de fichiers Samsung One UI */
.archive-folder-card {
  position: relative;
  width: 100%;
  background: #ffffff;
  border: 1px solid #e6ecf5;
  border-radius: 22px;
  padding: 0.95rem 0.7rem 0.85rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  box-sizing: border-box;
  cursor: pointer;
  transition: transform 0.14s ease, background-color 0.14s ease;
  -webkit-tap-highlight-color: transparent;
}

.archive-folder-card:active {
  transform: scale(0.96);
  background: #f8fafc;
}

.archive-folder-card.is-menu-open {
  z-index: 10;
}

.menu-trigger {
  position: absolute;
  top: 0.45rem;
  right: 0.45rem;
  z-index: 4;
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 999px;
  border: none;
  background: rgba(241, 245, 249, 0.92);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.menu-trigger:active {
  background: #e2e8f0;
  color: #002945;
}

.menu-dots-svg {
  width: 18px;
  height: 18px;
}

.folder-visual {
  position: relative;
  width: 112px;
  height: 90px;
  margin-top: 0.25rem;
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.14));
  flex-shrink: 0;
}

.folder-back {
  position: absolute;
  inset: 0 6px 10px 6px;
  border-radius: 14px;
  background: #bf9903;
}

.folder-sheets {
  position: absolute;
  inset: 5px 14px 22px 14px;
}

.sheet {
  position: absolute;
  inset: 0;
  border-radius: 7px;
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
  left: 12px;
  right: 12px;
  bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4rem;
}

.count-pill {
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 800;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.folder-footer {
  width: 100%;
  min-width: 0;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.folder-name {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 700;
  color: #002945;
  text-align: center;
  line-height: 1.25;
}

.folder-preview {
  margin: 0;
  font-size: 0.71rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sheet-actions-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.sheet-action-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 0.95rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.92rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  text-align: left;
  transition: transform 0.14s ease, background-color 0.14s ease;
}

.sheet-action-btn:active:not(:disabled) {
  transform: scale(0.98);
  background: #f8fafc;
}

.sheet-action-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sheet-action-btn.is-danger {
  color: #dc2626;
  background: #fef2f2;
  border-color: #fecaca;
}

.action-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
</style>
