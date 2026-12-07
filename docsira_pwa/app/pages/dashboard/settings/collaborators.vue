<template>
  <div class="settings-page-wrap">
    <sideTools />
    <collaboratorSettings />
  </div>
</template>

<script setup lang="ts">
import sideTools from '../../../components/navbar/sideTools.vue';
import collaboratorSettings from '../../../components/sections/settings/collaboratorSettings.vue';

definePageMeta({ layout: 'mobile' });
</script>

<style scoped>
.settings-page-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
}
</style>
