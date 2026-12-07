<template>
  <div class="affair-mobile-page">
    <!-- Sélecteur d'onglets segmentés sticky -->
    <div class="segmented-bar" role="tablist" aria-label="Sections du dossier">
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'pieces'"
        class="seg-btn"
        :class="{ active: activeTab === 'pieces' }"
        @click="activeTab = 'pieces'"
      >
        <span>Pièces ({{ latestDocuments.length }})</span>
      </button>

      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'sira'"
        class="seg-btn"
        :class="{ active: activeTab === 'sira' }"
        @click="activeTab = 'sira'"
      >
        <span>Suivi SIRA ({{ dossierProgress }}%)</span>
      </button>

      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'team'"
        class="seg-btn"
        :class="{ active: activeTab === 'team' }"
        @click="activeTab = 'team'"
      >
        <span>Commentaires ({{ commentsCount }})</span>
        <span v-if="unreadCommentsCount > 0" class="unread-badge">
          {{ unreadCommentsCount > 99 ? '99+' : unreadCommentsCount }}
        </span>
      </button>
    </div>

    <!-- Zone de contenu avec swipe horizontal entre Pièces / SIRA / Commentaires -->
    <div
      class="affair-tab-viewport"
      @touchstart.passive="onSwipeStart"
      @touchend="onSwipeEnd"
    >
      <affairDetailSection
        v-show="activeTab === 'pieces'"
        :affair="affair"
        @showSira="activeTab = 'sira'"
      />

      <div v-if="activeTab === 'sira'" class="sira-inline-wrap">
        <affairSiraGitGraph
          :currentId="affairId"
          :currentDossier="dossier"
          :documents="documents"
          @openDetails="onSiraOpenDetails"
          @openVersions="openVersionsModal"
        />
      </div>

      <div v-if="activeTab === 'team'" class="team-inline-wrap">
        <affairCommentsDrawer
          :isOpen="true"
          :inlineMobile="true"
          :affairId="affairId"
          :documents="latestDocuments"
          :unreadCount="unreadCommentsCount"
          :latestUnread="latestUnreadComment"
          :canShare="authStore.canEdit"
          @share="openShareDossierModal"
          @openDocument="onCommentOpenDocument"
        />
      </div>
    </div>

    <!-- Bottom Sheet Menu Dossier (bouton ⋮ du MobileHeader) -->
    <BottomSheet
      :isOpen="isDossierMenuOpen"
      :title="dossier?.title || 'Dossier'"
      :subtitle="dossier?.reference_affair || ''"
      @close="isDossierMenuOpen = false"
    >
      <div class="sheet-actions">
        <button
          v-if="authStore.canEdit"
          type="button"
          class="sheet-btn"
          :disabled="!isOnline"
          @click="isDossierMenuOpen = false; openShareDossierModal()"
        >
          <span>Partager le dossier par lien</span>
        </button>

        <button
          type="button"
          class="sheet-btn"
          @click="isDossierMenuOpen = false; activeTab = 'sira'"
        >
          <span>Voir la progression SIRA ({{ dossierProgress }}%)</span>
        </button>

        <button
          v-if="clientDossiers.length > 1"
          type="button"
          class="sheet-btn"
          @click="isDossierMenuOpen = false; isClientSwitcherOpen = true"
        >
          <span>Autres dossiers de {{ dossier?.client?.nom_complet || 'ce client' }} ({{ clientDossiers.length }})</span>
        </button>

        <button
          type="button"
          class="sheet-btn"
          @click="isDossierMenuOpen = false; isDossierInfoOpen = true"
        >
          <span>Informations du dossier</span>
        </button>
      </div>
    </BottomSheet>

    <!-- Bottom Sheet : Basculer vers un autre dossier du même client -->
    <BottomSheet
      :isOpen="isClientSwitcherOpen"
      title="Dossiers du client"
      :subtitle="dossier?.client?.nom_complet || ''"
      @close="isClientSwitcherOpen = false"
    >
      <div class="sheet-actions">
        <button
          v-for="item in clientDossiers"
          :key="item.id"
          type="button"
          class="sheet-btn"
          :class="{ 'is-current': String(item.id) === String(affairId) }"
          @click="switchAffair(item.id)"
        >
          <div class="switcher-copy">
            <strong>{{ item.title }}</strong>
            <span>{{ item.reference_affair }} · {{ item.progression ?? 10 }}% SIRA</span>
          </div>
          <span v-if="String(item.id) === String(affairId)" class="current-tag">Actuel</span>
        </button>
      </div>
    </BottomSheet>

    <!-- Bottom Sheet : Informations rapides du dossier -->
    <BottomSheet
      :isOpen="isDossierInfoOpen"
      :title="dossier?.title || 'Dossier'"
      :subtitle="dossier?.reference_affair || ''"
      @close="isDossierInfoOpen = false"
    >
      <div v-if="dossier" class="info-grid">
        <div class="info-row">
          <span class="info-k">Client</span>
          <strong class="info-v">{{ dossier.client?.nom_complet || '—' }}</strong>
        </div>
        <div class="info-row">
          <span class="info-k">Référence</span>
          <strong class="info-v">{{ dossier.reference_affair }}</strong>
        </div>
        <div class="info-row">
          <span class="info-k">Statut</span>
          <strong class="info-v">{{ dossier.statut }}</strong>
        </div>
        <div class="info-row">
          <span class="info-k">Progression SIRA</span>
          <strong class="info-v">{{ dossierProgress }}%</strong>
        </div>
        <div class="info-row">
          <span class="info-k">Documents</span>
          <strong class="info-v">{{ latestDocuments.length }} pièce(s)</strong>
        </div>
      </div>
    </BottomSheet>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import affairDetailSection from '../../../components/sections/workspace/affairDetailSection.vue';
