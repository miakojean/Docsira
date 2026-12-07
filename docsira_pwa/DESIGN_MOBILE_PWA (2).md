# Cahier des Charges UX/UI & Architecture — DocSira PWA (Mobile-Only)

Ce document définit la direction artistique, l'ergonomie tactile et l'architecture front-end de **DocSira PWA**, une application web pensée **exclusivement pour une utilisation sur smartphone** dans le secteur juridique et de la gestion de dossiers clients.

---

## 1. Principes Fondamentaux (Mobile-Only First)

L'interface abandonne totalement les paradigmes de bureau (tableaux multi-colonnes, listes denses, survols à la souris, modales centrées) au profit d'une ergonomie native mobile :

1. **Ergonomie de la Zone du Pouce (Thumb Zone)** : Les actions principales (navigation globale, boutons d'ajout contextuels, validation de formulaires, menus d'actions) sont ancrées dans le **tiers inférieur** de l'écran.
2. **Zéro Tableau ni Liste Plate** : Aucun tableau (`<table>`) ni liste textuelle brute. Toutes les données métiers (dossiers, documents, clients, éléments supprimés) sont présentées sous forme de **cartes autonomes et tactiles**.
3. **Bottom Sheets Systématiques** : Les menus contextuels (`⋮`), panneaux de filtres/tris et formulaires rapides s'ouvrent via des tiroirs glissants depuis le bas de l'écran (avec poignée de fermeture tactile et geste *swipe-down*).
4. **Cibles Tactiles Normalisées** : Toutes les zones interactives respectent une taille minimale de **44×44 px** avec un espacement suffisant pour éviter les erreurs de frappe en mobilité.
5. **Actions Métiers en 1 Tap** : Numérisation via l'appareil photo, appel téléphonique direct, envoi d'e-mail et partage natif (WhatsApp, AirDrop, Mail) accessibles sans navigation profonde.

---

## 2. Design System & Identité Visuelle

