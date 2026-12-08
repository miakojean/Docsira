<template>
  <article
    class="folder-card"
    :class="{ 'folder-card--active': isOpen }"
    :title="displayTitle"
    @click="handleCardClick"
  >
    <!-- Bouton 3 points tactile (toujours visible sur mobile) -->
    <button
      type="button"
      class="card__menu-trigger"
      aria-label="Actions du dossier"
      @click.stop="isOpen = true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="2"
        stroke="currentColor"
        class="menu-dots-svg"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
        />
      </svg>
    </button>

    <!-- Visuel du dossier doré DocSira -->
    <div class="folder-visual">
      <div class="folder-back"></div>

      <div v-if="papers.length" class="folder-papers">
        <div
          v-for="(paper, i) in papers"
          :key="i"
          class="paper"
          :class="`paper-${i}`"
        >
          <span class="paper-badge" :class="paper.cls">{{ paper.label }}</span>
          <div class="paper-lines">
            <span></span>
            <span></span>
          </div>
        </div>
      </div>

      <div
        class="folder-front"
        :title="shouldShowProgress ? `${effectiveProgress}% complété · ${progressMilestone}` : displayTitle"
      >
        <svg
          class="folder-front__svg"
          viewBox="0 0 210 125"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient :id="gradientId" x1="0%" y1="0%" x2="0%" y2="100%">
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
            :fill="`url(#${gradientId})`"
            stroke="rgba(255, 255, 255, 0.16)"
            stroke-width="1.5"
          />
        </svg>
      </div>

      <!-- Cercle de progression SIRA -->
      <div
        v-if="shouldShowProgress"
        class="folder-progress-circle"
        :title="`${effectiveProgress}% complété · ${progressMilestone}`"
      >
        <svg viewBox="0 0 44 44" class="progress-ring">
          <circle
            class="progress-ring__track"
            cx="22"
            cy="22"
            :r="circleRadius"
            fill="none"
            stroke-width="3.5"
          />
          <circle
            class="progress-ring__fill"
            cx="22"
            cy="22"
            :r="circleRadius"
            fill="none"
            stroke-width="3.5"
            stroke-linecap="round"
            :stroke="progressColor"
            :stroke-dasharray="circleCircumference"
            :stroke-dashoffset="progressDashOffset"
          />
        </svg>
        <span class="progress-ring__text">{{ effectiveProgress }}%</span>
      </div>

      <!-- Indicateur de commentaires non lus -->
      <div
        v-if="!isClientCard && (dossier?.unread_comments_count ?? 0) > 0"
        class="unread-comment-indicator"
        :title="`${dossier?.unread_comments_count} nouveau(x) commentaire(s)`"
      >
        {{ (dossier?.unread_comments_count ?? 0) > 9 ? '9+' : dossier?.unread_comments_count }}
      </div>
    </div>

    <!-- Informations sous le dossier -->
    <div class="folder-info">
      <p class="folder-client" :title="displayTitle">
        {{ displayTitle }}
      </p>
      <p class="files-count" :title="displaySubtitle">
        {{ displaySubtitle }}
      </p>
      <span
        v-if="!isClientCard && statusMeta"
        class="status-pill"
        :style="{ backgroundColor: statusMeta.bg, color: statusMeta.color }"
      >
        <i class="status-dot" :style="{ backgroundColor: statusMeta.color }" aria-hidden="true"></i>
        <span>{{ statusMeta.label }}</span>
      </span>
    </div>

    <!-- Menu d'actions mobile en BottomSheet -->
    <BottomSheet
      :isOpen="isOpen"
      :title="displayTitle"
      :subtitle="sheetSubtitle"
      @close="isOpen = false"
    >
      <div v-if="isClientCard" class="sheet-actions-list">
        <button type="button" class="sheet-action-btn" @click="onAction('goTo')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
          <span>Ouvrir</span>
        </button>

        <button
          v-if="canEdit"
          type="button"
          class="sheet-action-btn"
          :disabled="!isOnline"
          @click="onAction('addDossier')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>Nouveau dossier</span>
        </button>
      </div>

      <div v-else class="sheet-actions-list">
        <button type="button" class="sheet-action-btn" @click="onAction('goTo')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
          <span>Ouvrir le dossier</span>
        </button>

        <button type="button" class="sheet-action-btn" @click="onAction('details')">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
          </svg>
          <span>Voir les détails</span>
        </button>

        <button
          v-if="canEdit && !dossier?.is_archived"
          type="button"
          class="sheet-action-btn"
          :disabled="!isOnline"
          @click="onAction('share')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
          </svg>
          <span>Partager par lien</span>
        </button>

        <button
          v-if="canEdit"
          type="button"
          class="sheet-action-btn"
          :disabled="!isOnline"
          @click="onAction('edit')"
        >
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
          @click="onAction(dossier?.is_archived ? 'unarchive' : 'archive')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="action-icon">
            <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
          </svg>
          <span>{{ dossier?.is_archived ? 'Désarchiver' : 'Archiver' }}</span>
        </button>

        <button
          v-if="canEdit"
          type="button"
          class="sheet-action-btn is-danger"
          :disabled="!isOnline"
          @click="onAction('delete')"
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
import { ref, computed, useId } from 'vue';
import type { Dossier } from '../../stores/dossierStore';
import BottomSheet from '../mobile/BottomSheet.vue';