import affairSiraGitGraph from '../../../components/navbar/affairSiraGitGraph.vue';
import affairCommentsDrawer from '../../../components/sections/workspace/affairCommentsDrawer.vue';
import BottomSheet from '../../../components/mobile/BottomSheet.vue';
import { useAffairDocuments } from '../../../composables/useAffairDocuments';
import { useAuthStore } from '../../../stores/authStore';
import { useCommentStore } from '../../../stores/commentStore';
import { useClientDossierStore } from '../../../stores/dossierStore';
import type { DossierDocument } from '../../../stores/documentStore';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';
import { useNetworkStatus } from '../../../services/network';

definePageMeta({ layout: 'mobile' });

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const commentStore = useCommentStore();
const dossierStore = useClientDossierStore();
const { isOnline } = useNetworkStatus();
const affair = useAffairDocuments();

const {
  affairId,
  documents,
  latestDocuments,
  openDocDetails,
  openVersionsModal,
  dossier,
  commentsCount,
  unreadCommentsCount,
  latestUnreadComment,
  openShareDossierModal,
  openDocumentById,
} = affair;

type AffairTab = 'pieces' | 'sira' | 'team';
const TAB_ORDER: AffairTab[] = ['pieces', 'sira', 'team'];

const activeTab = ref<AffairTab>('pieces');
const isDossierMenuOpen = ref(false);
const isClientSwitcherOpen = ref(false);
const isDossierInfoOpen = ref(false);

function applyTabQuery() {
  const tabParam = typeof route.query.tab === 'string' ? route.query.tab : '';
  if (tabParam === 'comments' || tabParam === 'team') {
    activeTab.value = 'team';
  } else if (tabParam === 'sira') {
    activeTab.value = 'sira';
  } else if (tabParam === 'pieces') {
    activeTab.value = 'pieces';
  }
}

applyTabQuery();

watch(
  () => route.query.tab,
  () => {
    applyTabQuery();
  }
);

watch(
  [activeTab, unreadCommentsCount],
  async ([tab, unread]) => {
    if (tab === 'team' && affairId.value && unread > 0) {
      const ok = await commentStore.markAsRead(affairId.value);
      if (ok) {
        dossierStore.setDossierUnreadComments(affairId.value, 0);
      }
    }
  },
  { immediate: true }
);

