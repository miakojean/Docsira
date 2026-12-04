import { defineEventHandler, getRequestURL, proxyRequest, setResponseStatus } from 'h3';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const targetBase = String(config.apiTarget || 'http://127.0.0.1:8000')
    .trim()
    .replace(/\/+$/, '');

  const reqUrl = getRequestURL(event);
  const upstreamPath = reqUrl.pathname.replace(/^\/api(?=\/|$)/, '') || '/';
  const targetUrl = `${targetBase}${upstreamPath}${reqUrl.search}`;

  const extraHeaders: Record<string, string> = {};
  if (targetBase.includes('ngrok')) {
    extraHeaders['ngrok-skip-browser-warning'] = 'true';
  }

  try {
    return await proxyRequest(event, targetUrl, {
      headers: extraHeaders,
    });
  } catch (error) {
    console.error(`[DocSira Proxy] Échec vers ${targetUrl}:`, error);
    setResponseStatus(event, 503);
    return {
      error: `Impossible de joindre le serveur backend (${targetBase}). Vérifiez que le backend Django est démarré.`,
    };
  }
});

