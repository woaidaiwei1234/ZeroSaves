import type { LocalVaultSave, NetworkSaveEntry } from '../types/saves';

const DB_NAME = 'zerosaves_vault_v1';
const DB_VERSION = 1;
const STORE_SAVES = 'local_saves';
const CUSTOM_SAVES_KEY = 'zerosaves_submitted_network_saves_v1';
const BOOKMARKS_KEY = 'zerosaves_bookmarks_v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVES)) {
        db.createObjectStore(STORE_SAVES, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listVaultSaves(): Promise<LocalVaultSave[]> {
  if (typeof indexedDB === 'undefined') return [];
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readonly');
    const req = tx.objectStore(STORE_SAVES).getAll();
    req.onsuccess = () => {
      const items = (req.result as LocalVaultSave[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function putVaultSave(entry: LocalVaultSave): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readwrite');
    tx.objectStore(STORE_SAVES).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteVaultSave(id: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SAVES, 'readwrite');
    tx.objectStore(STORE_SAVES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function computeSha256Hex(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hash = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic checksum for non-secure contexts
  const bytes = new Uint8Array(buf);
  let h1 = 0xdeadbeef;
  for (let i = 0; i < bytes.length; i++) {
    h1 = Math.imul(h1 ^ bytes[i], 2654435761);
  }
  return ((h1 ^ (h1 >>> 16)) >>> 0).toString(16).padStart(8, '0');
}

export function loadSubmittedNetworkSaves(): NetworkSaveEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SAVES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as NetworkSaveEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveSubmittedNetworkSaves(items: NetworkSaveEntry[]): void {
  try {
    localStorage.setItem(CUSTOM_SAVES_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(ids: string[]): void {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}
