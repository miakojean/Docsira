
import type { DefineComponent, SlotsType, VNodeProps } from 'vue'

type IslandSerialized<T> = T extends string | number | boolean | null | undefined
  ? T
  : T extends ((...args: any[]) => any) | Date | Map<any, any> | Set<any> | RegExp | bigint | symbol
    ? never
    : T extends object
      ? { [K in keyof T]: IslandSerialized<T[K]> }
      : T
type IslandProps<T> = T extends new (...args: any) => { $props: infer P }
  ? new () => { $props: { [K in keyof P]: K extends `on${Capitalize<string>}` | keyof VNodeProps ? P[K] : P[K] & IslandSerialized<P[K]> } }
  : unknown
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T & IslandProps<T>


type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T

interface _GlobalComponents {
  BaseInput: typeof import("../../app/components/BaseInput/BaseInput.vue")['default']
  BaseInputBaseResearchInput: typeof import("../../app/components/BaseInput/BaseResearchInput.vue")['default']
  BaseInputBaseSelectInput: typeof import("../../app/components/BaseInput/BaseSelectInput.vue")['default']
  BaseInputBaseUploadCards: typeof import("../../app/components/BaseInput/BaseUploadCards.vue")['default']
  ButtonsAddButton: typeof import("../../app/components/buttons/addButton.vue")['default']
  ButtonsAddItemButton: typeof import("../../app/components/buttons/addItemButton.vue")['default']
  ButtonsExitButton: typeof import("../../app/components/buttons/exitButton.vue")['default']
  ButtonsFormButton: typeof import("../../app/components/buttons/formButton.vue")['default']
  ButtonsMainButton: typeof import("../../app/components/buttons/mainButton.vue")['default']
  ButtonsProfileButton: typeof import("../../app/components/buttons/profileButton.vue")['default']
  ButtonsSecondButton: typeof import("../../app/components/buttons/secondButton.vue")['default']
  ButtonsToolsButton: typeof import("../../app/components/buttons/toolsButton.vue")['default']
  CardsCollaboratorCard: typeof import("../../app/components/cards/CollaboratorCard.vue")['default']
  CardsPendingCollaboratorCard: typeof import("../../app/components/cards/PendingCollaboratorCard.vue")['default']
  CardsAffairsCards: typeof import("../../app/components/cards/affairsCards.vue")['default']
  CardsArchiveCategoryCard: typeof import("../../app/components/cards/archiveCategoryCard.vue")['default']
  CardsCustomerCard: typeof import("../../app/components/cards/customerCard.vue")['default']
  CardsEmptyCards: typeof import("../../app/components/cards/emptyCards.vue")['default']
  CardsFeaturesCards: typeof import("../../app/components/cards/featuresCards.vue")['default']
  CardsFileCards: typeof import("../../app/components/cards/fileCards.vue")['default']
  CardsFolderCards: typeof import("../../app/components/cards/folderCards.vue")['default']
  CardsMyfileCards: typeof import("../../app/components/cards/myfileCards.vue")['default']
  CardsPendingInviteCard: typeof import("../../app/components/cards/pendingInviteCard.vue")['default']
  FormsCodeForm: typeof import("../../app/components/forms/codeForm.vue")['default']
  FormsLoginForm: typeof import("../../app/components/forms/loginForm.vue")['default']
  FormsRegistrationForm: typeof import("../../app/components/forms/registrationForm.vue")['default']
  LayoutFooterSection: typeof import("../../app/components/layout/footerSection.vue")['default']
  ModaleAddClientModale: typeof import("../../app/components/modale/addClientModale.vue")['default']
  ModaleAddDossierModale: typeof import("../../app/components/modale/addDossierModale.vue")['default']
  ModaleArchiveModale: typeof import("../../app/components/modale/archiveModale.vue")['default']
  ModaleClientDossiersModale: typeof import("../../app/components/modale/clientDossiersModale.vue")['default']
  ModaleDeleteModale: typeof import("../../app/components/modale/deleteModale.vue")['default']
  ModaleDetailModale: typeof import("../../app/components/modale/detailModale.vue")['default']
  ModaleDetailsModale: typeof import("../../app/components/modale/detailsModale.vue")['default']
  ModaleDocumentVersionsModale: typeof import("../../app/components/modale/documentVersionsModale.vue")['default']
  ModaleEditClientModale: typeof import("../../app/components/modale/editClientModale.vue")['default']
  ModaleEditDossierModale: typeof import("../../app/components/modale/editDossierModale.vue")['default']
  ModaleErrorModale: typeof import("../../app/components/modale/errorModale.vue")['default']
  ModaleFilePreviewModale: typeof import("../../app/components/modale/filePreviewModale.vue")['default']
  ModaleInviteModale: typeof import("../../app/components/modale/inviteModale.vue")['default']
  ModaleLinkModale: typeof import("../../app/components/modale/linkModale.vue")['default']
  ModaleMoveDocModale: typeof import("../../app/components/modale/moveDocModale.vue")['default']
  ModaleRenameDocModale: typeof import("../../app/components/modale/renameDocModale.vue")['default']
  ModaleRenameModale: typeof import("../../app/components/modale/renameModale.vue")['default']
  ModaleRestoreModale: typeof import("../../app/components/modale/restoreModale.vue")['default']
  ModaleSendToWorkspaceModale: typeof import("../../app/components/modale/sendToWorkspaceModale.vue")['default']
  ModaleShareModale: typeof import("../../app/components/modale/shareModale.vue")['default']
  ModaleSuccesModale: typeof import("../../app/components/modale/succesModale.vue")['default']
  ModaleUploadDocModale: typeof import("../../app/components/modale/uploadDocModale.vue")['default']
  ModaleViewClientModale: typeof import("../../app/components/modale/viewClientModale.vue")['default']
  NavbarAffairSiraGitGraph: typeof import("../../app/components/navbar/affairSiraGitGraph.vue")['default']
  NavbarAffairTree: typeof import("../../app/components/navbar/affairTree.vue")['default']
  NavbarAffairTreeFolderItem: typeof import("../../app/components/navbar/affairTreeFolderItem.vue")['default']
  NavbarHeaderNav: typeof import("../../app/components/navbar/headerNav.vue")['default']
  Navbar: typeof import("../../app/components/navbar/navbar.vue")['default']
  NavbarSideTools: typeof import("../../app/components/navbar/sideTools.vue")['default']
  NavbarSidebar: typeof import("../../app/components/navbar/sidebar.vue")['default']
  SectionsArchivesArchiveClientsTab: typeof import("../../app/components/sections/archives/archiveClientsTab.vue")['default']
  SectionsArchivesArchiveDossiersTab: typeof import("../../app/components/sections/archives/archiveDossiersTab.vue")['default']
  SectionsArchivesSectionArchives: typeof import("../../app/components/sections/archives/sectionArchives.vue")['default']
  SectionsCustomersSectionCustomers: typeof import("../../app/components/sections/customers/sectionCustomers.vue")['default']
  SectionsCustomersSectionTrash: typeof import("../../app/components/sections/customers/sectionTrash.vue")['default']
  SectionsDashboardSectionAffairSection: typeof import("../../app/components/sections/dashboard-section/affairSection.vue")['default']
  SectionsDashboardSection: typeof import("../../app/components/sections/dashboard-section/dashboardSection.vue")['default']
  SectionsDashboardSectionMyFolderFileSpace: typeof import("../../app/components/sections/dashboard-section/myFolderFileSpace.vue")['default']
  SectionsDashboardSectionMySpaceSection: typeof import("../../app/components/sections/dashboard-section/mySpaceSection.vue")['default']
  SectionsSettingsCollaboratorSettings: typeof import("../../app/components/sections/settings/collaboratorSettings.vue")['default']
  SectionsSettingsSectionCollaborators: typeof import("../../app/components/sections/settings/sectionCollaborators.vue")['default']
  SectionsSettingsSectionSettings: typeof import("../../app/components/sections/settings/sectionSettings.vue")['default']
  SectionsSupportFaqAccordion: typeof import("../../app/components/sections/support/SupportFaqAccordion.vue")['default']
  SectionsSupportTutorialTrackCard: typeof import("../../app/components/sections/support/TutorialTrackCard.vue")['default']
  SectionsSupportSectionSupport: typeof import("../../app/components/sections/support/sectionSupport.vue")['default']
  SectionsWorkspaceAffairCommentsDrawer: typeof import("../../app/components/sections/workspace/affairCommentsDrawer.vue")['default']
  SectionsWorkspaceAffairDetailSection: typeof import("../../app/components/sections/workspace/affairDetailSection.vue")['default']
  SectionsWorkspaceSectionWorkspace: typeof import("../../app/components/sections/workspace/sectionWorkspace.vue")['default']
  ToolsLogoLoader: typeof import("../../app/components/tools/LogoLoader.vue")['default']
  ToolsPagination: typeof import("../../app/components/tools/Pagination.vue")['default']
  ToolsPaginator: typeof import("../../app/components/tools/Paginator.vue")['default']
  ToolsErrorMessage: typeof import("../../app/components/tools/errorMessage.vue")['default']
  ToolsFoldersList: typeof import("../../app/components/tools/foldersList.vue")['default']
  ToolsIsConnected: typeof import("../../app/components/tools/isConnected.vue")['default']
  ToolsNotifications: typeof import("../../app/components/tools/notifications.vue")['default']
  ToolsTextEditor: typeof import("../../app/components/tools/textEditor.vue")['default']
  TutorialAnimatedBrandLogo: typeof import("../../app/components/tutorial/AnimatedBrandLogo.vue")['default']
  TutorialActionPrompt: typeof import("../../app/components/tutorial/TutorialActionPrompt.vue")['default']
  TutorialManager: typeof import("../../app/components/tutorial/TutorialManager.vue")['default']
  TutorialSpotlightMask: typeof import("../../app/components/tutorial/TutorialSpotlightMask.vue")['default']
  TutorialStepProgress: typeof import("../../app/components/tutorial/TutorialStepProgress.vue")['default']
  TutorialTooltipCard: typeof import("../../app/components/tutorial/TutorialTooltipCard.vue")['default']
  TutorialWelcomeModal: typeof import("../../app/components/tutorial/TutorialWelcomeModal.vue")['default']
  /**
   * Displays the welcome screen used by new Nuxt projects.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
   */
  NuxtWelcome: typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']
  /**
   * Renders the selected layout around pages or error content.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
   */
  NuxtLayout: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  /**
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  NuxtErrorBoundary: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  /**
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  NuxtErrorBoundary: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  /**
   * Renders its default slot only on the client, with an optional server fallback.
   *
   * @see https://nuxt.com/docs/4.x/api/components/client-only
   */
  ClientOnly: typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']
  /**
   * Renders its content only during development.
   *
   * @see https://nuxt.com/docs/4.x/api/components/dev-only
   */
  DevOnly: typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']
  ServerPlaceholder: typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']
  /**
   * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
   */
  NuxtLink: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']
  /**
   * Displays a progress bar during page navigation.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
   */
  NuxtLoadingIndicator: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  /**
   * Formats dates and times consistently across server and client using the user's locale.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
   */
  NuxtTime: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  /**
   * Announces route changes to assistive technologies using the current page title.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
   */
  NuxtRouteAnnouncer: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  /**
   * Announces dynamic content changes to assistive technologies.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
   */
  NuxtAnnouncer: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']
  /**
   * Renders an optimized image through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
   */
  NuxtImg: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  /**
   * Renders responsive optimized images through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
   */
  NuxtPicture: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  NuxtPwaAssets: typeof import("../../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaAssets")['default']
  NuxtPwaManifest: typeof import("../../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaManifest")['default']
  /**
   * Renders the current page from the `pages/` directory.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
   */
  NuxtPage: typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']
  NoScript: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']
  Link: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']
  Base: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']
  Title: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']
  Meta: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']
  Style: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']
  Head: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']
  Html: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']
  Body: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']
  /**
   * Renders a non-interactive server component without shipping client-side JavaScript.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
   */
  NuxtIsland: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']
  LazyBaseInput: LazyComponent<typeof import("../../app/components/BaseInput/BaseInput.vue")['default']>
  LazyBaseInputBaseResearchInput: LazyComponent<typeof import("../../app/components/BaseInput/BaseResearchInput.vue")['default']>
  LazyBaseInputBaseSelectInput: LazyComponent<typeof import("../../app/components/BaseInput/BaseSelectInput.vue")['default']>
  LazyBaseInputBaseUploadCards: LazyComponent<typeof import("../../app/components/BaseInput/BaseUploadCards.vue")['default']>
  LazyButtonsAddButton: LazyComponent<typeof import("../../app/components/buttons/addButton.vue")['default']>
  LazyButtonsAddItemButton: LazyComponent<typeof import("../../app/components/buttons/addItemButton.vue")['default']>
  LazyButtonsExitButton: LazyComponent<typeof import("../../app/components/buttons/exitButton.vue")['default']>
  LazyButtonsFormButton: LazyComponent<typeof import("../../app/components/buttons/formButton.vue")['default']>
  LazyButtonsMainButton: LazyComponent<typeof import("../../app/components/buttons/mainButton.vue")['default']>
  LazyButtonsProfileButton: LazyComponent<typeof import("../../app/components/buttons/profileButton.vue")['default']>
  LazyButtonsSecondButton: LazyComponent<typeof import("../../app/components/buttons/secondButton.vue")['default']>
  LazyButtonsToolsButton: LazyComponent<typeof import("../../app/components/buttons/toolsButton.vue")['default']>
  LazyCardsCollaboratorCard: LazyComponent<typeof import("../../app/components/cards/CollaboratorCard.vue")['default']>
  LazyCardsPendingCollaboratorCard: LazyComponent<typeof import("../../app/components/cards/PendingCollaboratorCard.vue")['default']>
  LazyCardsAffairsCards: LazyComponent<typeof import("../../app/components/cards/affairsCards.vue")['default']>
  LazyCardsArchiveCategoryCard: LazyComponent<typeof import("../../app/components/cards/archiveCategoryCard.vue")['default']>
  LazyCardsCustomerCard: LazyComponent<typeof import("../../app/components/cards/customerCard.vue")['default']>
  LazyCardsEmptyCards: LazyComponent<typeof import("../../app/components/cards/emptyCards.vue")['default']>
  LazyCardsFeaturesCards: LazyComponent<typeof import("../../app/components/cards/featuresCards.vue")['default']>
  LazyCardsFileCards: LazyComponent<typeof import("../../app/components/cards/fileCards.vue")['default']>
  LazyCardsFolderCards: LazyComponent<typeof import("../../app/components/cards/folderCards.vue")['default']>
  LazyCardsMyfileCards: LazyComponent<typeof import("../../app/components/cards/myfileCards.vue")['default']>
  LazyCardsPendingInviteCard: LazyComponent<typeof import("../../app/components/cards/pendingInviteCard.vue")['default']>
  LazyFormsCodeForm: LazyComponent<typeof import("../../app/components/forms/codeForm.vue")['default']>
  LazyFormsLoginForm: LazyComponent<typeof import("../../app/components/forms/loginForm.vue")['default']>
  LazyFormsRegistrationForm: LazyComponent<typeof import("../../app/components/forms/registrationForm.vue")['default']>
  LazyLayoutFooterSection: LazyComponent<typeof import("../../app/components/layout/footerSection.vue")['default']>
  LazyModaleAddClientModale: LazyComponent<typeof import("../../app/components/modale/addClientModale.vue")['default']>
  LazyModaleAddDossierModale: LazyComponent<typeof import("../../app/components/modale/addDossierModale.vue")['default']>
  LazyModaleArchiveModale: LazyComponent<typeof import("../../app/components/modale/archiveModale.vue")['default']>
  LazyModaleClientDossiersModale: LazyComponent<typeof import("../../app/components/modale/clientDossiersModale.vue")['default']>
  LazyModaleDeleteModale: LazyComponent<typeof import("../../app/components/modale/deleteModale.vue")['default']>
  LazyModaleDetailModale: LazyComponent<typeof import("../../app/components/modale/detailModale.vue")['default']>
  LazyModaleDetailsModale: LazyComponent<typeof import("../../app/components/modale/detailsModale.vue")['default']>
  LazyModaleDocumentVersionsModale: LazyComponent<typeof import("../../app/components/modale/documentVersionsModale.vue")['default']>
  LazyModaleEditClientModale: LazyComponent<typeof import("../../app/components/modale/editClientModale.vue")['default']>
  LazyModaleEditDossierModale: LazyComponent<typeof import("../../app/components/modale/editDossierModale.vue")['default']>
  LazyModaleErrorModale: LazyComponent<typeof import("../../app/components/modale/errorModale.vue")['default']>
  LazyModaleFilePreviewModale: LazyComponent<typeof import("../../app/components/modale/filePreviewModale.vue")['default']>
  LazyModaleInviteModale: LazyComponent<typeof import("../../app/components/modale/inviteModale.vue")['default']>
  LazyModaleLinkModale: LazyComponent<typeof import("../../app/components/modale/linkModale.vue")['default']>
  LazyModaleMoveDocModale: LazyComponent<typeof import("../../app/components/modale/moveDocModale.vue")['default']>
  LazyModaleRenameDocModale: LazyComponent<typeof import("../../app/components/modale/renameDocModale.vue")['default']>
  LazyModaleRenameModale: LazyComponent<typeof import("../../app/components/modale/renameModale.vue")['default']>
  LazyModaleRestoreModale: LazyComponent<typeof import("../../app/components/modale/restoreModale.vue")['default']>
  LazyModaleSendToWorkspaceModale: LazyComponent<typeof import("../../app/components/modale/sendToWorkspaceModale.vue")['default']>
  LazyModaleShareModale: LazyComponent<typeof import("../../app/components/modale/shareModale.vue")['default']>
  LazyModaleSuccesModale: LazyComponent<typeof import("../../app/components/modale/succesModale.vue")['default']>
  LazyModaleUploadDocModale: LazyComponent<typeof import("../../app/components/modale/uploadDocModale.vue")['default']>
  LazyModaleViewClientModale: LazyComponent<typeof import("../../app/components/modale/viewClientModale.vue")['default']>
  LazyNavbarAffairSiraGitGraph: LazyComponent<typeof import("../../app/components/navbar/affairSiraGitGraph.vue")['default']>
  LazyNavbarAffairTree: LazyComponent<typeof import("../../app/components/navbar/affairTree.vue")['default']>
  LazyNavbarAffairTreeFolderItem: LazyComponent<typeof import("../../app/components/navbar/affairTreeFolderItem.vue")['default']>
  LazyNavbarHeaderNav: LazyComponent<typeof import("../../app/components/navbar/headerNav.vue")['default']>
  LazyNavbar: LazyComponent<typeof import("../../app/components/navbar/navbar.vue")['default']>
  LazyNavbarSideTools: LazyComponent<typeof import("../../app/components/navbar/sideTools.vue")['default']>
  LazyNavbarSidebar: LazyComponent<typeof import("../../app/components/navbar/sidebar.vue")['default']>
  LazySectionsArchivesArchiveClientsTab: LazyComponent<typeof import("../../app/components/sections/archives/archiveClientsTab.vue")['default']>
  LazySectionsArchivesArchiveDossiersTab: LazyComponent<typeof import("../../app/components/sections/archives/archiveDossiersTab.vue")['default']>
  LazySectionsArchivesSectionArchives: LazyComponent<typeof import("../../app/components/sections/archives/sectionArchives.vue")['default']>
  LazySectionsCustomersSectionCustomers: LazyComponent<typeof import("../../app/components/sections/customers/sectionCustomers.vue")['default']>
  LazySectionsCustomersSectionTrash: LazyComponent<typeof import("../../app/components/sections/customers/sectionTrash.vue")['default']>
  LazySectionsDashboardSectionAffairSection: LazyComponent<typeof import("../../app/components/sections/dashboard-section/affairSection.vue")['default']>
  LazySectionsDashboardSection: LazyComponent<typeof import("../../app/components/sections/dashboard-section/dashboardSection.vue")['default']>
  LazySectionsDashboardSectionMyFolderFileSpace: LazyComponent<typeof import("../../app/components/sections/dashboard-section/myFolderFileSpace.vue")['default']>
  LazySectionsDashboardSectionMySpaceSection: LazyComponent<typeof import("../../app/components/sections/dashboard-section/mySpaceSection.vue")['default']>
  LazySectionsSettingsCollaboratorSettings: LazyComponent<typeof import("../../app/components/sections/settings/collaboratorSettings.vue")['default']>
  LazySectionsSettingsSectionCollaborators: LazyComponent<typeof import("../../app/components/sections/settings/sectionCollaborators.vue")['default']>
  LazySectionsSettingsSectionSettings: LazyComponent<typeof import("../../app/components/sections/settings/sectionSettings.vue")['default']>
  LazySectionsSupportFaqAccordion: LazyComponent<typeof import("../../app/components/sections/support/SupportFaqAccordion.vue")['default']>
  LazySectionsSupportTutorialTrackCard: LazyComponent<typeof import("../../app/components/sections/support/TutorialTrackCard.vue")['default']>
  LazySectionsSupportSectionSupport: LazyComponent<typeof import("../../app/components/sections/support/sectionSupport.vue")['default']>
  LazySectionsWorkspaceAffairCommentsDrawer: LazyComponent<typeof import("../../app/components/sections/workspace/affairCommentsDrawer.vue")['default']>
  LazySectionsWorkspaceAffairDetailSection: LazyComponent<typeof import("../../app/components/sections/workspace/affairDetailSection.vue")['default']>
  LazySectionsWorkspaceSectionWorkspace: LazyComponent<typeof import("../../app/components/sections/workspace/sectionWorkspace.vue")['default']>
  LazyToolsLogoLoader: LazyComponent<typeof import("../../app/components/tools/LogoLoader.vue")['default']>
  LazyToolsPagination: LazyComponent<typeof import("../../app/components/tools/Pagination.vue")['default']>
  LazyToolsPaginator: LazyComponent<typeof import("../../app/components/tools/Paginator.vue")['default']>
  LazyToolsErrorMessage: LazyComponent<typeof import("../../app/components/tools/errorMessage.vue")['default']>
  LazyToolsFoldersList: LazyComponent<typeof import("../../app/components/tools/foldersList.vue")['default']>
  LazyToolsIsConnected: LazyComponent<typeof import("../../app/components/tools/isConnected.vue")['default']>
  LazyToolsNotifications: LazyComponent<typeof import("../../app/components/tools/notifications.vue")['default']>
  LazyToolsTextEditor: LazyComponent<typeof import("../../app/components/tools/textEditor.vue")['default']>
  LazyTutorialAnimatedBrandLogo: LazyComponent<typeof import("../../app/components/tutorial/AnimatedBrandLogo.vue")['default']>
  LazyTutorialActionPrompt: LazyComponent<typeof import("../../app/components/tutorial/TutorialActionPrompt.vue")['default']>
  LazyTutorialManager: LazyComponent<typeof import("../../app/components/tutorial/TutorialManager.vue")['default']>
  LazyTutorialSpotlightMask: LazyComponent<typeof import("../../app/components/tutorial/TutorialSpotlightMask.vue")['default']>
  LazyTutorialStepProgress: LazyComponent<typeof import("../../app/components/tutorial/TutorialStepProgress.vue")['default']>
  LazyTutorialTooltipCard: LazyComponent<typeof import("../../app/components/tutorial/TutorialTooltipCard.vue")['default']>
  LazyTutorialWelcomeModal: LazyComponent<typeof import("../../app/components/tutorial/TutorialWelcomeModal.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtWelcome>`.
   *
   * Displays the welcome screen used by new Nuxt projects.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
   */
  LazyNuxtWelcome: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtLayout>`.
   *
   * Renders the selected layout around pages or error content.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
   */
  LazyNuxtLayout: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  /**
   * Lazy-loaded version of `<NuxtErrorBoundary>`.
   *
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtErrorBoundary>`.
   *
   * Catches errors from its default slot, on the server and the client, and renders an error slot.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
   */
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  /**
   * Lazy-loaded version of `<ClientOnly>`.
   *
   * Renders its default slot only on the client, with an optional server fallback.
   *
   * @see https://nuxt.com/docs/4.x/api/components/client-only
   */
  LazyClientOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']>
  /**
   * Lazy-loaded version of `<DevOnly>`.
   *
   * Renders its content only during development.
   *
   * @see https://nuxt.com/docs/4.x/api/components/dev-only
   */
  LazyDevOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']>
  LazyServerPlaceholder: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  /**
   * Lazy-loaded version of `<NuxtLink>`.
   *
   * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
   */
  LazyNuxtLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  /**
   * Lazy-loaded version of `<NuxtLoadingIndicator>`.
   *
   * Displays a progress bar during page navigation.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
   */
  LazyNuxtLoadingIndicator: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  /**
   * Lazy-loaded version of `<NuxtTime>`.
   *
   * Formats dates and times consistently across server and client using the user's locale.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
   */
  LazyNuxtTime: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  /**
   * Lazy-loaded version of `<NuxtRouteAnnouncer>`.
   *
   * Announces route changes to assistive technologies using the current page title.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
   */
  LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  /**
   * Lazy-loaded version of `<NuxtAnnouncer>`.
   *
   * Announces dynamic content changes to assistive technologies.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
   */
  LazyNuxtAnnouncer: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']>
  /**
   * Lazy-loaded version of `<NuxtImg>`.
   *
   * Renders an optimized image through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
   */
  LazyNuxtImg: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  /**
   * Lazy-loaded version of `<NuxtPicture>`.
   *
   * Renders responsive optimized images through the Nuxt Image module.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
   */
  LazyNuxtPicture: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  LazyNuxtPwaAssets: LazyComponent<typeof import("../../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaAssets")['default']>
  LazyNuxtPwaManifest: LazyComponent<typeof import("../../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaManifest")['default']>
  /**
   * Lazy-loaded version of `<NuxtPage>`.
   *
   * Renders the current page from the `pages/` directory.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
   */
  LazyNuxtPage: LazyComponent<typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']>
  LazyNoScript: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  LazyLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']>
  LazyBase: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']>
  LazyTitle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']>
  LazyMeta: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']>
  LazyStyle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']>
  LazyHead: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']>
  LazyHtml: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']>
  LazyBody: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']>
  /**
   * Lazy-loaded version of `<NuxtIsland>`.
   *
   * Renders a non-interactive server component without shipping client-side JavaScript.
   *
   * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
   */
  LazyNuxtIsland: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

declare module '#app' {
  interface NuxtAppLiterals {
    componentName: "NuxtPwaAssets" | "LazyNuxtPwaAssets" | "NuxtPwaManifest" | "LazyNuxtPwaManifest" | (string & {})
  }
}

export {}
