import { defineEventHandler, readMultipartFormData, setResponseHeader } from 'h3';

const MAX_TOTAL_BYTES = 20 * 1024 * 1024;

interface SerializedShareFile {
  name: string;
  type: string;
  base64: string;
}

export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event).catch(() => null);
  const serializedFiles: SerializedShareFile[] = [];
  let totalBytes = 0;

  if (parts) {
    for (const part of parts) {
      if (!part.filename || !part.data) continue;
      if (totalBytes + part.data.byteLength > MAX_TOTAL_BYTES) continue;
      totalBytes += part.data.byteLength;
      serializedFiles.push({
        name: part.filename,
        type: part.type || 'application/octet-stream',
        base64: part.data.toString('base64'),
      });
    }
  }

  const payloadJson = JSON.stringify(serializedFiles).replace(/</g, '\\u003c');

  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8');
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Importation vers DocSira...</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#F4F6FA;color:#002945;display:flex;align-items:center;justify-content:center;min-height:100dvh;margin:0;">
  <p style="font-weight:600;">Préparation des documents reçus...</p>
  <script>
    (async function () {
      try {
        var files = ${payloadJson};
        if (typeof caches !== 'undefined' && Array.isArray(files) && files.length > 0) {
          var cache = await caches.open('docsira-share-target');
          var manifest = [];
          for (var i = 0; i < files.length; i++) {
            var item = files[i];
            var binary = atob(item.base64);
            var bytes = new Uint8Array(binary.length);
            for (var j = 0; j < binary.length; j++) {
              bytes[j] = binary.charCodeAt(j);
            }
            var key = '/__shared_file_' + i + '__';
            await cache.put(key, new Response(bytes, { headers: { 'Content-Type': item.type || 'application/octet-stream' } }));
            manifest.push({ key: key, name: item.name, type: item.type });
          }
          await cache.put('/__shared_manifest__', new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/json' } }));
        }
      } catch (e) {
        console.error(e);
      }
      window.location.replace('/dashboard/affairs?shared=1');
    })();
  </script>
</body>
</html>`;
});

