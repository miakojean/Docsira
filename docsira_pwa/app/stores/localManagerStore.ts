import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { SiraCategory } from './documentStore';

export interface Folder {
  id: string;
  name: string;
  path: string;
  createdAt?: string;
}

export interface FileItem {
  id: string;
  name: string;
  path: string;
  size: number;
  type: 'pdf' | 'docx' | 'doc' | 'image' | 'unknown';
  createdAt?: string;
}

export interface LocalItem {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
  lastModified?: number;
}

export interface LocalEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  extension: string;
  size: number | null;
  modifiedAt: number | null;
}

export interface BreadcrumbSegment {
  name: string;
  path: string;
}

export type LocalSortOption = 'name_asc' | 'name_desc' | 'date_desc' | 'size_desc';

export function normalizeLocalPath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z]:[/\\]?$/.test(trimmed)) {
    return `${trimmed[0]}:\\`;
  }
  if (trimmed === '/' || trimmed === '\\') return trimmed;
  return trimmed.replace(/[/\\]+$/, '');
}

export function extractBaseName(fullPath: string): string {
  const normalized = normalizeLocalPath(fullPath);
  if (!normalized) return 'Dossier';
  if (/^[a-zA-Z]:\\$/.test(normalized)) return normalized;
  const parts = normalized.split(/[/\\]/).filter(Boolean);
  return parts[parts.length - 1] || normalized;
}

export function extractParentPath(fullPath: string): string | null {
  const normalized = normalizeLocalPath(fullPath);
  if (!normalized || /^[a-zA-Z]:\\$/.test(normalized) || normalized === '/') {
    return null;
  }
  const sepIndex = Math.max(normalized.lastIndexOf('\\'), normalized.lastIndexOf('/'));
  if (sepIndex <= 0) {
    return normalized.startsWith('/') ? '/' : null;
  }
  const candidate = normalized.slice(0, sepIndex);
  if (/^[a-zA-Z]:$/.test(candidate)) {
    return `${candidate}\\`;
  }
  return candidate;
}

export function extractExtension(fileName: string, isDirectory: boolean): string {
  if (isDirectory) return '';
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === fileName.length - 1) return '';
  return fileName.slice(lastDot + 1).toLowerCase();
}

/**
 * Stub navigateur pour l'espace local (disponible uniquement dans l'app desktop Tauri).
 */
export const useLocalManagerStore = defineStore('localManager', () => {
  const pinnedFolders = ref<string[]>([]);
  const isPinnedLoaded = ref(true);
  const currentRootPath = ref('');
  const currentPath = ref('');
  const entries = ref<LocalEntry[]>([]);
  const viewMode = ref<'grid' | 'list'>('grid');
  const sortBy = ref<LocalSortOption>('name_asc');
  const isLoading = ref(false);
  const isMutating = ref(false);
  const errorMessage = ref('');

  // Alias rétrocompatibles
  const folders = ref<Folder[]>([]);
  const currentFolderFiles = ref<FileItem[]>([]);
  const currentItems = ref<LocalItem[]>([]);

  const breadcrumbs = computed<BreadcrumbSegment[]>(() => []);
  const parentPath = computed<string | null>(() => null);

  function clearError() {
    errorMessage.value = '';
  }

  async function loadPinnedFolders() {
    isPinnedLoaded.value = true;
    return [] as string[];
  }

  async function savePinnedFolders(_paths?: string[]) {}

  async function setViewMode(mode: 'grid' | 'list') {
    viewMode.value = mode;
  }

  async function pickAndPinFolder(): Promise<string | null> {
    errorMessage.value = "L'espace local est uniquement disponible sur l'application desktop.";
    return null;
  }

  async function createRootFolder(_name?: string): Promise<string | null> {
    errorMessage.value = "L'espace local est uniquement disponible sur l'application desktop.";
    return null;
  }

  async function unpinFolder(_folderPath: string) {
    return false;
  }

  async function openDirectory(_targetPath: string, _rootPath?: string) {
    return false;
  }

  async function refreshCurrentDirectory() {
    return false;
  }

  async function createSubfolder(_name: string) {
    return false;
  }

  async function importFilesToCurrentDir() {
    return 0;
  }

  async function renameEntry(_target: LocalEntry | string, _newName: string) {
    return false;
  }

  async function deleteEntry(_target: LocalEntry | string, _isDirectory?: boolean) {
    return false;
  }

  async function openWithSystem(_targetPath: string) {
    return false;
  }

  async function readLocalFileBytes(_targetPath: string): Promise<Uint8Array | null> {
    return null;
  }

  async function sendToWorkspace(
    _affairId: string,
    _sourcePath: string,
    _isDirectory: boolean,
    _category: SiraCategory = 'IDENTIFICATION',
  ): Promise<{ ok: boolean; uploadedCount: number; skippedCount: number }> {
    return { ok: false, uploadedCount: 0, skippedCount: 0 };
  }

  // Anciens alias conservés pour compatibilité
  async function pickAndAddFolder() { return null; }
  async function loadSavedFolders() { return []; }
  async function loadFolderFiles(_path: string) { return []; }
  async function createNewFile(_folderPath: string, _fileName: string, _content?: string) { return false; }
  async function uploadFileToFolder(_folderPath: string) { return false; }
  async function deleteFolder(_id: string) { return false; }
  async function renameFolder(_id: string, _newName: string) { return false; }
  async function renameFile(_oldPath: string, _newName: string) { return false; }
  async function deleteFile(_path: string) { return false; }
  async function openInSystem(_path: string) { return false; }
  async function loadDirectory(_path: string) { return []; }
  async function createFolder(_name: string) { return false; }
  async function renameItem(_oldPath: string, _newName: string) { return false; }
  async function deleteItem(_path: string) { return false; }
  async function readFileAsBytes(_path: string): Promise<Uint8Array | null> { return null; }

  return {
    pinnedFolders,
    isPinnedLoaded,
    currentRootPath,
    currentPath,
    entries,
    viewMode,
    sortBy,
    isLoading,
    isMutating,
    errorMessage,
    breadcrumbs,
    parentPath,
    clearError,
    loadPinnedFolders,
    savePinnedFolders,
    setViewMode,
    pickAndPinFolder,
    createRootFolder,
    unpinFolder,
    openDirectory,
    refreshCurrentDirectory,
    createSubfolder,
    importFilesToCurrentDir,
    renameEntry,
    deleteEntry,
    openWithSystem,
    readLocalFileBytes,
    sendToWorkspace,
    folders,
    currentFolderFiles,
    currentItems,
    pickAndAddFolder,
    loadSavedFolders,
    loadFolderFiles,
    createNewFile,
    uploadFileToFolder,
    deleteFolder,
    renameFolder,
    renameFile,
    deleteFile,
    openInSystem,
    loadDirectory,
    createFolder,
    renameItem,
    deleteItem,
    readFileAsBytes,
  };
});
