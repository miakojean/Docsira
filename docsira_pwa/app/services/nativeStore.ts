export interface AppKeyValueStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<boolean>;
  save(): Promise<void>;
}

export async function load(
  storeName: string,
  _options?: { autoSave?: boolean },
): Promise<AppKeyValueStore> {
  const prefix = `docsira_pwa:${storeName}:`;
  return {
    async get<T>(key: string): Promise<T | null> {
      if (typeof window === 'undefined') return null;
      try {
        const raw = localStorage.getItem(`${prefix}${key}`);
        if (raw === null) return null;
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    async set(key: string, value: unknown): Promise<void> {
      if (typeof window === 'undefined') return;
      try {
        if (value === undefined) {
          localStorage.removeItem(`${prefix}${key}`);
        } else {
          localStorage.setItem(`${prefix}${key}`, JSON.stringify(value));
        }
      } catch {
        // ignore quota errors
      }
    },
    async delete(key: string): Promise<boolean> {
      if (typeof window === 'undefined') return false;
      try {
        localStorage.removeItem(`${prefix}${key}`);
        return true;
      } catch {
        return false;
      }
    },
    async save(): Promise<void> {
      // localStorage persists synchronously
    },
  };
}

export function triggerBrowserDownload(blob: Blob, fileName: string): void {
  if (typeof window === 'undefined') return;
  const safeName = fileName || 'document';
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = safeName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
