<template>
  <div
    class="folder-card"
    ref="cardRef"
    :class="{ 'folder-card--active': isOpen }"
    :title="displayTitle"
    @click="handleCardClick"
  >
    <!-- Bouton 3 points (visible au survol) -->
    <button
      type="button"
      class="card__menu-trigger"
      aria-label="Actions du dossier"
      @click.stop="toggleMenu"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="1.8"
        stroke="currentColor"
        class="size-5"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
        />
      </svg>
    </button>

    <!-- Visuel du dossier -->
    <div class="folder-visual">
      <!-- Fond arrière sombre du dossier -->
      <div class="folder-back"></div>

      <!-- Feuilles / documents qui dépassent du dossier -->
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

      <!-- Rabat avant avec découpe courbée (style maquette) -->
      <div class="folder-front" :title="shouldShowProgress ? `${effectiveProgress}% complété · ${progressMilestone}` : displayTitle">
        <svg
          class="folder-front__svg"
          viewBox="0 0 210 125"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="folderFrontGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ecbd04" />
              <stop offset="100%" stop-color="#bf9903" />
            </linearGradient>
          </defs>
          <!-- Forme du rabat avec onglet courbé à gauche -->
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
            fill="url(#folderFrontGrad)"
            stroke="rgba(255, 255, 255, 0.16)"
            stroke-width="1.5"
          />
        </svg>
      </div>

      <!-- Cercle de progression dans le coin inférieur droit (uniquement sur les dossiers) -->
      <div
        v-if="shouldShowProgress"
        class="folder-progress-circle"
        :title="`${effectiveProgress}% complété · ${progressMilestone}`"
      >
        <svg viewBox="0 0 44 44" class="progress-ring">
          <!-- Anneau de fond -->
          <circle
            class="progress-ring__track"
            cx="22"
            cy="22"
            :r="circleRadius"
            fill="none"
            stroke-width="3.5"
          />
          <!-- Anneau de progression dynamique -->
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
      <p class="files-count">
        {{ displaySubtitle }}
      </p>
      <p
        v-if="!isClientCard && dossier?.created_by_name"
        class="folder-creator"
        :title="`Créé par ${dossier.created_by_name}`"
      >
        Créé par {{ dossier.created_by_name }}
      </p>
    </div>

    <!-- Overlay pour fermer le menu -->
    <Teleport to="body">
      <transition name="fade">
        <div
          v-if="isOpen"
          class="overlay"
          @click.stop="isOpen = false"
        ></div>
      </transition>
    </Teleport>

    <!-- Dropbox (Menu déroulant d'actions) -->
    <transition :name="menuPositionX === 'right' ? 'slide-right' : 'slide-left'">
      <div
        v-if="isOpen"
        class="dropbox"
        :class="['dropbox--' + menuPositionX]"
        @click.stop
      >
        <ul v-if="isClientCard">
          <li @click="onAction('goTo')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
            <span>Ouvrir</span>
          </li>
          <li v-if="canEdit" @click="onAction('addDossier')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>Nouveau dossier</span>
          </li>
        </ul>

        <ul v-else>
          <li @click="onAction('goTo')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
            <span>Ouvrir</span>
          </li>
          <li @click="onAction('details')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
            </svg>
            <span>Détails</span>
          </li>
          <li v-if="canEdit" @click="onAction('edit')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
            </svg>
            <span>Modifier</span>
          </li>
          <li v-if="canEdit" @click="onAction('share')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
            </svg>
            <span>Partager</span>
          </li>
          <li v-if="canEdit || !dossier?.is_archived" @click="onAction('download')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span>Télécharger</span>
          </li>
          <li v-if="canEdit" @click="onAction(dossier?.is_archived ? 'unarchive' : 'archive')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
            </svg>
            <span>{{ dossier?.is_archived ? 'Désarchiver' : 'Archiver' }}</span>
          </li>
          <li v-if="canEdit" class="danger" @click="onAction('delete')">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
            <span>Supprimer</span>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Dossier } from '../../stores/dossierStore';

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

const isOpen = ref<boolean>(false);
const cardRef = ref<HTMLElement | null>(null);
const menuPositionX = ref<'left' | 'right' | 'inner-right'>('right');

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
  const countLabel = `${count} ${count > 1 ? 'fichiers' : 'fichier'}`;
  const parts: string[] = [];
  if (props.dossier?.client?.nom_complet) {
    parts.push(props.dossier.client.nom_complet);
  }
  parts.push(countLabel);
  return parts.join(' · ');
});

