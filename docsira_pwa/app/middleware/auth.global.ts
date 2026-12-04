import { useAuthStore } from '../stores/authStore';
import { getStoredAuthToken, setUnauthorizedHandler } from '../services/api';

const PUBLIC_PATHS = new Set(['/', '/login', '/register', '/auth-code']);

let unauthorizedConfigured = false;

export default defineNuxtRouteMiddleware(async (to, from) => {
  if (import.meta.server) return;

  if (to.path.startsWith('/dashboard/mySpace')) {
    return navigateTo('/dashboard');
  }

  try {
    const authStore = useAuthStore();
    const router = useRouter();

    if (!unauthorizedConfigured) {
      unauthorizedConfigured = true;
      setUnauthorizedHandler(() => {
        authStore.resetLocalAuthState();
        const current = router.currentRoute.value;
        if (!PUBLIC_PATHS.has(current.path)) {
          void router.replace({ path: '/login', query: { redirect: current.fullPath } });
        }
      });
    }

    if (to.path !== from.path) {
      authStore.clearMessages();
    }

    if (!authStore.isHydrated) {
      await authStore.hydrateSession();
    }

    const hasAuth = authStore.isAuthenticated || Boolean(await getStoredAuthToken());
    const isPublic = PUBLIC_PATHS.has(to.path);

    if (!isPublic && !hasAuth) {
      return navigateTo({ path: '/login', query: { redirect: to.fullPath } });
    }

    if ((to.path === '/login' || to.path === '/register') && hasAuth) {
      return navigateTo('/dashboard');
    }
  } catch {
    if (!PUBLIC_PATHS.has(to.path)) {
      return navigateTo('/login');
    }
  }
});

