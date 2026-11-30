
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


export const BaseInput: typeof import("../app/components/BaseInput/BaseInput.vue")['default']
export const BaseInputBaseResearchInput: typeof import("../app/components/BaseInput/BaseResearchInput.vue")['default']
export const BaseInputBaseSelectInput: typeof import("../app/components/BaseInput/BaseSelectInput.vue")['default']
export const BaseInputBaseUploadCards: typeof import("../app/components/BaseInput/BaseUploadCards.vue")['default']
export const ButtonsAddButton: typeof import("../app/components/buttons/addButton.vue")['default']
export const ButtonsAddItemButton: typeof import("../app/components/buttons/addItemButton.vue")['default']
export const ButtonsExitButton: typeof import("../app/components/buttons/exitButton.vue")['default']
export const ButtonsFormButton: typeof import("../app/components/buttons/formButton.vue")['default']
export const ButtonsMainButton: typeof import("../app/components/buttons/mainButton.vue")['default']
export const ButtonsProfileButton: typeof import("../app/components/buttons/profileButton.vue")['default']
export const ButtonsSecondButton: typeof import("../app/components/buttons/secondButton.vue")['default']
export const ButtonsToolsButton: typeof import("../app/components/buttons/toolsButton.vue")['default']
export const CardsCollaboratorCard: typeof import("../app/components/cards/CollaboratorCard.vue")['default']
export const CardsPendingCollaboratorCard: typeof import("../app/components/cards/PendingCollaboratorCard.vue")['default']
export const CardsAffairsCards: typeof import("../app/components/cards/affairsCards.vue")['default']
export const CardsArchiveCategoryCard: typeof import("../app/components/cards/archiveCategoryCard.vue")['default']
export const CardsCustomerCard: typeof import("../app/components/cards/customerCard.vue")['default']
export const CardsEmptyCards: typeof import("../app/components/cards/emptyCards.vue")['default']
export const CardsFeaturesCards: typeof import("../app/components/cards/featuresCards.vue")['default']
export const CardsFileCards: typeof import("../app/components/cards/fileCards.vue")['default']
export const CardsFolderCards: typeof import("../app/components/cards/folderCards.vue")['default']
export const CardsMyfileCards: typeof import("../app/components/cards/myfileCards.vue")['default']
export const CardsPendingInviteCard: typeof import("../app/components/cards/pendingInviteCard.vue")['default']
export const FormsCodeForm: typeof import("../app/components/forms/codeForm.vue")['default']
export const FormsLoginForm: typeof import("../app/components/forms/loginForm.vue")['default']
export const FormsRegistrationForm: typeof import("../app/components/forms/registrationForm.vue")['default']
export const LayoutFooterSection: typeof import("../app/components/layout/footerSection.vue")['default']
export const ModaleAddClientModale: typeof import("../app/components/modale/addClientModale.vue")['default']
export const ModaleAddDossierModale: typeof import("../app/components/modale/addDossierModale.vue")['default']
export const ModaleArchiveModale: typeof import("../app/components/modale/archiveModale.vue")['default']
export const ModaleClientDossiersModale: typeof import("../app/components/modale/clientDossiersModale.vue")['default']
export const ModaleDeleteModale: typeof import("../app/components/modale/deleteModale.vue")['default']
export const ModaleDetailModale: typeof import("../app/components/modale/detailModale.vue")['default']
export const ModaleDetailsModale: typeof import("../app/components/modale/detailsModale.vue")['default']
export const ModaleDocumentVersionsModale: typeof import("../app/components/modale/documentVersionsModale.vue")['default']
export const ModaleEditClientModale: typeof import("../app/components/modale/editClientModale.vue")['default']
export const ModaleEditDossierModale: typeof import("../app/components/modale/editDossierModale.vue")['default']
export const ModaleErrorModale: typeof import("../app/components/modale/errorModale.vue")['default']
export const ModaleFilePreviewModale: typeof import("../app/components/modale/filePreviewModale.vue")['default']
export const ModaleInviteModale: typeof import("../app/components/modale/inviteModale.vue")['default']
export const ModaleLinkModale: typeof import("../app/components/modale/linkModale.vue")['default']
export const ModaleMoveDocModale: typeof import("../app/components/modale/moveDocModale.vue")['default']
export const ModaleRenameDocModale: typeof import("../app/components/modale/renameDocModale.vue")['default']
export const ModaleRenameModale: typeof import("../app/components/modale/renameModale.vue")['default']
export const ModaleRestoreModale: typeof import("../app/components/modale/restoreModale.vue")['default']
export const ModaleSendToWorkspaceModale: typeof import("../app/components/modale/sendToWorkspaceModale.vue")['default']
export const ModaleShareModale: typeof import("../app/components/modale/shareModale.vue")['default']
export const ModaleSuccesModale: typeof import("../app/components/modale/succesModale.vue")['default']
export const ModaleUploadDocModale: typeof import("../app/components/modale/uploadDocModale.vue")['default']
export const ModaleViewClientModale: typeof import("../app/components/modale/viewClientModale.vue")['default']
export const NavbarAffairSiraGitGraph: typeof import("../app/components/navbar/affairSiraGitGraph.vue")['default']
export const NavbarAffairTree: typeof import("../app/components/navbar/affairTree.vue")['default']
export const NavbarAffairTreeFolderItem: typeof import("../app/components/navbar/affairTreeFolderItem.vue")['default']
export const NavbarHeaderNav: typeof import("../app/components/navbar/headerNav.vue")['default']
export const Navbar: typeof import("../app/components/navbar/navbar.vue")['default']
export const NavbarSideTools: typeof import("../app/components/navbar/sideTools.vue")['default']
export const NavbarSidebar: typeof import("../app/components/navbar/sidebar.vue")['default']
export const SectionsArchivesArchiveClientsTab: typeof import("../app/components/sections/archives/archiveClientsTab.vue")['default']
export const SectionsArchivesArchiveDossiersTab: typeof import("../app/components/sections/archives/archiveDossiersTab.vue")['default']
export const SectionsArchivesSectionArchives: typeof import("../app/components/sections/archives/sectionArchives.vue")['default']
export const SectionsCustomersSectionCustomers: typeof import("../app/components/sections/customers/sectionCustomers.vue")['default']
export const SectionsCustomersSectionTrash: typeof import("../app/components/sections/customers/sectionTrash.vue")['default']
export const SectionsDashboardSectionAffairSection: typeof import("../app/components/sections/dashboard-section/affairSection.vue")['default']
export const SectionsDashboardSection: typeof import("../app/components/sections/dashboard-section/dashboardSection.vue")['default']
export const SectionsDashboardSectionMyFolderFileSpace: typeof import("../app/components/sections/dashboard-section/myFolderFileSpace.vue")['default']
export const SectionsDashboardSectionMySpaceSection: typeof import("../app/components/sections/dashboard-section/mySpaceSection.vue")['default']
export const SectionsSettingsCollaboratorSettings: typeof import("../app/components/sections/settings/collaboratorSettings.vue")['default']
export const SectionsSettingsSectionCollaborators: typeof import("../app/components/sections/settings/sectionCollaborators.vue")['default']
export const SectionsSettingsSectionSettings: typeof import("../app/components/sections/settings/sectionSettings.vue")['default']
export const SectionsSupportFaqAccordion: typeof import("../app/components/sections/support/SupportFaqAccordion.vue")['default']
export const SectionsSupportTutorialTrackCard: typeof import("../app/components/sections/support/TutorialTrackCard.vue")['default']
export const SectionsSupportSectionSupport: typeof import("../app/components/sections/support/sectionSupport.vue")['default']
export const SectionsWorkspaceAffairCommentsDrawer: typeof import("../app/components/sections/workspace/affairCommentsDrawer.vue")['default']
export const SectionsWorkspaceAffairDetailSection: typeof import("../app/components/sections/workspace/affairDetailSection.vue")['default']
export const SectionsWorkspaceSectionWorkspace: typeof import("../app/components/sections/workspace/sectionWorkspace.vue")['default']
export const ToolsLogoLoader: typeof import("../app/components/tools/LogoLoader.vue")['default']
export const ToolsPagination: typeof import("../app/components/tools/Pagination.vue")['default']
export const ToolsPaginator: typeof import("../app/components/tools/Paginator.vue")['default']
export const ToolsErrorMessage: typeof import("../app/components/tools/errorMessage.vue")['default']
export const ToolsFoldersList: typeof import("../app/components/tools/foldersList.vue")['default']
export const ToolsIsConnected: typeof import("../app/components/tools/isConnected.vue")['default']
export const ToolsNotifications: typeof import("../app/components/tools/notifications.vue")['default']
export const ToolsTextEditor: typeof import("../app/components/tools/textEditor.vue")['default']
export const TutorialAnimatedBrandLogo: typeof import("../app/components/tutorial/AnimatedBrandLogo.vue")['default']
export const TutorialActionPrompt: typeof import("../app/components/tutorial/TutorialActionPrompt.vue")['default']
export const TutorialManager: typeof import("../app/components/tutorial/TutorialManager.vue")['default']
export const TutorialSpotlightMask: typeof import("../app/components/tutorial/TutorialSpotlightMask.vue")['default']
export const TutorialStepProgress: typeof import("../app/components/tutorial/TutorialStepProgress.vue")['default']
export const TutorialTooltipCard: typeof import("../app/components/tutorial/TutorialTooltipCard.vue")['default']
export const TutorialWelcomeModal: typeof import("../app/components/tutorial/TutorialWelcomeModal.vue")['default']
/**
 * Displays the welcome screen used by new Nuxt projects.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
 */
