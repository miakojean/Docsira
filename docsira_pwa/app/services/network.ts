import { readonly, ref } from "vue";

const isOnlineState = ref<boolean>(
  typeof navigator !== "undefined" ? navigator.onLine : true,
);

let listenersRegistered = false;

function ensureBrowserListeners() {
  if (listenersRegistered || typeof window === "undefined") return;
  listenersRegistered = true;
  window.addEventListener("online", () => {
    isOnlineState.value = true;
  });
  window.addEventListener("offline", () => {
    isOnlineState.value = false;
  });
}

export function checkConnection(): Promise<boolean> {
  ensureBrowserListeners();
  const online = typeof navigator !== "undefined" ? navigator.onLine : true;
  isOnlineState.value = online;
  return Promise.resolve(online);
}

export function useNetworkStatus() {
  ensureBrowserListeners();
  void checkConnection();
  return {
    isOnline: readonly(isOnlineState),
    refreshConnection: checkConnection,
  };
}

export function watchConnection(
  onChange: (online: boolean) => void,
  initialOnline: boolean | null = null,
): () => void {
  ensureBrowserListeners();
  let last: boolean | null = initialOnline;

  const notifyIfChanged = (now: boolean) => {
    if (now !== last) {
      last = now;
      onChange(now);
    }
  };

  const handleOnline = () => notifyIfChanged(true);
  const handleOffline = () => notifyIfChanged(false);

  if (typeof window !== "undefined") {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
  }

  const timerId = setInterval(async () => {
    if (typeof document !== "undefined" && document.hidden) return;
    const now = await checkConnection();
    notifyIfChanged(now);
  }, 30000);

  return () => {
    clearInterval(timerId);
    if (typeof window !== "undefined") {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    }
  };
}
