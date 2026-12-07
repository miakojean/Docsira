<template>
  <MobileTabBar />
</template>

<script setup lang="ts">
import MobileTabBar from '../mobile/MobileTabBar.vue';

defineProps({
  defaultReduced: { type: Boolean, default: false },
});
</script>
