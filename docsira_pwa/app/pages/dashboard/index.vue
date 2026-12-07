<template>
  <dashboardSection class="dashboard-section" />
</template>

<script setup lang="ts">
import dashboardSection from '../../components/sections/dashboard-section/dashboardSection.vue';

definePageMeta({ layout: 'mobile' });
</script>

<style scoped>
.dashboard-section {
  flex: 1;
}
</style>