// Cartes de fichiers affichées en haut du dossier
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
  // Ne jamais afficher la progression sur les cartes clients, uniquement sur les dossiers liés
  return !props.isClientCard;
});

const effectiveProgress = computed(() => {
  if (props.progress !== undefined) {
    return Math.max(0, Math.min(100, Math.round(props.progress)));
  }
  if (props.dossier) {
    // 1. Progression calculée selon les 5 jalons SIRA
    if (typeof props.dossier.progression === 'number') {
      return Math.max(0, Math.min(100, Math.round(props.dossier.progression)));
    }
    // 2. Statut clôturé ou terminé
    if (['CLOTURE', 'TERMINE'].includes(props.dossier.statut || '')) {
      return 100;
    }
    // 3. Valeur initiale SIRA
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

// Calculs pour le cercle SVG de progression
const circleRadius = 17.5;
const circleCircumference = 2 * Math.PI * circleRadius;

const progressDashOffset = computed(() => {
  const pct = effectiveProgress.value;
  return circleCircumference - (pct / 100) * circleCircumference;
});

const progressColor = computed(() => {
  if (props.color) return props.color;
  const pct = effectiveProgress.value;
  if (pct >= 100) return '#22c55e'; // 100% Clôture
  if (pct >= 90) return '#10b981';  // 90% Livrables
  if (pct >= 75) return '#f59e0b';  // 75% Procédures
  if (pct >= 60) return '#6366f1';  // 60% Constitution
  if (pct >= 45) return '#0ea5e9';  // 45% Identification
  return '#3b82f6';                 // 10% Création
});

function toggleMenu() {
  isOpen.value = !isOpen.value;

  if (isOpen.value && cardRef.value) {
    const rect = cardRef.value.getBoundingClientRect();
    const spaceOnRight = window.innerWidth - rect.right;

    if (spaceOnRight < 210 && rect.left < 210) {
      menuPositionX.value = 'inner-right';
    } else if (spaceOnRight < 210) {
      menuPositionX.value = 'left';
    } else {
      menuPositionX.value = 'right';
    }
  }
}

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
/* =========================================
   CARTE CONTENEUR (Style gris clair au survol/carte)
   ========================================= */
.folder-card {
  position: relative;
  width: 100%;
  max-width: 145px;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.05rem;
  background-color: none;
  box-sizing: border-box;
  transition: background-color 0.2s ease, transform 0.25s ease, box-shadow 0.2s ease;
}

.folder-card--active {
  z-index: 50;
}

@media (hover: hover) {
  .folder-card:hover {
    background-color: #ffffff97;
    transform: translateY(-2px);
  }
  .folder-card:hover .paper-0 {
    transform: translateY(-6px) rotate(-10deg);
  }
  .folder-card:hover .paper-1 {
    transform: translateY(-8px) rotate(12deg);
  }
  .folder-card:hover .card__menu-trigger {
    opacity: 1;
  }
}

/* =========================================
   VISUEL DU DOSSIER
   ========================================= */
.folder-visual {
  position: relative;
  width: 135px;
  height: 125px;
  user-select: none;
}

.unread-comment-indicator {
  position: absolute;
  top: 4px;
  left: 6px;
  z-index: 6;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: #dc2626;
  color: #ffffff;
  font-size: 0.68rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
}

/* Partie arrière sombre */
.folder-back {
  position: absolute;
  top: 8px;
  left: 4px;
  right: 8px;
  bottom: 6px;
  background: #bf9903;
  border-radius: 16px;
  z-index: 1;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* =========================================
   FEUILLES DE PAPIER À L'INTÉRIEUR
   ========================================= */
.folder-papers {
  position: absolute;
  top: 2px;
  left: 12px;
  right: 12px;
  height: 75px;
  z-index: 2;
  pointer-events: none;
}

.paper {
  position: absolute;
  width: 82px;
  height: 62px;
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.18);
  padding: 8px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Feuille gauche inclinée */
.paper-0 {
  left: 8px;
  top: 4px;
  transform: rotate(-7deg);
  z-index: 1;
}

/* Feuille droite inclinée avec badge PDF */
.paper-1 {
  right: 12px;
  top: 6px;
  transform: rotate(9deg);
  z-index: 2;
}

/* Petite illusion d'une 3e feuille derrière à droite */
.paper-1::after {
  content: '';
  position: absolute;
  right: -10px;
  top: 12px;
  width: 20px;
  height: 45px;
  background: #e5e7eb;
  border-radius: 6px;
  z-index: -1;
  transform: rotate(6deg);
}

.paper-lines {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: auto;
}

.paper-lines span {
  display: block;
  height: 3px;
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
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.3px;
  padding: 2px 5px;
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

/* =========================================
   RABAT AVANT (SVG COURBÉ)
   ========================================= */
.folder-front {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 122px;
  z-index: 3;
  filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.16));
}

.folder-front__svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* =========================================
   CERCLE DE PROGRESSION EN BAS À DROITE
   ========================================= */
.folder-progress-circle {
  position: absolute;
  right: -8px;
  bottom: -6px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-ring {
  width: 44px;
  height: 44px;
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
  font-size: 0.72rem;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.3px;
}

/* =========================================
   INFOS SOUS LE DOSSIER
   ========================================= */
.folder-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  width: 100%;
  min-width: 0;
}

.folder-client {
  margin: 0;
  max-width: 135px;
  font-size: 0.8rem;
  font-weight: 500;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.files-count {
  margin: 0;
  color: #6b7280;
  font-size: 0.85rem;
  font-weight: 500;
}

.folder-creator {
  margin: 0;
  max-width: 100%;
  color: #94a3b8;
  font-size: 0.74rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* =========================================
   BOUTON MENU (3 POINTS EN HAUT À DROITE)
   ========================================= */
.card__menu-trigger {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 6;
  width: 30px;
  height: 30px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  color: #475569;
  padding: 0;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  transition: all 0.2s;
}

.card__menu-trigger:focus-visible,
.folder-card--active .card__menu-trigger {
  opacity: 1;
}

.card__menu-trigger:hover {
  color: #0f172a;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.12);
}

@media (hover: none) {
  .card__menu-trigger {
    opacity: 1;
  }
}

/* =========================================
   DROPBOX (MENU D'ACTIONS)
   ========================================= */
.dropbox {
  position: absolute;
  top: 5px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
  min-width: 180px;
  max-height: calc(100vh - 80px);
  overflow-y: auto;
  z-index: 55;
  padding: 0.4rem;
}

.dropbox--right {
  left: calc(100% + 10px);
  right: auto;
  top: 5px;
  transform-origin: top left;
}

.dropbox--left {
  right: calc(100% + 10px);
  left: auto;
  top: 5px;
  transform-origin: top right;
}

.dropbox--inner-right {
  right: 12px;
  left: auto;
  top: 3.25rem;
  transform-origin: top right;
}

.dropbox ul {
  list-style: none;
  margin: 0;
  padding: 0.2rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.dropbox li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.55rem 0.75rem;
  font-size: 0.85rem;
  color: #374151;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
  border-radius: 0.5rem;
}

.dropbox li:hover {
  background-color: #f3f4f6;
  color: var(--primary-color, #2563eb);
}

.dropbox li.danger {
  color: #dc2626;
}

.dropbox li.danger:hover {
  background-color: #fef2f2;
  color: #b91c1c;
}

/* Animations slide */
.slide-right-enter-active,
.slide-right-leave-active,
.slide-left-enter-active,
.slide-left-leave-active {
  transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-right-enter-from,
.slide-right-leave-to {
  opacity: 0;
  transform: translateX(-15px) scale(0.95);
}

.slide-left-enter-from,
.slide-left-leave-to {
  opacity: 0;
  transform: translateX(15px) scale(0.95);
}

/* Overlay */
:global(.overlay) {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(17, 24, 39, 0.25);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 40;
  cursor: default;
}

:global(.fade-enter-active),
:global(.fade-leave-active) {
  transition: opacity 0.3s ease;
}

:global(.fade-enter-from),
:global(.fade-leave-to) {
  opacity: 0;
}

@media (max-width: 640px) {
  .dropbox {
    position: fixed;
    left: 50%;
    top: 50%;
    right: auto;
    transform: translate(-50%, -50%);
    width: min(280px, calc(100vw - 2rem));
    max-height: 80dvh;
    z-index: 120;
  }
}
</style>
