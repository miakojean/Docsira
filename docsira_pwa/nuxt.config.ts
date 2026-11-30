// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@pinia/colada-nuxt', '@pinia-orm/nuxt', '@vite-pwa/nuxt', '@vue-api/nuxt', 'pinia-plugin-unstorage/nuxt'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
})