useConfigureMobileHeader(() => ({
  title: dossier.value?.title || 'Dossier',
  subtitle: dossier.value
    ? `${dossier.value.reference_affair}${dossier.value.client?.nom_complet ? ` · ${dossier.value.client.nom_complet}` : ''}`
    : '',
  showBack: true,
  backTo: '/dashboard/affairs',
  showMenuBtn: true,
  onMenuClick: () => {
    isDossierMenuOpen.value = true;
  },
}));

const dossierProgress = computed(() => {
  if (dossier.value?.statut === 'CLOTURE' || dossier.value?.statut === 'TERMINE') return 100;
  return dossier.value?.progression ?? 10;
});

const clientDossiers = computed(() => {
  const clientId = dossier.value?.client?.id;
  if (!clientId) return [];
  return dossierStore.allDossiers.filter((d) => String(d.client?.id || '') === String(clientId));
});

let swipeStartX = 0;
let swipeStartY = 0;

function onSwipeStart(event: TouchEvent) {
  const touch = event.touches[0];
  if (!touch) return;
  swipeStartX = touch.clientX;
  swipeStartY = touch.clientY;
}

function onSwipeEnd(event: TouchEvent) {
  const touch = event.changedTouches[0];
  if (!touch) return;
  const dx = touch.clientX - swipeStartX;
  const dy = touch.clientY - swipeStartY;
  if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

  const idx = TAB_ORDER.indexOf(activeTab.value);
  if (dx < 0 && idx < TAB_ORDER.length - 1) {
    activeTab.value = TAB_ORDER[idx + 1] ?? activeTab.value;
  } else if (dx > 0 && idx > 0) {
    activeTab.value = TAB_ORDER[idx - 1] ?? activeTab.value;
  }
}

function onSiraOpenDetails(doc: DossierDocument) {
  openDocDetails(doc);
}

function onCommentOpenDocument(docId: string) {
  activeTab.value = 'pieces';
  openDocumentById(docId);
}

function switchAffair(id: string) {
  isClientSwitcherOpen.value = false;
  if (String(id) === String(affairId.value)) return;
  void router.push(`/dashboard/affairs/${id}`);
}

watch(affairId, () => {
  const tabParam = typeof route.query.tab === 'string' ? route.query.tab : '';
  activeTab.value =
    tabParam === 'comments' || tabParam === 'team'
      ? 'team'
      : tabParam === 'sira'
        ? 'sira'
        : 'pieces';
  isDossierMenuOpen.value = false;
  isClientSwitcherOpen.value = false;
  isDossierInfoOpen.value = false;
});
</script>

<style scoped>
.affair-mobile-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--bg-app, #f4f6fa);
}

.segmented-bar {
  position: sticky;
  top: calc(56px + env(safe-area-inset-top, 0px));
  z-index: 50;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  padding: 0.45rem 0.75rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.4rem;
}

.seg-btn {
  min-height: 40px;
  padding: 0.35rem 0.45rem;
  border-radius: 10px;
  border: none;
  background: #f1f5f9;
  color: #475569;
  font-size: 0.78rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.seg-btn.active {
  background: var(--brand-primary, #005792);
  color: #ffffff;
}

.unread-badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-size: 0.66rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.affair-tab-viewport {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.sira-inline-wrap,
.team-inline-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0.85rem;
}

.sira-inline-wrap :deep(.git-panel) {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1rem;
}

.sheet-actions {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.sheet-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 0.95rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.9rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
  cursor: pointer;
}

.sheet-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sheet-btn.is-current {
  background: #eff6ff;
  border-color: var(--brand-primary, #005792);
}

.switcher-copy {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
}

.switcher-copy strong {
  font-size: 0.88rem;
  color: var(--brand-dark, #002945);
}

.switcher-copy span {
  font-size: 0.74rem;
  color: #64748b;
}

.current-tag {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--brand-primary, #005792);
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.8rem;
  border-radius: 12px;
  background: #f8fafc;
}

.info-k {
  font-size: 0.8rem;
  color: #64748b;
}

.info-v {
  font-size: 0.84rem;
  color: var(--brand-dark, #002945);
  text-align: right;
}
</style>
