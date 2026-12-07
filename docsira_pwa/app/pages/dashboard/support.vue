<template>
  <sectionSupport />
</template>

<script setup lang="ts">
import sectionSupport from '../../components/sections/support/sectionSupport.vue';
import { useConfigureMobileHeader } from '../../composables/useMobileHeader';

definePageMeta({ layout: 'mobile' });

useConfigureMobileHeader(() => ({
  title: 'Support & Tutoriels',
  showBack: true,
  backTo: '/dashboard',
}));
</script>
