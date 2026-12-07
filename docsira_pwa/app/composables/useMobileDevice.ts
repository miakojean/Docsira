import { computed, onMounted, onUnmounted, ref } from 'vue';

export function useMobileDevice() {
  const isMobile = ref(false);
  const isPhone = ref(false);

  let mobileMq: MediaQueryList | null = null;
  let phoneMq: MediaQueryList | null = null;

  const updateMatches = () => {
    if (typeof window === 'undefined') return;
    isMobile.value = window.matchMedia('(max-width: 1023px)').matches;
    isPhone.value = window.matchMedia('(max-width: 767px)').matches;
  };

  onMounted(() => {
    if (typeof window === 'undefined') return;
    mobileMq = window.matchMedia('(max-width: 1023px)');
    phoneMq = window.matchMedia('(max-width: 767px)');
    updateMatches();
    mobileMq.addEventListener('change', updateMatches);
    phoneMq.addEventListener('change', updateMatches);
  });

  onUnmounted(() => {
    mobileMq?.removeEventListener('change', updateMatches);
    phoneMq?.removeEventListener('change', updateMatches);
  });

  const canNativeShare = computed<boolean>(
    () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  );

  function canShareFiles(files: File[]): boolean {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
    if (files.length === 0) return false;
    if (typeof navigator.canShare !== 'function') return false;
    try {
      return navigator.canShare({ files });
    } catch {
      return false;
    }
  }

  async function shareNative(data: ShareData): Promise<boolean> {
    if (!canNativeShare.value) return false;
    try {
      if (data.files && data.files.length > 0 && !canShareFiles(data.files)) {
        const { files: _ignored, ...rest } = data;
        await navigator.share(rest);
        return true;
      }
      await navigator.share(data);
      return true;
    } catch {
      return false;
    }
  }

  return {
    isMobile,
    isPhone,
    canNativeShare,
    canShareFiles,
    shareNative,
  };
}