const props = withDefaults(
  defineProps<{
    dossier?: Dossier | null;
    title?: string;
    subtitle?: string;
    content?: string;
    progress?: number;
    showProgress?: boolean;
    filesCount?: number;
    color?: string;
    isClientCard?: boolean;
    previewExtensions?: string[];
    canEdit?: boolean;
    isOnline?: boolean;
  }>(),
  {
    dossier: null,
    title: '',
    subtitle: '',
    content: '',
    progress: undefined,
    showProgress: undefined,
    filesCount: undefined,
    color: undefined,
    isClientCard: false,
    previewExtensions: () => [],
    canEdit: true,
    isOnline: true,
  }
);

const emit = defineEmits([
  'goTo',
  'open',
  'details',
  'edit',
  'rename',
  'share',
  'link',
  'download',
  'archive',
  'unarchive',
  'delete',
  'addDossier',
]);

const uid = useId();
const gradientId = computed(() => `folderFrontGrad-${props.dossier?.id || uid}`);
const isOpen = ref<boolean>(false);

const displayTitle = computed(() => {
  if (props.isClientCard) {
    return props.title || props.dossier?.client?.nom_complet || 'Client';
  }
  return props.dossier?.title || props.title || 'Dossier';
});

const displayFilesCount = computed(() => {
  if (props.filesCount !== undefined) return props.filesCount;
  if (props.dossier) return props.dossier.documents_count ?? 0;
  return 0;
});

const displaySubtitle = computed(() => {
  if (props.subtitle) return props.subtitle;
  if (props.isClientCard) {
    const count = props.filesCount ?? 0;
    return `${count} ${count > 1 ? 'dossiers' : 'dossier'}`;
  }
  const count = displayFilesCount.value;
  const countLabel = `${count} ${count > 1 ? 'pièces' : 'pièce'}`;
  const parts: string[] = [];
  if (props.dossier?.client?.nom_complet) {
    parts.push(props.dossier.client.nom_complet);
  }
  parts.push(countLabel);
  return parts.join(' · ');
});

const sheetSubtitle = computed(() => {
  if (props.isClientCard) return displaySubtitle.value;
  const parts: string[] = [];
  if (props.dossier?.client?.nom_complet) parts.push(props.dossier.client.nom_complet);
  if (props.dossier?.reference_affair) parts.push(props.dossier.reference_affair);
  return parts.join(' · ') || displaySubtitle.value;
});

const statusMeta = computed(() => {
  const rawStatut = props.dossier?.statut;
  if (!rawStatut) return null;
  const map: Record<string, { label: string; color: string; bg: string }> = {
    NOUVEAU: { label: 'Nouveau', color: '#6d28d9', bg: 'rgba(109, 40, 217, 0.1)' },
    EN_COURS: { label: 'En cours', color: '#005792', bg: 'rgba(0, 87, 146, 0.12)' },
    EN_ATTENTE: { label: 'En attente', color: '#b45309', bg: 'rgba(245, 158, 11, 0.15)' },
    BLOQUE: { label: 'Bloqué', color: '#dc2626', bg: 'rgba(239, 68, 68, 0.12)' },
    TERMINE: { label: 'Terminé', color: '#059669', bg: 'rgba(16, 185, 129, 0.14)' },
    CLOTURE: { label: 'Clôturé', color: '#059669', bg: 'rgba(16, 185, 129, 0.14)' },
    ANNULE: { label: 'Annulé', color: '#64748b', bg: 'rgba(148, 163, 184, 0.18)' },
  };
  return (
    map[rawStatut] || {
      label: rawStatut,
      color: '#005792',
      bg: 'rgba(0, 87, 146, 0.12)',
    }
  );
});

