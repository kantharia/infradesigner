import type { SavedCustomComponent, SavedDiagram } from './types';

export interface FsDirectoryHandle extends FileSystemDirectoryHandle {
  queryPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
  requestPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
}

const DB_NAME = 'infra-designer-fs';
const STORE_NAME = 'handles';
const FOLDER_KEY = 'projectsDir';
const CUSTOMS_FILENAME = 'custom-components.json';

export type FolderPermission = 'granted' | 'prompt' | 'denied' | 'unsupported' | 'none';

export function isFileSystemAccessSupported(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getSavedFolderHandle(): Promise<FsDirectoryHandle | null> {
  if (!isFileSystemAccessSupported()) return null;
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(FOLDER_KEY);
      req.onsuccess = () => resolve((req.result as FsDirectoryHandle | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function storeFolderHandle(handle: FsDirectoryHandle): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, FOLDER_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearSavedFolderHandle(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(FOLDER_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB cleanup errors
  }
}

export async function checkFolderPermission(
  handle: FsDirectoryHandle | null,
  requestIfNeeded = false,
): Promise<FolderPermission> {
  if (!isFileSystemAccessSupported()) return 'unsupported';
  if (!handle) return 'none';
  try {
    const state = (await handle.queryPermission?.({ mode: 'readwrite' })) ?? 'granted';
    if (state === 'granted') return 'granted';
    if (requestIfNeeded && state === 'prompt') {
      const next = (await handle.requestPermission?.({ mode: 'readwrite' })) ?? 'denied';
      return next;
    }
    return state;
  } catch {
    return 'denied';
  }
}

export async function pickLocalFolder(): Promise<FsDirectoryHandle | null> {
  if (!isFileSystemAccessSupported()) return null;
  const picker = (
    window as unknown as {
      showDirectoryPicker: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FsDirectoryHandle>;
    }
  ).showDirectoryPicker;
  const handle = await picker({ mode: 'readwrite' });
  await storeFolderHandle(handle);
  return handle;
}

function slugifyName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'untitled';
}

function filenameForDiagram(diagram: { id: string; name: string }): string {
  return `${slugifyName(diagram.name)}__${diagram.id}.json`;
}

async function removeOldDiagramFiles(
  handle: FsDirectoryHandle,
  id: string,
  keepFilename?: string,
): Promise<void> {
  if (!handle.values) return;
  const suffix = `__${id}.json`;
  for await (const entry of handle.values()) {
    if (entry.kind === 'file' && entry.name.endsWith(suffix) && entry.name !== keepFilename) {
      await handle.removeEntry(entry.name);
    }
  }
}

export async function writeDiagramToFolder(
  handle: FsDirectoryHandle,
  diagram: SavedDiagram,
): Promise<void> {
  const filename = filenameForDiagram(diagram);
  await removeOldDiagramFiles(handle, diagram.id, filename);
  const fileHandle = await handle.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  const payload = {
    format: 'infra-designer',
    version: 1,
    ...diagram,
  };
  await writable.write(JSON.stringify(payload, null, 2));
  await writable.close();
}

export async function deleteDiagramFromFolder(
  handle: FsDirectoryHandle,
  id: string,
): Promise<void> {
  await removeOldDiagramFiles(handle, id);
}

export async function writeCustomComponentsToFolder(
  handle: FsDirectoryHandle,
  items: SavedCustomComponent[],
): Promise<void> {
  const fileHandle = await handle.getFileHandle(CUSTOMS_FILENAME, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(JSON.stringify(items, null, 2));
  await writable.close();
}

export async function readProjectsFromFolder(handle: FsDirectoryHandle): Promise<{
  diagrams: SavedDiagram[];
  customComponents: SavedCustomComponent[] | null;
}> {
  const diagrams: SavedDiagram[] = [];
  let customComponents: SavedCustomComponent[] | null = null;
  if (!handle.values) return { diagrams, customComponents };

  for await (const entry of handle.values()) {
    if (entry.kind !== 'file' || !entry.name.endsWith('.json')) continue;
    try {
      const file = await (entry as FileSystemFileHandle).getFile();
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;

      if (entry.name === CUSTOMS_FILENAME && Array.isArray(parsed)) {
        customComponents = parsed as SavedCustomComponent[];
        continue;
      }

      if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
        const idFromFilename = entry.name.match(/__([^.]+)\.json$/)?.[1];
        const id = typeof parsed.id === 'string' && parsed.id ? parsed.id : idFromFilename;
        if (!id) continue;
        diagrams.push({
          id,
          name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : 'Untitled',
          updatedAt:
            typeof parsed.updatedAt === 'string'
              ? parsed.updatedAt
              : new Date(file.lastModified).toISOString(),
          nodes: parsed.nodes as SavedDiagram['nodes'],
          edges: parsed.edges as SavedDiagram['edges'],
          viewport:
            parsed.viewport && typeof parsed.viewport === 'object'
              ? (parsed.viewport as SavedDiagram['viewport'])
              : { x: 0, y: 0, zoom: 1 },
        });
      }
    } catch {
      // Skip unreadable or non-project JSON files
    }
  }

  diagrams.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return { diagrams, customComponents };
}