export const NuxtWelcome: typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
/**
 * Renders the selected layout around pages or error content.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
 */
export const NuxtLayout: typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
/**
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
/**
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
/**
 * Renders its default slot only on the client, with an optional server fallback.
 *
 * @see https://nuxt.com/docs/4.x/api/components/client-only
 */
export const ClientOnly: typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
/**
 * Renders its content only during development.
 *
 * @see https://nuxt.com/docs/4.x/api/components/dev-only
 */
export const DevOnly: typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
export const ServerPlaceholder: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
/**
 * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
 */
export const NuxtLink: typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
/**
 * Displays a progress bar during page navigation.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
 */
export const NuxtLoadingIndicator: typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
/**
 * Formats dates and times consistently across server and client using the user's locale.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
 */
export const NuxtTime: typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
/**
 * Announces route changes to assistive technologies using the current page title.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
 */
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
/**
 * Announces dynamic content changes to assistive technologies.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
 */
export const NuxtAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']
/**
 * Renders an optimized image through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
 */
export const NuxtImg: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
/**
 * Renders responsive optimized images through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
 */
export const NuxtPicture: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
export const NuxtPwaAssets: typeof import("../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaAssets")['default']
export const NuxtPwaManifest: typeof import("../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaManifest")['default']
/**
 * Renders the current page from the `pages/` directory.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
 */
