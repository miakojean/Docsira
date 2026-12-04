# Guide & Idées pour un Design Mobile Unique — DocSira PWA

Ce document propose une direction artistique et UX **pensée nativement pour le téléphone** pour `docsira_pwa`, adaptée au métier de gestion de dossiers clients et documents juridiques (tout en conservant l'identité visuelle DocSira `#005792` / `#002945`).

---

## 1. Le principe fondamental : passer du "Desktop réduit" à une vraie "App Mobile"

Actuellement, `docsira_pwa` réutilise les composants desktop adaptés par des `@media queries` (grilles rétrécies, tableaux scrollables, dropdowns centrés, modales classiques). Pour obtenir un **design téléphone unique et fluide**, l'interface mobile doit suivre 4 règles clés :

1. **Zone du pouce (Thumb Zone)** : placer les actions principales (navigation, bouton `+ Ajouter / Scanner`, validation de formulaire, menus d'actions) dans le **tiers inférieur** de l'écran.
2. **Zéro surcharge horizontale** : remplacer les tableaux multi-colonnes (`<table>`) et les grilles à trop petites vignettes par des **cartes liste empilées** ou des grilles 2 colonnes épurées.
3. **Bottom Sheets au lieu de Modales / Popups** : sur mobile, les menus `⋮`, filtres de tri et formulaires courts doivent glisser depuis le bas de l'écran (avec poignée de fermeture) plutôt que d'apparaître en petit cadre flottant ou menu collé au bord.
4. **Action immédiate en 1 tap** : scanner un document avec l'appareil photo, appeler un client, partager un dossier par WhatsApp/Email via le menu natif du téléphone.

---

## 2. Identité Visuelle Mobile DocSira

- **Palette épurée (Light-First, haute lisibilité en extérieur)** :
  - Fond principal : `#F4F6FA` (doux, fait ressortir les cartes blanches `#FFFFFF`).
  - Bleu signature DocSira : `#005792` (CTA principaux, onglet actif, progression).
  - Bleu nuit juridique : `#002945` (titres importants, bannière d'accueil).
  - Vert statut terminé : `#10B981` / `#7AC17A`.
- **Top App Bar mobile dédiée (56px sticky)** :
  - À gauche : logo miniature DocSira + titre court de la page (`Accueil`, `Dossiers`, `Clients`, etc.) ou flèche retour `←` dans un sous-écran (`affairs/[id].vue`).
  - À droite : bouton recherche loupe (dépliable) + pastille avatar utilisateur (accès rapide Profil/Paramètres).
- **Cartes "Tactiles"** :
  - `border-radius: 16px`, ombre très légère (`0 2px 10px rgba(15, 23, 42, 0.05)`), espacement confortable (`12px` à `16px`) et effet d'enfoncement au toucher (`active:scale-[0.98]`).

---

## 3. Repenser la Navigation (`sidebar.vue`)

### Problème actuel sur mobile
La barre actuelle dans `app/components/navbar/sidebar.vue` contient 6 onglets + le bouton Déconnexion en défilement horizontal, ce qui oblige l'utilisateur à scroller pour trouver `Support` ou `Paramètres` et expose `Déconnexion` en permanence en bas à droite.

### Idée recommandée : Bottom Tab Bar fixe à 5 emplacements (sans scroll)

| Position | Élément | Rôle |
| :---: | :--- | :--- |
| 1 | **Accueil** | Dashboard, urgences et échéances du jour |
| 2 | **Dossiers** | Workspace (liste + recherche + filtres rapides) |
| 3 (Centre) | **Bouton `+` (BLEU `#005792`)** | **Menu d'action rapide (Bottom Sheet)** : *Nouveau dossier*, *Nouveau client*, *Prendre une photo / Scanner un document* |
| 4 | **Clients** | Répertoire clients avec appel / email en 1 tap |
| 5 | **Menu (`Plus`)** | Ouvre un tiroir élégant contenant : **Archives**, **Corbeille**, **Paramètres**, **Collaborateurs**, **Support / Tutoriels** et **Déconnexion** |

> **Gain immédiat** : plus aucun scroll horizontal dans la barre du bas, accès direct à l'action la plus fréquente au centre, et déconnexion sécurisée dans le menu `Plus` pour éviter les clics accidentels.

---

## 4. Améliorations Écran par Écran

### A. Accueil (`dashboardSection.vue`)
- **En-tête compact** : salutation courte (`Bonjour {Prénom}`) + **2 à 3 tuiles KPI horizontales** (`En cours`, `Terminés`, `Échéances aujourd'hui`) directement actionnables.
- **Échéances prioritaires avant le calendrier** : sur téléphone, afficher d'abord **"À faire aujourd'hui / Prochaines deadlines"** en cartes compactes avec bouton `+ Fixer`, puis le calendrier mensuel en bloc repliable ("Voir le calendrier complet") pour éviter un scroll trop long.
- **Graphiques swipeables (Carousel horizontal)** : placer le Donut et l'Évolution 6 mois dans un conteneur horizontal avec `scroll-snap-type: x mandatory` et 2 petits points indicateurs en dessous, plutôt qu'empilés l'un sur l'autre.

### B. Workspace & Archives (`sectionWorkspace.vue`, `sectionArchives.vue`)
- **Mode Vue Liste par défaut sur mobile (avec bascule Liste / Dossiers)** :
  - Sur desktop, les icônes de dossiers 3D (`affairsCards.vue`, `ArchiveDateFolderCard.vue`) sont très visuelles. Sur mobile, une **carte horizontale compacte** affiche beaucoup mieux :
    - Icône couleur statut + Titre du dossier + Nom du client
    - Référence (`AFF-2026-...`) + barre de progression SIRA (`60%`)
    - Bouton `⋮` bien dimensionné (`44x44px`) qui ouvre un **Bottom Sheet** d'actions (`Ouvrir`, `Partager`, `Modifier`, `Archiver`, `Supprimer`).
- **Filtres par "Pills" défilantes (Filter Chips)** :
  - Remplacer les 2 gros `<select>` empilés (`Statut`, `Trier par`) par une ligne horizontale scrollable de pastilles (`Tous`, `Nouveau`, `En cours`, `En attente`, `Bloqué`, `Terminé`) + 1 bouton icône `⇅ Trier` ouvrant un Bottom Sheet.
- **Archives (`sectionArchives.vue` / `archiveDossiersTab.vue`)** :
  - Afficher les grands dossiers datés (`ArchiveDateFolderCard`) sous forme de **tuiles propres ou liste datée** (`04 déc. 2026 · 8 dossiers`) avec un badge bleu `#005792` discret et action d'ouverture immédiate.

### C. Détail d'un Dossier (`pages/dashboard/affairs/[id].vue` & `affairDetailSection.vue`)
- **Header épuré + Onglets segmentés collés en haut** :
  - Ligne 1 : `←` | Titre du dossier + Référence | Bouton `⋮` (Partager lien dossier, Détails).
  - Ligne 2 (Segmented Control iOS/Material) :
    - `Pièces (N)` | `Suivi SIRA (60%)` | `Équipe (N)`
  - Ainsi, l'utilisateur bascule d'un glissement ou d'un tap entre les documents, le graphe SIRA et les commentaires sans ouvrir de tiroirs superposés !
- **Stepper SIRA visuel en haut des Pièces** :
  - Petite barre de progression horizontale cliquable (`Identification` → `Constitution` → `Procédures` → `Livrables` → `Clôture`) permettant de filtrer ou visualiser l'étape en cours d'un coup d'œil.
- **Cartes de documents adaptées au tactile (`myfileCards.vue`)** :
  - Vignette format (`PDF`, `DOCX`, `IMG`) colorée à gauche, titre sur 2 lignes + taille + version (`v2`) + badge catégorie SIRA au centre, et bouton `⋮` à droite (ou tap direct = prévisualisation).
- **FAB `+` en bas à droite** : ouvre un Bottom Sheet avec 2 choix clairs : **Prendre une photo (Caméra)** ou **Choisir un fichier (PDF / Word / Image)**.

### D. Clients & Corbeille (`sectionCustomers.vue`, `customerCard.vue`, `sectionTrash.vue`)
- **Fiches Clients (`customerCard.vue`)** :
  - Ajouter **2 boutons d'action directe** sur la carte mobile : icône **Téléphone** (`tel:...`) et **Email** (`mailto:...`) pour contacter un client instantanément depuis le PWA, plus tap sur la carte → liste de ses dossiers.
  - Index ou recherche rapide persistante en haut.
- **Corbeille (`sectionTrash.vue`)** :
  - Sur mobile (`< 768px`), **remplacer le tableau `<table>` horizontal** par des cartes empilées :
    - Titre + référence + type (`Dossier` / `Document` / `Client`) + date de mise à la corbeille
    - Deux boutons explicites en bas de carte : `Restaurer` (bleu `#005792`) et `Supprimer` (rouge discret) — fini le scroll horizontal dans un tableau !

### E. Paramètres & Collaborateurs (`sectionSettings.vue`, `collaboratorSettings.vue`)
- Conserver le bandeau d'onglets sticky en haut (`sideTools.vue`), formulaires en 1 colonne pleine largeur (`min-height: 44px` sur tous les inputs et boutons).
- Bouton **Enregistrer** collé ou bien visible en bas de section, et carte d'invitation collaborateur avec copie du code d'accès en 1 tap (`navigator.clipboard.writeText`).

### F. Visionneuse de Documents (`filePreviewModale.vue`)
- Mode plein écran immersif (`100dvh`) avec en-tête minimal (`← Fermer`, titre tronqué, version `v2`) et **barre d'outils en bas** (zone du pouce) :
  - Zoom `-` / `+` pour PDF
  - `Nouvelle version`
  - `Télécharger`
  - **`Partager`** (via `navigator.share` sur téléphone pour envoyer le document directement sur WhatsApp, Mail, AirDrop, etc.).

---

## 5. Fonctionnalités "Spécial Téléphone" pour démarquer DocSira PWA

1. **Web Share API (`navigator.share`)** :
   - Lors du partage d'un lien dossier/document (`shareModale.vue`), proposer un bouton **"Partager via..."** qui ouvre la feuille de partage native Android/iOS (WhatsApp, Gmail, Messages, etc.).
2. **Web Share Target dans `nuxt.config.ts`** :
   - Ajouter `share_target` dans le `manifest` PWA pour permettre à l'utilisateur, lorsqu'il reçoit un PDF dans WhatsApp ou Gmail, de choisir **"Partager vers DocSira"** et de déposer directement la pièce dans un dossier !
3. **Bannière d'installation intelligente ("Ajouter à l'écran d'accueil")** :
   - Écouter `beforeinstallprompt` (Android/Chrome) et afficher un guide discret iOS Safari (`Partager → Sur l'écran d'accueil`) sur l'écran d'accueil tant que l'app n'est pas en mode `standalone`.
4. **Raccourcis d'icône d'application (`shortcuts` dans le manifest PWA)** :
   - Appui long sur l'icône DocSira sur l'écran d'accueil du téléphone → accès direct à **"Nouveau dossier"**, **"Scanner un document"** ou **"Mes dossiers"**.
5. **Mode hors-ligne clair & file d'attente** :
   - Bandeau discret en haut lorsque hors connexion (`useNetworkStatus()`), désactivation gracieuse des boutons d'écriture avec explication claire.

---

## 6. Architecture Technique Recommandée dans `docsira_pwa`

Pour garder un code propre sans alourdir la version desktop/tablette :

1. **Créer un composable `app/composables/useDevice.ts`** (`isMobile` réactif basé sur `matchMedia('(max-width: 1023px)')`) et des **Layouts Nuxt** (`app/layouts/app-shell.vue`) pour factoriser la top bar mobile + la bottom tab bar une seule fois au lieu de répéter `<sidebar />` dans chaque page.
2. **Créer 3 briques UI réutilisables dédiées mobile** :
   - `app/components/mobile/BottomSheet.vue` : tiroir glissable réutilisable pour tous les menus `⋮`, tris et formulaires rapides.
   - `app/components/mobile/MobileTabBar.vue` : bottom bar à 5 emplacements avec bouton central `+` et tiroir `Plus`.
   - `app/components/mobile/MobileHeader.vue` : barre supérieure compacte avec retour arrière, titre contextuel et action rapide.
3. **Ordre de priorité conseillé (Phases rapides)** :
   - **Étape 1 (Impact maximal)** : `MobileTabBar` + `BottomSheet` d'actions globales (`+`) et menus `⋮`.
   - **Étape 2** : Vue **Dossier (`affairs/[id].vue`)** par onglets (`Pièces` / `SIRA` / `Équipe`) + `Customer` / `Trash` en cartes mobiles (sans `<table>`).
   - **Étape 3** : **Workspace & Archives** avec bascule Liste compacte + Filter Chips + `navigator.share` + `share_target` PWA.

