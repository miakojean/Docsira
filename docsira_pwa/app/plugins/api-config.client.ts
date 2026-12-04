import { setApiBaseUrl } from '../services/api';

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  if (config.public.apiUrl) {
    setApiBaseUrl(String(config.public.apiUrl));
  }
});