export const NuxtPage: typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
export const NoScript: typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
export const Link: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
export const Base: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
export const Title: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
export const Meta: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
export const Style: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
export const Head: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
export const Html: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
export const Body: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
/**
 * Renders a non-interactive server component without shipping client-side JavaScript.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
 */
export const NuxtIsland: typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
export const LazyBaseInput: LazyComponent<typeof import("../app/components/BaseInput/BaseInput.vue")['default']>
export const LazyBaseInputBaseResearchInput: LazyComponent<typeof import("../app/components/BaseInput/BaseResearchInput.vue")['default']>
export const LazyBaseInputBaseSelectInput: LazyComponent<typeof import("../app/components/BaseInput/BaseSelectInput.vue")['default']>
export const LazyBaseInputBaseUploadCards: LazyComponent<typeof import("../app/components/BaseInput/BaseUploadCards.vue")['default']>
export const LazyButtonsAddButton: LazyComponent<typeof import("../app/components/buttons/addButton.vue")['default']>
export const LazyButtonsAddItemButton: LazyComponent<typeof import("../app/components/buttons/addItemButton.vue")['default']>
export const LazyButtonsExitButton: LazyComponent<typeof import("../app/components/buttons/exitButton.vue")['default']>
export const LazyButtonsFormButton: LazyComponent<typeof import("../app/components/buttons/formButton.vue")['default']>
export const LazyButtonsMainButton: LazyComponent<typeof import("../app/components/buttons/mainButton.vue")['default']>
export const LazyButtonsProfileButton: LazyComponent<typeof import("../app/components/buttons/profileButton.vue")['default']>
export const LazyButtonsSecondButton: LazyComponent<typeof import("../app/components/buttons/secondButton.vue")['default']>
export const LazyButtonsToolsButton: LazyComponent<typeof import("../app/components/buttons/toolsButton.vue")['default']>
export const LazyCardsCollaboratorCard: LazyComponent<typeof import("../app/components/cards/CollaboratorCard.vue")['default']>
export const LazyCardsPendingCollaboratorCard: LazyComponent<typeof import("../app/components/cards/PendingCollaboratorCard.vue")['default']>
export const LazyCardsAffairsCards: LazyComponent<typeof import("../app/components/cards/affairsCards.vue")['default']>
export const LazyCardsArchiveCategoryCard: LazyComponent<typeof import("../app/components/cards/archiveCategoryCard.vue")['default']>
export const LazyCardsCustomerCard: LazyComponent<typeof import("../app/components/cards/customerCard.vue")['default']>
export const LazyCardsEmptyCards: LazyComponent<typeof import("../app/components/cards/emptyCards.vue")['default']>
export const LazyCardsFeaturesCards: LazyComponent<typeof import("../app/components/cards/featuresCards.vue")['default']>
export const LazyCardsFileCards: LazyComponent<typeof import("../app/components/cards/fileCards.vue")['default']>
export const LazyCardsFolderCards: LazyComponent<typeof import("../app/components/cards/folderCards.vue")['default']>
export const LazyCardsMyfileCards: LazyComponent<typeof import("../app/components/cards/myfileCards.vue")['default']>
export const LazyCardsPendingInviteCard: LazyComponent<typeof import("../app/components/cards/pendingInviteCard.vue")['default']>
export const LazyFormsCodeForm: LazyComponent<typeof import("../app/components/forms/codeForm.vue")['default']>
export const LazyFormsLoginForm: LazyComponent<typeof import("../app/components/forms/loginForm.vue")['default']>
export const LazyFormsRegistrationForm: LazyComponent<typeof import("../app/components/forms/registrationForm.vue")['default']>
export const LazyLayoutFooterSection: LazyComponent<typeof import("../app/components/layout/footerSection.vue")['default']>
export const LazyModaleAddClientModale: LazyComponent<typeof import("../app/components/modale/addClientModale.vue")['default']>
export const LazyModaleAddDossierModale: LazyComponent<typeof import("../app/components/modale/addDossierModale.vue")['default']>
export const LazyModaleArchiveModale: LazyComponent<typeof import("../app/components/modale/archiveModale.vue")['default']>
export const LazyModaleClientDossiersModale: LazyComponent<typeof import("../app/components/modale/clientDossiersModale.vue")['default']>
export const LazyModaleDeleteModale: LazyComponent<typeof import("../app/components/modale/deleteModale.vue")['default']>
export const LazyModaleDetailModale: LazyComponent<typeof import("../app/components/modale/detailModale.vue")['default']>
export const LazyModaleDetailsModale: LazyComponent<typeof import("../app/components/modale/detailsModale.vue")['default']>
export const LazyModaleDocumentVersionsModale: LazyComponent<typeof import("../app/components/modale/documentVersionsModale.vue")['default']>
export const LazyModaleEditClientModale: LazyComponent<typeof import("../app/components/modale/editClientModale.vue")['default']>
export const LazyModaleEditDossierModale: LazyComponent<typeof import("../app/components/modale/editDossierModale.vue")['default']>
export const LazyModaleErrorModale: LazyComponent<typeof import("../app/components/modale/errorModale.vue")['default']>
export const LazyModaleFilePreviewModale: LazyComponent<typeof import("../app/components/modale/filePreviewModale.vue")['default']>
export const LazyModaleInviteModale: LazyComponent<typeof import("../app/components/modale/inviteModale.vue")['default']>
export const LazyModaleLinkModale: LazyComponent<typeof import("../app/components/modale/linkModale.vue")['default']>
export const LazyModaleMoveDocModale: LazyComponent<typeof import("../app/components/modale/moveDocModale.vue")['default']>
export const LazyModaleRenameDocModale: LazyComponent<typeof import("../app/components/modale/renameDocModale.vue")['default']>
export const LazyModaleRenameModale: LazyComponent<typeof import("../app/components/modale/renameModale.vue")['default']>
export const LazyModaleRestoreModale: LazyComponent<typeof import("../app/components/modale/restoreModale.vue")['default']>
export const LazyModaleSendToWorkspaceModale: LazyComponent<typeof import("../app/components/modale/sendToWorkspaceModale.vue")['default']>
export const LazyModaleShareModale: LazyComponent<typeof import("../app/components/modale/shareModale.vue")['default']>
export const LazyModaleSuccesModale: LazyComponent<typeof import("../app/components/modale/succesModale.vue")['default']>
export const LazyModaleUploadDocModale: LazyComponent<typeof import("../app/components/modale/uploadDocModale.vue")['default']>
export const LazyModaleViewClientModale: LazyComponent<typeof import("../app/components/modale/viewClientModale.vue")['default']>
export const LazyNavbarAffairSiraGitGraph: LazyComponent<typeof import("../app/components/navbar/affairSiraGitGraph.vue")['default']>
export const LazyNavbarAffairTree: LazyComponent<typeof import("../app/components/navbar/affairTree.vue")['default']>
export const LazyNavbarAffairTreeFolderItem: LazyComponent<typeof import("../app/components/navbar/affairTreeFolderItem.vue")['default']>
export const LazyNavbarHeaderNav: LazyComponent<typeof import("../app/components/navbar/headerNav.vue")['default']>
export const LazyNavbar: LazyComponent<typeof import("../app/components/navbar/navbar.vue")['default']>
export const LazyNavbarSideTools: LazyComponent<typeof import("../app/components/navbar/sideTools.vue")['default']>
export const LazyNavbarSidebar: LazyComponent<typeof import("../app/components/navbar/sidebar.vue")['default']>
export const LazySectionsArchivesArchiveClientsTab: LazyComponent<typeof import("../app/components/sections/archives/archiveClientsTab.vue")['default']>
export const LazySectionsArchivesArchiveDossiersTab: LazyComponent<typeof import("../app/components/sections/archives/archiveDossiersTab.vue")['default']>
export const LazySectionsArchivesSectionArchives: LazyComponent<typeof import("../app/components/sections/archives/sectionArchives.vue")['default']>
export const LazySectionsCustomersSectionCustomers: LazyComponent<typeof import("../app/components/sections/customers/sectionCustomers.vue")['default']>
export const LazySectionsCustomersSectionTrash: LazyComponent<typeof import("../app/components/sections/customers/sectionTrash.vue")['default']>
export const LazySectionsDashboardSectionAffairSection: LazyComponent<typeof import("../app/components/sections/dashboard-section/affairSection.vue")['default']>
export const LazySectionsDashboardSection: LazyComponent<typeof import("../app/components/sections/dashboard-section/dashboardSection.vue")['default']>
export const LazySectionsDashboardSectionMyFolderFileSpace: LazyComponent<typeof import("../app/components/sections/dashboard-section/myFolderFileSpace.vue")['default']>
export const LazySectionsDashboardSectionMySpaceSection: LazyComponent<typeof import("../app/components/sections/dashboard-section/mySpaceSection.vue")['default']>
export const LazySectionsSettingsCollaboratorSettings: LazyComponent<typeof import("../app/components/sections/settings/collaboratorSettings.vue")['default']>
export const LazySectionsSettingsSectionCollaborators: LazyComponent<typeof import("../app/components/sections/settings/sectionCollaborators.vue")['default']>
export const LazySectionsSettingsSectionSettings: LazyComponent<typeof import("../app/components/sections/settings/sectionSettings.vue")['default']>
export const LazySectionsSupportFaqAccordion: LazyComponent<typeof import("../app/components/sections/support/SupportFaqAccordion.vue")['default']>
export const LazySectionsSupportTutorialTrackCard: LazyComponent<typeof import("../app/components/sections/support/TutorialTrackCard.vue")['default']>
export const LazySectionsSupportSectionSupport: LazyComponent<typeof import("../app/components/sections/support/sectionSupport.vue")['default']>
export const LazySectionsWorkspaceAffairCommentsDrawer: LazyComponent<typeof import("../app/components/sections/workspace/affairCommentsDrawer.vue")['default']>
export const LazySectionsWorkspaceAffairDetailSection: LazyComponent<typeof import("../app/components/sections/workspace/affairDetailSection.vue")['default']>
export const LazySectionsWorkspaceSectionWorkspace: LazyComponent<typeof import("../app/components/sections/workspace/sectionWorkspace.vue")['default']>
export const LazyToolsLogoLoader: LazyComponent<typeof import("../app/components/tools/LogoLoader.vue")['default']>
export const LazyToolsPagination: LazyComponent<typeof import("../app/components/tools/Pagination.vue")['default']>
export const LazyToolsPaginator: LazyComponent<typeof import("../app/components/tools/Paginator.vue")['default']>
export const LazyToolsErrorMessage: LazyComponent<typeof import("../app/components/tools/errorMessage.vue")['default']>
export const LazyToolsFoldersList: LazyComponent<typeof import("../app/components/tools/foldersList.vue")['default']>
export const LazyToolsIsConnected: LazyComponent<typeof import("../app/components/tools/isConnected.vue")['default']>
export const LazyToolsNotifications: LazyComponent<typeof import("../app/components/tools/notifications.vue")['default']>
export const LazyToolsTextEditor: LazyComponent<typeof import("../app/components/tools/textEditor.vue")['default']>
export const LazyTutorialAnimatedBrandLogo: LazyComponent<typeof import("../app/components/tutorial/AnimatedBrandLogo.vue")['default']>
export const LazyTutorialActionPrompt: LazyComponent<typeof import("../app/components/tutorial/TutorialActionPrompt.vue")['default']>
export const LazyTutorialManager: LazyComponent<typeof import("../app/components/tutorial/TutorialManager.vue")['default']>
export const LazyTutorialSpotlightMask: LazyComponent<typeof import("../app/components/tutorial/TutorialSpotlightMask.vue")['default']>
export const LazyTutorialStepProgress: LazyComponent<typeof import("../app/components/tutorial/TutorialStepProgress.vue")['default']>
export const LazyTutorialTooltipCard: LazyComponent<typeof import("../app/components/tutorial/TutorialTooltipCard.vue")['default']>
export const LazyTutorialWelcomeModal: LazyComponent<typeof import("../app/components/tutorial/TutorialWelcomeModal.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtWelcome>`.
 *
 * Displays the welcome screen used by new Nuxt projects.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-welcome
 */
export const LazyNuxtWelcome: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtLayout>`.
 *
 * Renders the selected layout around pages or error content.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-layout
 */
export const LazyNuxtLayout: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
/**
 * Lazy-loaded version of `<NuxtErrorBoundary>`.
 *
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtErrorBoundary>`.
 *
 * Catches errors from its default slot, on the server and the client, and renders an error slot.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-error-boundary
 */
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
/**
 * Lazy-loaded version of `<ClientOnly>`.
 *
 * Renders its default slot only on the client, with an optional server fallback.
 *
 * @see https://nuxt.com/docs/4.x/api/components/client-only
 */
export const LazyClientOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
/**
 * Lazy-loaded version of `<DevOnly>`.
 *
 * Renders its content only during development.
 *
 * @see https://nuxt.com/docs/4.x/api/components/dev-only
 */
export const LazyDevOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
export const LazyServerPlaceholder: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
/**
 * Lazy-loaded version of `<NuxtLink>`.
 *
 * A drop-in replacement for Vue Router's `<RouterLink>` and the HTML `<a>` element.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-link
 */
export const LazyNuxtLink: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
/**
 * Lazy-loaded version of `<NuxtLoadingIndicator>`.
 *
 * Displays a progress bar during page navigation.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-loading-indicator
 */
export const LazyNuxtLoadingIndicator: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
/**
 * Lazy-loaded version of `<NuxtTime>`.
 *
 * Formats dates and times consistently across server and client using the user's locale.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-time
 */
export const LazyNuxtTime: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
/**
 * Lazy-loaded version of `<NuxtRouteAnnouncer>`.
 *
 * Announces route changes to assistive technologies using the current page title.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-route-announcer
 */
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
/**
 * Lazy-loaded version of `<NuxtAnnouncer>`.
 *
 * Announces dynamic content changes to assistive technologies.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-announcer
 */
export const LazyNuxtAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-announcer")['default']>
/**
 * Lazy-loaded version of `<NuxtImg>`.
 *
 * Renders an optimized image through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-img
 */
export const LazyNuxtImg: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
/**
 * Lazy-loaded version of `<NuxtPicture>`.
 *
 * Renders responsive optimized images through the Nuxt Image module.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-picture
 */
export const LazyNuxtPicture: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
export const LazyNuxtPwaAssets: LazyComponent<typeof import("../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaAssets")['default']>
export const LazyNuxtPwaManifest: LazyComponent<typeof import("../node_modules/@vite-pwa/nuxt/dist/runtime/components/NuxtPwaManifest")['default']>
/**
 * Lazy-loaded version of `<NuxtPage>`.
 *
 * Renders the current page from the `pages/` directory.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-page
 */
export const LazyNuxtPage: LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
export const LazyNoScript: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
export const LazyLink: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
export const LazyBase: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
export const LazyTitle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
export const LazyMeta: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
export const LazyStyle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
export const LazyHead: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
export const LazyHtml: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
export const LazyBody: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
/**
 * Lazy-loaded version of `<NuxtIsland>`.
 *
 * Renders a non-interactive server component without shipping client-side JavaScript.
 *
 * @see https://nuxt.com/docs/4.x/api/components/nuxt-island
 */
export const LazyNuxtIsland: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>

export const componentNames: string[]
