# Guide Technique — DocSira PWA

Ce document explique simplement et concrètement comment la **PWA (Progressive Web App)** de DocSira a été construite, les fichiers et bouts de code clés, les commandes à connaître et les pièges à éviter.

---

## 1. C'est quoi une PWA (et comment tourne DocSira) ?

Une **PWA** est une application web qui peut s'installer sur l'écran d'accueil d'un téléphone (Android / iPhone) comme une vraie application mobile, s'ouvrir en plein écran (sans barre d'adresse) et rester consultable même sans connexion internet.

```mermaid
flowchart LR
    Phone["Téléphone (Chrome / Safari)"] -->|"HTTPS (ngrok ou prod)"| Nuxt["Serveur Nuxt / Nitro (port 3000)"]
    Phone <-->|"Cache local & hors-ligne"| SW["Service Worker (sw.js) + localStorage"]
    Nuxt -->|"Proxy /api/**"| Django["Backend Django (port 8000)"]
```

Pour qu'un navigateur considère un site comme **installable en PWA**, il faut 4 éléments obligatoires :
1. **HTTPS** (ou `localhost`) : obligatoire sur Android/iOS pour activer le Service Worker et l'installation en 1 clic.
2. **Un fichier Manifeste (`manifest.webmanifest`)** : décrit le nom, les couleurs, les icônes (`192x192` et `512x512`) et le mode plein écran (`standalone`).
3. **Un Service Worker (`sw.js`)** : un script en arrière-plan qui met en cache les fichiers de l'application pour qu'elle démarre vite et fonctionne hors-ligne.
4. **Une interface responsive mobile** : adaptée aux écrans de téléphone (barre de navigation en bas, header collant, modales en tiroir `BottomSheet`).

---

## 2. Stack technique utilisée (`docsira_pwa/package.json`)

| Technologie | Version | Rôle |
|---|---|---|
| **Nuxt** | `4.7.0` | Framework Vue 3 + serveur Nitro intégré (`ssr: false`, mode SPA) |
| **@vite-pwa/nuxt** | `2.0.5` | Génère automatiquement le `manifest.webmanifest`, le Service Worker Workbox (`sw.js`) et capture l'événement d'installation |
| **Pinia** | `4.1.0` | Gestion d'état (stores : `authStore`, `dossierStore`, `clientStore`, `documentStore`, `notificationStore`, `commentStore`) |
| **Tailwind CSS + DaisyUI** | `4.3.5` / `5.8.3` | Mise en page et styles |
| **pdfjs-dist / mammoth** | `6.5.x` / `1.13.x` | Aperçu des fichiers PDF et Word (`.docx`) directement dans le navigateur |

> **Différence avec le logiciel Desktop (Tauri) :** `docsira_pwa` n'utilise aucun import `@tauri-apps/*`. Tout passe par des API web standard (`fetch`, `localStorage`, `Service Worker`, `Web Share`).

---

## 3. Les 4 piliers du code PWA

### Pilier 1 : Configuration centrale (`docsira_pwa/nuxt.config.ts`)

C'est le cerveau de la PWA. On y configure 5 choses essentielles :

1. **Mode SPA (`ssr: false`) + balises `<head>`** :
   ```ts
   ssr: false,
   app: {
     head: {
       meta: [
         { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
         { name: 'theme-color', content: '#005792' },
         { name: 'mobile-web-app-capable', content: 'yes' },
         { name: 'apple-mobile-web-app-capable', content: 'yes' },
         { name: 'apple-mobile-web-app-title', content: 'DocSira' },
       ],
       link: [
         { rel: 'manifest', href: '/manifest.webmanifest' },
         { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
       ],
     },
   }
   ```
   - Mettre `{ rel: 'manifest', href: '/manifest.webmanifest' }` directement dans `app.head.link` garantit que le navigateur voit le manifeste dès le premier octet HTML, même avec `ssr: false`.

2. **Le Manifeste PWA (`pwa.manifest`)** :
   - Définit `name: 'DocSira'`, `display: 'standalone'` (plein écran), `start_url: '/'`, `theme_color: '#005792'`.
   - Déclare les icônes dans `docsira_pwa/public/` : `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png` (icône adaptative Android) et `apple-touch-icon.png` (`180x180` pour iOS).
   - Ajoute des **raccourcis appui long (`shortcuts`)** (*Scanner un document*, *Nouveau dossier*, *Mes dossiers*) et une **cible de partage (`share_target`)** pour envoyer un PDF/image depuis une autre app vers DocSira.

3. **Le Service Worker Workbox (`pwa.generateSW`)** :
   ```ts
   generateSW: {
     navigateFallback: '/',
     navigateFallbackAllowlist: [/^\/(?!api\/|share-target)/],
     navigateFallbackDenylist: [/^\/api\//, /^\/share-target/],
     globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
     runtimeCaching: [
       // Les appels API ne sont jamais servis depuis un vieux cache SW
       { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), handler: 'NetworkOnly' },
       // Les pages et chunks JS/CSS de l'app sont mis en cache pour fonctionner hors-ligne
       { urlPattern: ({ request, url }) => request.method === 'GET' && url.origin === self.location.origin && !url.pathname.startsWith('/api/'), handler: 'NetworkFirst' },
     ],
   }
   ```