const papers = computed(() => {
  if (props.isClientCard) {
    const exts = (props.previewExtensions ?? []).filter(Boolean).slice(0, 2);
    if (!exts.length && (props.filesCount ?? 0) > 0) {
      return [{ label: 'DOC', cls: 'is-word' }, { label: 'PDF', cls: 'is-pdf' }];
    }
    return exts.map((ext) => describeExtension(ext));
  }
  if (displayFilesCount.value <= 0) return [];
  const exts = (props.dossier?.documents_preview ?? []).filter(Boolean).slice(0, 2);
  const list = exts.length ? exts : ['', 'pdf'];
  return list.map((ext) => describeExtension(ext));
});

function describeExtension(ext: string) {
  const e = (ext || '').toLowerCase();
  if (e === 'pdf') return { label: 'PDF', cls: 'is-pdf' };
  if (['doc', 'docx', 'odt', 'rtf', 'txt'].includes(e)) return { label: 'DOC', cls: 'is-word' };
  if (['xls', 'xlsx', 'csv', 'ods'].includes(e)) return { label: 'XLS', cls: 'is-excel' };
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(e)) return { label: 'IMG', cls: 'is-image' };
  return { label: '', cls: 'is-default' };
}

const shouldShowProgress = computed(() => {
  if (props.showProgress !== undefined) {
    return props.showProgress;
  }
  return !props.isClientCard;
});

const effectiveProgress = computed(() => {
  if (props.progress !== undefined) {
    return Math.max(0, Math.min(100, Math.round(props.progress)));
  }
  if (props.dossier) {
    if (typeof props.dossier.progression === 'number') {
      return Math.max(0, Math.min(100, Math.round(props.dossier.progression)));
    }
    if (['CLOTURE', 'TERMINE'].includes(props.dossier.statut || '')) {
      return 100;
    }
    return 10;
  }
  return 0;
});

const progressMilestone = computed(() => {
  const pct = effectiveProgress.value;
  if (pct >= 100) return 'Clôture (100%)';
  if (pct >= 90) return 'Livrables (90%)';
  if (pct >= 75) return 'Procédures (75%)';
  if (pct >= 60) return 'Constitution (60%)';
  if (pct >= 45) return 'Identification (45%)';
  return 'Création (10%)';
});

const circleRadius = 15.5;
const circleCircumference = 2 * Math.PI * circleRadius;

const progressDashOffset = computed(() => {
  const pct = effectiveProgress.value;
  return circleCircumference - (pct / 100) * circleCircumference;
});

const progressColor = computed(() => {
  if (props.color) return props.color;
  const pct = effectiveProgress.value;
  if (pct >= 100) return '#22c55e';
  if (pct >= 90) return '#10b981';
  if (pct >= 75) return '#f59e0b';
  if (pct >= 60) return '#6366f1';
  if (pct >= 45) return '#0ea5e9';
  return '#3b82f6';
});

function handleCardClick() {
  if (isOpen.value) return;
  emit('goTo', props.dossier ?? null);
}

type CardAction =
  | 'goTo'
  | 'open'
  | 'details'
  | 'edit'
  | 'rename'
  | 'share'
  | 'link'
  | 'download'
  | 'archive'
  | 'unarchive'
  | 'delete'
  | 'addDossier';

function onAction(action: CardAction) {
  isOpen.value = false;
  const payload = props.dossier ?? null;
  if (action === 'edit') {
    emit('edit', payload);
    emit('rename', payload);
  } else {
    emit(action, payload);
  }
}
</script>

<style scoped>
/* Tuile tactile style Gestionnaire de fichiers Samsung One UI */
.folder-card {
  position: relative;
  width: 100%;
  background: #ffffff;
  border: 1px solid #e6ecf5;
  border-radius: 22px;
  padding: 0.95rem 0.7rem 0.85rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  box-sizing: border-box;
  transition: transform 0.14s ease, background-color 0.14s ease, box-shadow 0.18s ease;
  -webkit-tap-highlight-color: transparent;
}

