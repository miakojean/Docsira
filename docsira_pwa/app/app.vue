<template>
  <div class="docsira-pwa-root">
    <isConnected
      :visible="notifPopup.isVisible"
      :action-text="notifPopup.myMessage"
      :is-online="notifPopup.isOnline"
    />
    <TutorialManager />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <PwaInstallBanner />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { checkConnection, watchConnection } from './services/network';
import isConnected from './components/tools/isConnected.vue';
import TutorialManager from './components/tutorial/TutorialManager.vue';
import PwaInstallBanner from './components/mobile/PwaInstallBanner.vue';

const notifPopup = ref({
  isVisible: false,
  myMessage: '',
  isOnline: true,
  duration: 5000,
});

let stopWatching: (() => void) | undefined;
let notifTimerId: ReturnType<typeof setTimeout> | undefined;

onMounted(async () => {
  const estEnLigne = await checkConnection().catch(() => true);
  if (!estEnLigne) {
    notifPopup.value.isVisible = true;
    notifPopup.value.isOnline = false;
    notifPopup.value.myMessage = 'Vous êtes actuellement en mode hors-ligne';
  }

  stopWatching = watchConnection((enLigne) => {
    if (notifTimerId) {
      clearTimeout(notifTimerId);
      notifTimerId = undefined;
    }
    notifPopup.value.isVisible = true;
    notifPopup.value.isOnline = enLigne;
    if (enLigne) {
      notifPopup.value.myMessage = 'Vous êtes connecté à internet';
      notifTimerId = setTimeout(() => {
        notifPopup.value.isVisible = false;
      }, notifPopup.value.duration);
    } else {
      notifPopup.value.myMessage = 'Vous êtes actuellement en mode hors-ligne';
    }
  }, estEnLigne);
});

onUnmounted(() => {
  stopWatching?.();
  if (notifTimerId) clearTimeout(notifTimerId);
});
</script>
