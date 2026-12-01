import { readonly, ref } from "vue";
import { invoke } from "@tauri-apps/api/core";

const isOnlineState = ref<boolean>(
  typeof navigator !== "undefined" ? navigator.onLine : true,
);

let listenersRegistered = false;

function ensureBrowserListeners() {
  if (listenersRegistered || typeof window === "undefined") return;
  listenersRegistered = true;
  window.addEventListener("online", () => {
    void checkConnection();
  });
  window.addEventListener("offline", () => {
    isOnlineState.value = false;
  });
}

export async function checkConnection(): Promise<boolean> {
  ensureBrowserListeners();
  let online: boolean;
  if ("__TAURI_INTERNALS__" in window) {
    try {
      online = await invoke<boolean>("is_online");
    } catch {
      online = typeof navigator !== "undefined" ? navigator.onLine : true;
    }
  } else {
    online = typeof navigator !== "undefined" ? navigator.onLine : true;
  }
  isOnlineState.value = online;
  return online;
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
) {
  let last: boolean | null = initialOnline;
  return setInterval(async () => {
    if (typeof document !== "undefined" && document.hidden) return;
    const now = await checkConnection();
    if (now !== last) {
      last = now;
      onChange(now);
    }
  }, 30000);
}