### Palette Chromatique (Light-First & Contraste Extérieur)
Conçue pour une lisibilité optimale en déplacement ou en salle d'audience :
* **Arrière-plan principal (`--bg-app`)** : `#F4F6FA` (gris bleuté très doux faisant ressortir les surfaces).
* **Surface carte (`--bg-surface`)** : `#FFFFFF`.
* **Bleu Signature DocSira (`--brand-primary`)** : `#005792` (boutons d'action principaux, onglet actif, barres de progression).
* **Bleu Nuit Juridique (`--brand-dark`)** : `#002945` (titres principaux, en-têtes d'accueil, typographie forte).
* **Sémantique Statuts** :
  * Terminé / Validé : `#10B981`
  * En cours : `#005792`
  * En attente : `#F59E0B`
  * Bloqué / Urgent : `#EF4444`

### Composants Structurels Globaux
* **Top App Bar (`56px` sticky, `env(safe-area-inset-top)`)** :
  * *Écrans racines* : Logo miniature DocSira + Titre de la vue (H1 compact `18px` semi-bold) à gauche ; Loupe de recherche dépliable + **Bulle Profil Utilisateur connecté** (initiales ou photo avec pastille de statut en ligne) à droite. **Un appui sur cette bulle redirige directement vers la page Paramètres.**
  * *Sous-écrans* : Bouton retour (`←`, zone tactile `44×44 px`) + Titre tronqué sur 1 ligne + Menu contextuel (`⋮`) / Bulle Profil.
* **Cartes Tactiles** :
  * `border-radius: 16px`, bordure subtile `1px solid #E2E8F0`, ombre légère (`0 2px 10px rgba(15, 23, 42, 0.04)`).
  * Espacement interne : `14px` à `16px`.
  * Micro-interaction au toucher : `active:scale-[0.98] transition-transform duration-150`.

---

## 3. Architecture de Navigation (Bottom Tab Bar)

La barre latérale historique (`sidebar.vue`) est remplacée par une **barre de navigation inférieure fixe à 5 emplacements** (`height: 64px` + `env(safe-area-inset-bottom)`), sans aucun défilement horizontal :

| Position | Élément | Icône | Rôle & Comportement |
| :--- | :--- | :--- | :--- |
| **1** | **Accueil** | Maison | Tableau de bord, urgences et échéances du jour |
| **2** | **Dossiers** | Porte-documents | Workspace complet (cartes dossiers, recherche, filtres) |
| **3** | **Clients** | Utilisateurs | Répertoire clients avec appel et e-mail en 1 tap |
| **4** | **Archivage** | Boîte d'archives | Répertoire des dossiers et éléments archivés |
| **5** | **Menu** | Grille / Plus | Ouvre un **Bottom Sheet** élégant regroupant : **Collaborateurs**, **Paramètres**, **Support**, **Corbeille** et **Déconnexion** |

> **Avantage ergonomique** : Les 4 espaces de travail quotidiens sont accessibles en 1 tap, le profil utilisateur est toujours visible et cliquable en haut à droite vers les Paramètres, et les fonctions secondaires ou sensibles (Corbeille, Déconnexion) sont sécurisées dans le tiroir **Menu**.

---

## 4. Spécifications Écran par Écran

### A. Accueil (`dashboardSection.vue`)
* **En-tête compact** : Salutation personnalisée (*"Bonjour {Prénom}"*) + date du jour.
* **Bandeau KPI Actionnable** : 3 tuiles horizontales côte à côte (*En cours*, *Échéances du jour*, *Terminés*) ; un tap filtre directement la vue Dossiers.
* **Priorités avant le Calendrier** : Affichage immédiat des cartes **"À faire aujourd'hui / Prochaines échéances"** avec bouton `+ Fixer`. Le calendrier mensuel est placé en dessous dans un accordéon repliable (*"Afficher le calendrier complet"*).
* **Analytique Swipeable** : Les graphiques (Donut de répartition + Évolution sur 6 mois) sont regroupés dans un carrousel horizontal (`scroll-snap-type: x mandatory`) avec indicateurs de pagination (dots).

### B. Workspace & Archivage (`sectionWorkspace.vue`, `sectionArchives.vue`)
* **Barre de Filtres par "Pills" (Filter Chips)** :
  * Ligne horizontale défilante de pastilles : `Tous`, `Nouveau`, `En cours`, `En attente`, `Bloqué`, `Terminé`.
  * Bouton icône `⇅ Trier` fixé à droite ouvrant un **Bottom Sheet** de tri (Date, Alphabétique, Progression).
* **Cartes Dossiers Tactiles** :
  * Chaque dossier s'affiche sous forme de carte dédiée : pastille couleur de statut + Titre du dossier (2 lignes max) + Nom du client.
  * Ligne inférieure : Référence (`AFF-2026-...`) + mini-barre de progression **SIRA** (`60%`).
  * À droite : Bouton `⋮` (`44×44 px`) ouvrant un **Bottom Sheet** (*Ouvrir, Partager, Modifier, Archiver, Supprimer*).
* **Archivage (`sectionArchives.vue`)** :
  * Regroupement par périodes sous forme de cartes datées épurées (`04 déc. 2026 · 8 dossiers`) avec badge compteur `#005792` et ouverture immédiate.

### C. Détail d'un Dossier (`pages/dashboard/affairs/[id].vue`)
* **Navigation par Onglets Segmentés (Sticky)** :
  * Sous la Top App Bar, un sélecteur segmenté fixe permet de basculer d'un tap (ou par *swipe* horizontal) entre 3 vues sans superposition de modales :
    1. **Pièces (`N`)**
    2. **Suivi SIRA (`60%`)**
    3. **Équipe (`N`)**
* **Stepper SIRA Interactif (Onglet Pièces)** :
  * Barre d'étapes horizontale compacte (*Identification → Constitution → Procédures → Livrables → Clôture*) permettant de visualiser l'avancement ou de filtrer les pièces par phase.
* **Cartes Documents (`myfileCards.vue`)** :
  * Vignette format colorée (`PDF`, `DOCX`, `IMG`) à gauche, titre sur 2 lignes + poids + version (`v2`) + badge SIRA au centre.
  * Tap sur la carte = ouverture directe de la visionneuse ; tap sur `⋮` = Bottom Sheet d'actions.
* **Bouton Flottant (FAB `+`)** :
  * Ancré en bas à droite (au-dessus de la Tab Bar), ouvre un Bottom Sheet avec 2 choix directs : **Prendre une photo (Caméra)** ou **Importer un fichier**.

### D. Clients (`sectionCustomers.vue`, `customerCard.vue`)
* Barre de recherche persistante en haut de l'écran + filtre rapide.
* **Cartes Clients** : Chaque client est représenté par une carte individuelle affichant son avatar/initiales, son nom/entreprise, le compteur de dossiers actifs et **2 boutons d'action directe** à droite : **Appeler** (`tel:`) et **Écrire** (`mailto:`). Le tap sur la carte ouvre la vue des dossiers liés au client.

### E. Corbeille (`sectionTrash.vue`) — Vue 100 % Cartes
* **Aucune liste ni tableau (`<table>`)** : chaque élément supprimé (qu'il s'agisse d'un **Dossier**, d'un **Document** ou d'un **Client**) est affiché directement sous forme de **carte autonome**.
* **Structure d'une Carte Corbeille** :
  * **En-tête** : Icône et badge typé (*Dossier* en bleu `#005792`, *Document* en ambre `#F59E0B`, *Client* en violet `#6366F1`) + Date de suppression.
  * **Corps** : Titre principal (nom du dossier, du fichier ou du client) + sous-titre contextuel (référence `AFF-...`, dossier parent ou coordonnées).
  * **Pied de carte (Actions tactiles)** : 2 boutons pleine largeur côte à côte (`min-height: 44px`) : **Restaurer** (bouton principal bleu `#005792`) et **Supprimer** (bouton secondaire rouge discret `#EF4444` avec confirmation par Bottom Sheet).
* **Filtre par type en haut** : Pastilles rapides (`Tout`, `Dossiers`, `Documents`, `Clients`) pour filtrer les cartes en 1 tap.

### F. Visionneuse de Documents (`filePreviewModale.vue`)
* **Mode Plein Écran Immersif (`100dvh`)** :
  * En-tête minimal : `← Fermer`, titre tronqué, badge version (`v2`).
  * Zone centrale dédiée au pinch-to-zoom et au défilement fluide du document.
  * **Barre d'outils inférieure (Thumb Zone)** : `Zoom - / +`, `Nouvelle version`, `Télécharger` et **Partager** (déclenchant la feuille de partage native du smartphone).

### G. Paramètres & Collaborateurs (`sectionSettings.vue`, `collaboratorSettings.vue`)
* Accessible en 1 tap depuis la **bulle profil en haut à droite** ou via le tiroir **Menu**.
* Onglets de navigation secondaires en bandeau défilant horizontal sous la Top Bar.
* Formulaires en **colonne unique pleine largeur** avec hauteur minimale des champs à `48px` (`font-size: 16px` minimum pour éviter le zoom automatique sur iOS Safari).
* Bouton **Enregistrer** collé en bas d'écran lors de la modification d'un champ.
* Invitation collaborateur avec bouton **Copier le lien/code en 1 tap** (`navigator.clipboard.writeText`) + feedback toast immédiat.

---

## 5. Capacités Natives PWA (Spécial Smartphone)

1. **Partage Natif (`Web Share API`)** :
   * Intégration de `navigator.share()` pour envoyer un lien de dossier ou un fichier PDF directement vers WhatsApp, Gmail, Messages ou AirDrop.
2. **Réception de Fichiers Externes (`share_target` dans `nuxt.config.ts`)** :
   * Déclaration de `share_target` dans le manifeste PWA permettant à l'utilisateur de sélectionner **"Partager vers DocSira"** depuis WhatsApp ou sa boîte mail pour classer immédiatement un document reçu dans un dossier.
3. **Installation Guidée Intelligente** :
   * Interception de `beforeinstallprompt` sur Android/Chrome et affichage d'une bannière explicative contextuelle sur iOS Safari (*Partager → Sur l'écran d'accueil*) tant que l'application n'est pas lancée en mode `standalone`.
4. **Raccourcis d'Icône (`shortcuts` PWA)** :
   * Appui long sur l'icône DocSira de l'écran d'accueil donnant accès directement à : *Scanner un document*, *Nouveau dossier* et *Mes dossiers*.
5. **Gestion Hors-Ligne & Résilience Réseau** :
   * Détection via `useNetworkStatus()` : affichage d'une pilule d'état discrète en haut en cas de perte de réseau avec mise en cache des dossiers récents et désactivation explicite des actions d'écriture nécessitant le serveur.

---

## 6. Architecture Technique Nuxt (`docsira_pwa`)

### Structure des Fichiers & Composants
* **Layout Mobile-Only (`app/layouts/mobile.vue`)** :
  * Centralise `MobileHeader` (avec la bulle utilisateur connectée cliquable vers `/dashboard/settings`), le slot principal (`pb-24` pour dégager la navigation), `MobileTabBar` et le `MenuBottomSheet`.
* **Briques UI Mobiles (`app/components/mobile/`)** :
  * `MobileHeader.vue` : Barre supérieure adaptative incluant la bulle profil utilisateur redirigeant directement vers les Paramètres.
  * `MobileTabBar.vue` : Barre de navigation fixe à 5 emplacements (*Accueil, Dossiers, Clients, Archivage, Menu*) et tiroir glissant pour *Collaborateurs, Paramètres, Support, Corbeille, Déconnexion*.
  * `BottomSheet.vue` : Composant générique réutilisable (backdrop flouté, poignée tactile, fermeture au glissement vers le bas, gestion du clavier virtuel).
  * `TrashItemCard.vue` : Carte unifiée et typée pour afficher un dossier, un document ou un client supprimé avec actions *Restaurer* et *Supprimer*.
  * `FilterChips.vue` : Ligne horizontale de filtres tactiles avec scroll fluide.

### Feuille de Route d'Implémentation
1. **Phase 1 — Socle Navigation & Profil** : Mise en place de `layouts/mobile.vue`, `MobileHeader` (bulle profil → Paramètres), `MobileTabBar` (5 onglets) et `BottomSheet.vue` (tiroir Menu).
2. **Phase 2 — Cœur Métier Tactile** : Refonte de la vue **Dossier (`affairs/[id].vue`)** avec onglets segmentés, stepper SIRA, cartes documents et visionneuse plein écran `100dvh`.
3. **Phase 3 — Vues 100 % Cartes** : Transformation du **Workspace**, de l'**Archivage**, des **Clients** et de la **Corbeille (`TrashItemCard.vue`)** en cartes autonomes avec Filter Chips (suppression totale des tableaux et listes).
4. **Phase 4 — Intégration PWA Native** : Configuration du manifeste (`share_target`, `shortcuts`), branchement de `navigator.share` et gestion du mode hors-ligne.