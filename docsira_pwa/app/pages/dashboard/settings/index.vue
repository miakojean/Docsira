<template>
  <div class="settings-page-wrap">
    <sideTools />
    <sectionSettings @update="handleModal" />

    <succesModale
      :isOpen="isModaleOpen"
      @close="handleModal"
      modaleTitle="Informations mises à jour"
      title="Informations mises à jour"
      subtitle="Vos informations ont été mises à jour et sauvegardées."
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import sideTools from '../../../components/navbar/sideTools.vue';
import sectionSettings from '../../../components/sections/settings/sectionSettings.vue';
import succesModale from '../../../components/modale/succesModale.vue';

definePageMeta({ layout: 'mobile' });

const isModaleOpen = ref<boolean>(false);

function handleModal() {
  isModaleOpen.value = !isModaleOpen.value;
}
</script>

<style scoped>
.settings-page-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
}
</style>
