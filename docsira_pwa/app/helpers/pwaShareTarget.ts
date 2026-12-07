const SHARE_CACHE_NAME = 'docsira-share-target';
const MANIFEST_PATH = '/__shared_manifest__';

interface SharedManifestEntry {
  key: string;
  name: string;
  type: string;
}

/**
 * Récupère et purge les fichiers déposés via le Share Target PWA (/share-target).
 */
export async function consumeSharedFiles(): Promise<File[]> {
  if (typeof window === 'undefined' || typeof caches === 'undefined') {
    return [];
  }

  try {
    const cache = await caches.open(SHARE_CACHE_NAME);
    const manifestResp = await cache.match(MANIFEST_PATH);
    if (!manifestResp) return [];

    const entries = (await manifestResp.json().catch(() => [])) as SharedManifestEntry[];
    const files: File[] = [];

    for (const entry of entries) {
      if (!entry?.key) continue;
      const fileResp = await cache.match(entry.key);
      if (!fileResp) continue;
      const blob = await fileResp.blob();
      files.push(
        new File([blob], entry.name || 'document-partage', {
          type: entry.type || blob.type || 'application/octet-stream',
        })
      );
    }

    await caches.delete(SHARE_CACHE_NAME);
    return files;
  } catch {
    return [];
  }
}

