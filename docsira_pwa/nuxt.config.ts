import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,
  modules: [
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
  ],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: true,
    },
  },

  runtimeConfig: {
    apiTarget: process.env.NUXT_API_TARGET || process.env.VITE_API_URL || 'http://127.0.0.1:8000',
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || '/api',
    },
  },

  app: {
    head: {
      title: 'DocSira',
      htmlAttrs: { lang: 'fr' },
      meta: [
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1, viewport-fit=cover',
        },
        { name: 'theme-color', content: '#005792' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'DocSira' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600,
    },
    manifest: {
      id: '/',
      name: 'DocSira',
      short_name: 'DocSira',
      description: 'Gestion documentaire et dossiers juridiques DocSira',
      theme_color: '#005792',
      background_color: '#F4F6FA',
      display: 'standalone',
      orientation: 'portrait-primary',
      lang: 'fr',
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
      shortcuts: [
        {
          name: 'Scanner un document',
          short_name: 'Scanner',
          url: '/dashboard/affairs?scan=1',
          icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
        },
        {
          name: 'Nouveau dossier',
          short_name: 'Nouveau dossier',
          url: '/dashboard/affairs?new=1',
          icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
        },
        {
          name: 'Mes dossiers',
          short_name: 'Dossiers',
          url: '/dashboard/affairs',
          icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
        },
      ],
      share_target: {
        action: '/share-target',
        method: 'POST',
        enctype: 'multipart/form-data',
        params: {
          title: 'title',
          text: 'text',
          url: 'url',
          files: [
            {
              name: 'files',
              accept: [
                'application/pdf',
                'image/*',
                '.doc',
                '.docx',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              ],
            },
          ],
        },
      },
    },
    generateSW: {
      navigateFallback: '/',
      navigateFallbackAllowlist: [/^\/(?!api\/|share-target)/],
      navigateFallbackDenylist: [/^\/api\//, /^\/share-target/],
      globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      runtimeCaching: [
        {
          urlPattern: ({ url }) =>
            url.pathname === '/share-target' ||
            url.pathname.startsWith('/api/') ||
            url.pathname.startsWith('/account/') ||
            url.pathname.startsWith('/Client/') ||
            url.pathname.startsWith('/affairs/') ||
            url.pathname.startsWith('/sira/'),
          handler: 'NetworkOnly',
        },
        {
          urlPattern: ({ request, url }) =>
            request.method === 'GET' &&
            url.origin === self.location.origin &&
            !url.pathname.startsWith('/api/') &&
            !url.pathname.startsWith('/account/') &&
            !url.pathname.startsWith('/Client/') &&
            !url.pathname.startsWith('/affairs/') &&
            !url.pathname.startsWith('/sira/') &&
            url.pathname !== '/share-target',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'docsira-app-runtime',
            expiration: {
              maxEntries: 250,
              maxAgeSeconds: 7 * 24 * 60 * 60,
            },
          },
        },
      ],
    },
    devOptions: {
      enabled: true,
      suppressWarnings: true,
      type: 'classic',
    },
  },
})
