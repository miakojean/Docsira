<template>
  <article
    class="mobile-dossier-card"
    @click="emit('open', dossier)"
  >
    <div class="card-top">
      <div class="title-dot-row">
        <i class="status-dot" :style="{ backgroundColor: statusMeta.color }" aria-hidden="true"></i>
        <h4 class="dossier-title">{{ dossier.title }}</h4>
      </div>
      <button
        type="button"
        class="menu-btn"
        aria-label="Actions du dossier"
        @click.stop="isActionsOpen = true"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="menu-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
        </svg>
      </button>
    </div>

    <div class="card-meta">
      <span class="meta-client">{{ dossier.client?.nom_complet || 'Client' }}</span>
      <span class="meta-dot">·</span>
      <span class="meta-ref">{{ dossier.reference_affair }}</span>
      <span class="meta-dot">·</span>
      <span class="meta-count">{{ dossier.documents_count ?? 0 }} pièce{{ (dossier.documents_count ?? 0) > 1 ? 's' : '' }}</span>
    </div>

    <div class="card-bottom">
      <div class="progress-wrap">
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
        </div>
        <span class="progress-text">{{ progress }}%</span>
      </div>

      <span class="status-pill" :style="{ backgroundColor: statusMeta.bg, color: statusMeta.color }">
        {{ statusMeta.label }}
      </span>
    </div>

    <BottomSheet
      :isOpen="isActionsOpen"
      :title="dossier.title"
      :subtitle="`${dossier.client?.nom_complet || 'Client'} · ${dossier.reference_affair}`"
      @close="isActionsOpen = false"
    >
      <div class="sheet-actions-list">
        <button type="button" class="sheet-action-btn" @click="triggerAction('open')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
          <span>Ouvrir le dossier</span>
        </button>

        <button type="button" class="sheet-action-btn" @click="triggerAction('details')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
          </svg>
          <span>Voir les détails</span>
        </button>

        <button v-if="canEdit && !dossier.is_archived" type="button" class="sheet-action-btn" :disabled="!isOnline" @click="triggerAction('share')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
          </svg>
          <span>Partager par lien</span>
        </button>

        <button v-if="canEdit" type="button" class="sheet-action-btn" :disabled="!isOnline" @click="triggerAction('edit')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
          </svg>
          <span>Modifier</span>
        </button>

        <button
          v-if="canEdit"
          type="button"
          class="sheet-action-btn"
          :disabled="!isOnline"
          @click="triggerAction(dossier.is_archived ? 'unarchive' : 'archive')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
          </svg>
          <span>{{ dossier.is_archived ? 'Désarchiver' : 'Archiver' }}</span>
        </button>

        <button
          v-if="canEdit"
          type="button"
          class="sheet-action-btn is-danger"
          :disabled="!isOnline"
          @click="triggerAction('delete')"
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
import { computed, ref } from 'vue';
import type { Dossier } from '../../stores/dossierStore';
import BottomSheet from './BottomSheet.vue';

const props = withDefaults(
  defineProps<{
    dossier: Dossier;
    canEdit?: boolean;
    isOnline?: boolean;
  }>(),
  {
    canEdit: true,
    isOnline: true,
  }
);

const emit = defineEmits<{
  (e: 'open', dossier: Dossier): void;
  (e: 'details', dossier: Dossier): void;
  (e: 'edit', dossier: Dossier): void;
  (e: 'share', dossier: Dossier): void;
  (e: 'archive', dossier: Dossier): void;
  (e: 'unarchive', dossier: Dossier): void;
  (e: 'delete', dossier: Dossier): void;
}>();

const isActionsOpen = ref(false);

const progress = computed(() => Math.min(100, Math.max(0, props.dossier.progression ?? 10)));

const statusMeta = computed(() => {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    NOUVEAU: { label: 'Nouveau', color: '#6d28d9', bg: 'rgba(109, 40, 217, 0.1)' },
    EN_COURS: { label: 'En cours', color: '#005792', bg: 'rgba(0, 87, 146, 0.12)' },
    EN_ATTENTE: { label: 'En attente', color: '#b45309', bg: 'rgba(245, 158, 11, 0.15)' },
    BLOQUE: { label: 'Bloqué', color: '#dc2626', bg: 'rgba(239, 68, 68, 0.12)' },
    TERMINE: { label: 'Terminé', color: '#059669', bg: 'rgba(16, 185, 129, 0.14)' },
    CLOTURE: { label: 'Clôturé', color: '#059669', bg: 'rgba(16, 185, 129, 0.14)' },
    ANNULE: { label: 'Annulé', color: '#64748b', bg: 'rgba(148, 163, 184, 0.18)' },
  };
  return map[props.dossier.statut] || { label: props.dossier.statut || 'En cours', color: '#005792', bg: 'rgba(0, 87, 146, 0.12)' };
});

type ActionType = 'open' | 'details' | 'edit' | 'share' | 'archive' | 'unarchive' | 'delete';

function triggerAction(action: ActionType) {
  isActionsOpen.value = false;
  if (action === 'open') emit('open', props.dossier);
  else if (action === 'details') emit('details', props.dossier);
  else if (action === 'edit') emit('edit', props.dossier);
  else if (action === 'share') emit('share', props.dossier);
  else if (action === 'archive') emit('archive', props.dossier);
  else if (action === 'unarchive') emit('unarchive', props.dossier);
  else if (action === 'delete') emit('delete', props.dossier);
}
</script>

<style scoped>
.mobile-dossier-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.85rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.mobile-dossier-card:active {
  transform: scale(0.98);
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.title-dot-row {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-top: 0.35rem;
  flex-shrink: 0;
}

.dossier-title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: #002945;
  text-align: left;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.menu-btn {
  width: 44px;
  height: 44px;
  margin: -6px -6px 0 0;
  padding: 0;
  border-radius: 12px;
  border: none;
  background: #f8fafc;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.menu-icon {
  width: 20px;
  height: 20px;
}

.card-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.3rem;
  font-size: 0.77rem;
  color: #64748b;
}

.meta-client {
  font-weight: 600;
  color: #334155;
  max-width: 50%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta-ref {
  font-family: ui-monospace, SFMono-Regular, monospace;
  font-size: 0.73rem;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.1rem;
}

.progress-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.progress-track {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--primary-color, #005792);
}

.progress-text {
  font-size: 0.74rem;
  font-weight: 700;
  color: #002945;
  min-width: 30px;
}

.status-pill {
  padding: 0.22rem 0.6rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
}

.sheet-actions-list {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.sheet-action-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.78rem 0.85rem;
  border-radius: 12px;
  border: none;
  background: #f8fafc;
  color: #1e293b;
  font-size: 0.92rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-align: left;
  cursor: pointer;
}

.sheet-action-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sheet-action-btn:active {
  background: #eef4fb;
}

.sheet-action-btn.is-danger {
  background: #fef2f2;
  color: #dc2626;
}

.action-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
</style>