4. **Support du mode dev et de ngrok** :
   - `devOptions: { enabled: true, suppressWarnings: true, type: 'classic' }` : active le Service Worker même avec `npm run dev`. `type: 'classic'` est indispensable car Workbox utilise `importScripts()`.
   - `vite: { server: { allowedHosts: true } }` : autorise les domaines de tunnel comme `*.ngrok-free.dev`.

5. **Capture précoce du prompt d'installation** :
   - `client: { installPrompt: true }` injecte un mini script dans `<head>` (`window.__vitePwaInstallPrompt`) qui intercepte l'événement `beforeinstallprompt` avant même que Vue ait fini de démarrer.

---

### Pilier 2 : Installation en 1 clic sur l'écran d'accueil

Deux fichiers gèrent toute l'expérience d'installation :

1. **La logique (`docsira_pwa/app/composables/usePwaInstall.ts`)** :
   - Détecte si l'app est déjà installée (`display-mode: standalone` ou `navigator.standalone`).
   - Détecte l'environnement : **iOS**, **navigateur intégré** (WhatsApp, Messenger, Instagram), **HTTPS / HTTP local** (`window.isSecureContext`).
   - Écoute `beforeinstallprompt` (et lit aussi `nuxtApp.$pwa.showInstallPrompt`).
   - Quand l'utilisateur clique sur la pastille (`triggerInstall()`):
     - **Android (Chrome / Edge / Samsung Internet en HTTPS)** : appelle directement `promptEvent.prompt()` (ou `livePwa.install()`), ce qui ouvre la fenêtre native Android **« Installer l'application »** en 1 clic.
     - **iOS Safari / Navigateur intégré / HTTP local** : ouvre un guide clair en `BottomSheet` expliquant l'étape à faire (sur iPhone, Apple interdit techniquement l'installation automatique en JS).
   - Mémorise la fermeture (`✕`) pendant 3 jours dans `localStorage` (`docsira_pwa:install_dismissed_until`).

2. **L'interface (`docsira_pwa/app/components/mobile/PwaInstallBanner.vue`)** :
   - Affiche une pastille discrète en bas de l'écran après 2 secondes (au-dessus de la barre de navigation dans le dashboard, ou en bas sur l'écran de connexion).
   - Un bouton permanent **« Installer sur l'écran d'accueil »** est aussi disponible dans le tiroir **Menu** (`MobileTabBar.vue`) tant que l'app n'est pas installée.

---

### Pilier 3 : Mode hors-ligne et cache des données

Pour que l'utilisateur puisse continuer à naviguer entre **Accueil**, **Dossiers**, **Clients** et **Archivage** et consulter ses dossiers/documents même sans internet :

1. **Détection réseau (`docsira_pwa/app/services/network.ts`)** :
   - Écoute les événements natifs `window.addEventListener('online' / 'offline')` et expose `isOnline`.
   - `app.vue` + `isConnected.vue` + `layouts/mobile.vue` affichent le message **« Vous êtes actuellement en mode hors-ligne »** dès la perte de connexion.
   - Les boutons de modification (ajout, édition, suppression, upload) se désactivent proprement (`:disabled="!isOnline"`).

2. **Préchargement des pages (`docsira_pwa/app/layouts/mobile.vue`)** :
   ```ts
   onMounted(() => {
     if (!isOnline.value) return;
     for (const path of ['/dashboard', '/dashboard/affairs', '/dashboard/Customer', '/dashboard/archives', '/dashboard/settings']) {
       void preloadRouteComponents(path).catch(() => {});
     }
   });
   ```
   - Dès que l'utilisateur est en ligne, Nuxt précharge les composants JS/CSS des onglets principaux. Si la connexion coupe ensuite, changer d'onglet reste instantané.

3. **Cache local des données dans les stores Pinia (`localStorage`)** :
   - `dossierStore.ts` : met en cache `allDossiers`, `archiveFolders` et `archivedDossiers`.
   - `documentStore.ts` : met en cache `allDocuments` et les documents de chaque dossier (`docsira_pwa:affair_docs_cache:<id>`). En cas d'échec réseau, il recharge depuis le cache au lieu de vider la liste.
   - `clientStore.ts` : met en cache `clients` et `archivedClients`.

---

### Pilier 4 : Connexion au Backend Django & Sécurité

- **Proxy API Nitro (`docsira_pwa/server/api/[...path].ts`)** :
  - Toutes les requêtes du frontend partent vers `/api/...` (même origine que la PWA, donc **zéro problème CORS**).
  - Nitro les relaie automatiquement vers `NUXT_API_TARGET` (par défaut `http://127.0.0.1:8000`, votre backend Django).
- **Authentification (`docsira_pwa/app/middleware/auth.global.ts` + `services/api.ts`)** :
  - Le token JWT et l'utilisateur sont stockés localement (`authStore.json` via stockage web).
  - En cas d'erreur `401`, `api.ts` tente automatiquement un `refreshAuthToken()` avant de déconnecter.
