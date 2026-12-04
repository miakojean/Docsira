<template>
  <div class="main-layout">
    <!-- Barre latérale -->
    <sidebar :defaultReduced="true" />

    <!-- Barre d'outils mobile (< 1024px) : Arborescence, SIRA, Commentaires -->
    <div class="mobile-affair-bar">
      <button type="button" class="mobile-bar-btn" @click="openMobileTree('folders')">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="bar-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
        </svg>
        <span>Dossiers</span>
      </button>

      <button type="button" class="mobile-bar-btn" @click="openMobileTree('sira')">
        <svg class="bar-icon" viewBox="0 0 16 16" fill="currentColor">
          <path d="M11.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5zm-2.25.75a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25zM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5zM3.5 3.25a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0z" />
        </svg>
        <span>Suivi SIRA</span>
      </button>

      <button
        type="button"
        class="mobile-bar-btn"
        :class="{ 'is-active': isCommentsOpen }"
        @click="toggleComments"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="bar-icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
        </svg>
        <span>Commentaires</span>
        <span v-if="unreadCommentsCount > 0" class="mobile-unread-badge">
          {{ unreadCommentsCount > 99 ? '99+' : unreadCommentsCount }}
        </span>
      </button>
    </div>

    <!-- Arborescence des dossiers et documents + Suivi SIRA -->
    <div
      class="tree-drawer-wrap"
      :class="{ 'is-mobile-open': isMobileTreeOpen }"
      @click.self="isMobileTreeOpen = false"
    >
      <affairTree
        :currentId="affairId"
        :currentDossier="dossier"
        :documents="documents"
        :activeTab="activeTreeTab"
        :showMobileClose="true"
        @update:activeTab="activeTreeTab = $event"
        @openDocument="onTreeOpenDocument"
        @openDetails="openDocDetails"
        @openVersions="openVersionsModal"
        @close="isMobileTreeOpen = false"
      />
    </div>

    <!-- Contenu principal -->
    <main class="main-content">
      <affairDetailSection :affair="affair" @showSira="openMobileTree('sira')" />
    </main>

    <!-- Panneau latéral droit : commentaires collaborateurs -->
    <affairCommentsDrawer
      :isOpen="isCommentsOpen"
      :affairId="affairId"
      :documents="latestDocuments"
      :unreadCount="unreadCommentsCount"
      :latestUnread="latestUnreadComment"
      :canShare="authStore.canEdit"
      @toggle="toggleComments"
      @share="openShareDossierModal"
      @openDocument="openDocumentById"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import sidebar from '../../../components/navbar/sidebar.vue';
import affairTree from '../../../components/navbar/affairTree.vue';
import affairDetailSection from '../../../components/sections/workspace/affairDetailSection.vue';
import affairCommentsDrawer from '../../../components/sections/workspace/affairCommentsDrawer.vue';
import { useAffairDocuments } from '../../../composables/useAffairDocuments';
import { useAuthStore } from '../../../stores/authStore';
import type { DossierDocument } from '../../../stores/documentStore';

const authStore = useAuthStore();
const affair = useAffairDocuments();
const {
  affairId,
  documents,
  latestDocuments,
  openDocument,
  openDocDetails,
  openVersionsModal,
  dossier,
  isCommentsOpen,
  unreadCommentsCount,
  latestUnreadComment,
  toggleComments,
  openShareDossierModal,
  openDocumentById,
} = affair;

const activeTreeTab = ref<'folders' | 'sira'>('folders');
const isMobileTreeOpen = ref(false);

function openMobileTree(tab: 'folders' | 'sira') {
  activeTreeTab.value = tab;
  if (typeof window === 'undefined' || window.innerWidth < 1024) {
    isMobileTreeOpen.value = true;
  }
}

function onTreeOpenDocument(doc: DossierDocument) {
  isMobileTreeOpen.value = false;
  void openDocument(doc);
}

watch(affairId, () => {
  isMobileTreeOpen.value = false;
});
</script>

<style scoped>
/* === LAYOUT PRINCIPAL === */
.main-layout {
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #f9fafb;
}

.mobile-affair-bar {
  display: none;
}

.tree-drawer-wrap {
  display: contents;
}

.main-content {
  flex: 1;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f1f3f5;
}

@media (max-width: 1023px) {
  .main-layout {
    flex-direction: column;
  }

  .mobile-affair-bar {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.75rem;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    flex-shrink: 0;
    overflow-x: auto;
  }

  .mobile-bar-btn {
    position: relative;
    flex: 1 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.45rem 0.7rem;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #334155;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
  }

  .mobile-bar-btn.is-active {
    background: #eff6ff;
    border-color: var(--primary-color, #005792);
    color: var(--primary-color, #005792);
  }

  .bar-icon {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  .mobile-unread-badge {
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    background: var(--primary-color, #005792);
    color: #ffffff;
    font-size: 0.68rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .tree-drawer-wrap {
    display: none;
  }

  .tree-drawer-wrap.is-mobile-open {
    position: fixed;
    inset: 0;
    bottom: calc(66px + env(safe-area-inset-bottom, 0px));
    z-index: 90;
    display: flex;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(2px);
  }
}
</style>