.folder-card:active {
  transform: scale(0.96);
  background: #f8fafc;
}

.folder-card--active {
  z-index: 10;
}

.card__menu-trigger {
  position: absolute;
  top: 0.45rem;
  right: 0.45rem;
  z-index: 6;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: rgba(241, 245, 249, 0.92);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.card__menu-trigger:active {
  background: #e2e8f0;
  color: #002945;
}

.menu-dots-svg {
  width: 18px;
  height: 18px;
}

/* Visuel du dossier doré adapté téléphone */
.folder-visual {
  position: relative;
  width: 112px;
  height: 98px;
  margin-top: 0.25rem;
  user-select: none;
  flex-shrink: 0;
}

.unread-comment-indicator {
  position: absolute;
  top: -2px;
  left: 2px;
  z-index: 6;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: #dc2626;
  color: #ffffff;
  font-size: 0.66rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
}

.folder-back {
  position: absolute;
  top: 6px;
  left: 4px;
  right: 6px;
  bottom: 4px;
  background: #bf9903;
  border-radius: 14px;
  z-index: 1;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.28);
}

.folder-papers {
  position: absolute;
  top: 0;
  left: 10px;
  right: 10px;
  height: 60px;
  z-index: 2;
  pointer-events: none;
}

.paper {
  position: absolute;
  width: 68px;
  height: 52px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.16);
  padding: 6px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.paper-0 {
  left: 6px;
  top: 3px;
  transform: rotate(-7deg);
  z-index: 1;
}

.paper-1 {
  right: 10px;
  top: 5px;
  transform: rotate(9deg);
  z-index: 2;
}

.paper-1::after {
  content: '';
  position: absolute;
  right: -8px;
  top: 10px;
  width: 16px;
  height: 36px;
  background: #e5e7eb;
  border-radius: 5px;
  z-index: -1;
  transform: rotate(6deg);
}

.paper-lines {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: auto;
}

.paper-lines span {
  display: block;
  height: 2.5px;
  border-radius: 2px;
  background: #e5e7eb;
}

.paper-lines span:first-child {
  width: 70%;
}

.paper-lines span:last-child {
  width: 45%;
}

.paper-badge {
  align-self: flex-start;
  font-size: 0.54rem;
  font-weight: 800;
  letter-spacing: 0.3px;
  padding: 2px 4px;
  border-radius: 4px;
  line-height: 1;
}

.paper-badge.is-pdf {
  background: #dc2626;
  color: #ffffff;
}
.paper-badge.is-word {
  background: #2563eb;
  color: #ffffff;
}
.paper-badge.is-excel {
  background: #16a34a;
  color: #ffffff;
}
.paper-badge.is-image {
  background: #9333ea;
  color: #ffffff;
}
.paper-badge.is-default {
  display: none;
}

.folder-front {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 94px;
  z-index: 3;
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.15));
}

.folder-front__svg {
  width: 100%;
  height: 100%;
  display: block;
}

.folder-progress-circle {
  position: absolute;
  right: -6px;
  bottom: -4px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.16);
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-ring {
  width: 38px;
  height: 38px;
  transform: rotate(-90deg);
}

.progress-ring__track {
  stroke: #e5e7eb;
}

.progress-ring__fill {
  transition: stroke-dashoffset 0.5s ease-out, stroke 0.3s ease;
}

.progress-ring__text {
  position: absolute;
  font-size: 0.64rem;
  font-weight: 800;
  color: #002945;
  letter-spacing: -0.3px;
}

/* Infos texte centrées sous le dossier */
.folder-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  min-width: 0;
}

.folder-client {
  margin: 0;
  width: 100%;
  font-size: 0.86rem;
  font-weight: 700;
  color: #002945;
  line-height: 1.25;
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.files-count {
  margin: 0;
  width: 100%;
  color: #64748b;
  font-size: 0.72rem;
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.66rem;
  font-weight: 700;
  padding: 0.16rem 0.52rem;
  border-radius: 999px;
  margin-top: 0.1rem;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* Actions BottomSheet */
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
