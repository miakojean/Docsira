import { onUnmounted, reactive, watchEffect } from 'vue';

export interface MobileHeaderConfig {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  backTo?: string;
  onBack?: (() => void) | null;
  searchable?: boolean;
  searchPlaceholder?: string;
  showMenuBtn?: boolean;
  onMenuClick?: (() => void) | null;
}

const headerState = reactive({
  title: 'DocSira',
  subtitle: '',
  showBack: false,
  backTo: '/dashboard',
  onBack: null as (() => void) | null,
  searchable: false,
  searchPlaceholder: 'Rechercher...',
  searchQuery: '',
  isSearchExpanded: false,
  showMenuBtn: false,
  onMenuClick: null as (() => void) | null,
});

let activeOwner: symbol | null = null;

export function useMobileHeader() {
  function resetSearch() {
    headerState.searchQuery = '';
    headerState.isSearchExpanded = false;
  }

  return {
    headerState,
    resetSearch,
  };
}

export function useConfigureMobileHeader(getter: () => MobileHeaderConfig) {
  const owner = Symbol('mobile-header-owner');
  activeOwner = owner;

  const stop = watchEffect(() => {
    const cfg = getter();
    activeOwner = owner;
    headerState.title = cfg.title;
    headerState.subtitle = cfg.subtitle ?? '';
    headerState.showBack = Boolean(cfg.showBack);
    headerState.backTo = cfg.backTo ?? '/dashboard';
    headerState.onBack = cfg.onBack ?? null;
    headerState.searchable = Boolean(cfg.searchable);
    headerState.searchPlaceholder = cfg.searchPlaceholder ?? 'Rechercher...';
    headerState.showMenuBtn = Boolean(cfg.showMenuBtn);
    headerState.onMenuClick = cfg.onMenuClick ?? null;
    if (!cfg.searchable) {
      headerState.searchQuery = '';
      headerState.isSearchExpanded = false;
    }
  });

  onUnmounted(() => {
    stop();
    if (activeOwner !== owner) return;
    activeOwner = null;
    headerState.onBack = null;
    headerState.onMenuClick = null;
    headerState.showBack = false;
    headerState.showMenuBtn = false;
    headerState.searchable = false;
    headerState.searchQuery = '';
    headerState.isSearchExpanded = false;
  });

  return { headerState };
}