- **Partage de fichiers depuis Android (`docsira_pwa/server/routes/share-target.post.ts`)** :
  - Reçoit les fichiers envoyés via le menu « Partager » du téléphone vers DocSira.

---

## 4. Architecture de l'interface mobile

| Fichier | Rôle |
|---|---|
| `app/layouts/mobile.vue` | Squelette principal : `MobileHeader` en haut, bannière hors-ligne, contenu centré, `MobileTabBar` en bas |
| `app/components/mobile/MobileHeader.vue` | Logo, titre dynamique, bouton loupe (recherche), menu `⋮`, bulle de profil (Notifications, Paramètres, Déconnexion) |
| `app/composables/useMobileHeader.ts` | Permet à chaque page de configurer le header (`title`, `searchable`, `showBack`...). Utilise un `activeOwner` unique pour éviter qu'une ancienne page démontée n'efface la loupe de la nouvelle page |
| `app/components/mobile/MobileTabBar.vue` | Barre flottante arrondie en bas (Accueil, Dossiers, Clients, Archivage, Menu) + tiroir `BottomSheet` |
| `app/components/mobile/BottomSheet.vue` | Tiroir mobile qui glisse depuis le bas pour les menus, tris, détails d'échéances et guides |
| `app/components/mobile/NotificationCenterSheet.vue` | Centre de notifications (commentaires, nouveaux dossiers, nouveaux clients, dossiers terminés) |

---

## 5. Toutes les commandes utiles

Toutes les commandes ci-dessous s'exécutent dans le dossier `docsira_pwa` (sauf `ngrok` qui se lance n'importe où) :

### 1. Lancer en mode développement (rechargement à chaud)
```powershell
cd docsira_pwa
npm run dev
```
Le serveur démarre sur `http://localhost:3000`.

### 2. Vérifier les erreurs TypeScript
```powershell
cd docsira_pwa
node ..\node_modules\vue-tsc\bin\vue-tsc.js -b --noEmit
```

### 3. Compiler la version de production (génère le vrai `sw.js` avec tous les fichiers en cache)
```powershell
cd docsira_pwa
npm run build
```
Cela crée le dossier `docsira_pwa/.output/` contenant `.output/server/index.mjs` et `.output/public/sw.js`.

### 4. Lancer le serveur de production compilé
```powershell
$env:PORT='3000'; $env:NITRO_PORT='3000'; $env:HOST='0.0.0.0'
node docsira_pwa/.output/server/index.mjs
```
*(Ou simplement `npm run preview` depuis `docsira_pwa`.)*

### 5. Exposer en HTTPS pour tester la vraie installation PWA sur téléphone

**Option A — Avec ngrok (le plus simple, fonctionne en 4G/Wi-Fi) :**
```powershell
ngrok http 3000
```
Ouvrez l'URL `https://....ngrok-free.dev` affichée par ngrok dans **Chrome** (Android) ou **Safari** (iPhone).

**Option B — Par câble USB Android (sans tunnel) :**
```powershell
adb reverse tcp:3000 tcp:3000
```
Puis ouvrez `http://localhost:3000` dans Chrome sur le téléphone (`localhost` est considéré comme sécurisé par Android).

---

## 6. Les pièges rencontrés (et comment les éviter)

| Problème rencontré | Cause technique | Solution appliquée |
|---|---|---|
| Pas d'installation en 1 clic en scannant le QR code LAN (`http://192.168.x.x:3000`) | Android bloque le Service Worker et `beforeinstallprompt` en HTTP non sécurisé | Utiliser HTTPS (`ngrok` ou déploiement) ou `localhost` via `adb reverse` |
| `Blocked request. This host is not allowed` avec ngrok | Vite bloque par défaut les noms de domaine externes | Ajout de `vite.server.allowedHosts: true` dans `nuxt.config.ts` |
| L'installation montrait le guide au lieu d'installer directement en `nuxt dev` | `devOptions.type: 'module'` faisait planter le Service Worker Workbox qui appelle `importScripts()` | Passé à `devOptions.type: 'classic'` |
| `<link rel="manifest">` absent du HTML initial | Avec `ssr: false`, `<NuxtPwaManifest />` ne s'exécutait qu'après le montage JS | Ajout direct de `{ rel: 'manifest', href: '/manifest.webmanifest' }` dans `app.head.link` |
| Un ami ne voyait pas le bouton d'installation sur son Samsung | 1) La pastille était masquée sur `/login`, 2) Lien ouvert dans la WebView WhatsApp | Affichée dès la page de connexion + détection des navigateurs intégrés (`⋮ → Ouvrir dans Chrome`) |
| La loupe disparaissait en changeant d'onglet dans la PWA | `onUnmounted()` de l'ancienne page remettait `headerState.searchable = false` après le `setup()` de la nouvelle | Ajout d'un verrou `activeOwner` dans `useMobileHeader.ts` |
| Navigation bloquée ou pages vides hors-ligne | Chunks de routes non préchargés et absence de cache local dans `clientStore`/`documentStore` | Préchargement des routes dans `mobile.vue` + cache `localStorage` + règle `NetworkFirst` dans `generateSW` |

