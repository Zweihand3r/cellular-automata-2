const DATABASE_NAME = 'ca2-user-library';
const DATABASE_VERSION = 1;
const ENTRIES = 'entries';
const PAYLOADS = 'payloads';

export type LibraryEntry<T = unknown> = {
  id: string;
  kind: string;
  metadata: T;
  /** Encoded metadata plus payload, not browser database/index overhead. */
  byteLength: number;
};

let databasePromise: Promise<IDBDatabase> | null = null;

function openLibraryDatabase(): Promise<IDBDatabase> {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Local library storage is unavailable in this browser.'));
      return;
    }
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    let blocked = false;
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore(ENTRIES, { keyPath: 'id' }).createIndex('kind', 'kind');
      db.createObjectStore(PAYLOADS);
    };
    request.onerror = () => reject(request.error ?? new Error('Could not open the local library.'));
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Close other app tabs to update local library storage.'));
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => { db.close(); databasePromise = null; };
      resolve(db);
    };
  }).catch((error) => { databasePromise = null; throw error; });
  return databasePromise;
}

function transactionDone(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('The local library transaction was cancelled.'));
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not update the local library.'));
  });
}

function requestResult<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not read the local library.'));
  });
}

export async function listLibraryEntries<T>(kind?: string): Promise<LibraryEntry<T>[]> {
  const db = await openLibraryDatabase();
  const transaction = db.transaction(ENTRIES, 'readonly');
  const done = transactionDone(transaction);
  const store = transaction.objectStore(ENTRIES);
  const request = kind ? store.index('kind').getAll(kind) : store.getAll();
  const [entries] = await Promise.all([requestResult(request), done]);
  return entries as LibraryEntry<T>[];
}

export async function readLibraryPayload(id: string): Promise<Blob> {
  const db = await openLibraryDatabase();
  const transaction = db.transaction(PAYLOADS, 'readonly');
  const done = transactionDone(transaction);
  const [payload] = await Promise.all([
    requestResult(transaction.objectStore(PAYLOADS).get(id)), done,
  ]);
  if (!(payload instanceof Blob)) throw new Error('This library entry is no longer available.');
  return payload;
}

export async function writeLibraryEntry<T>(id: string, kind: string, metadata: T, payload: Blob) {
  const entry: LibraryEntry<T> = {
    id, kind, metadata,
    byteLength: payload.size + new Blob([JSON.stringify(metadata)]).size,
  };
  const db = await openLibraryDatabase();
  const transaction = db.transaction([ENTRIES, PAYLOADS], 'readwrite');
  const done = transactionDone(transaction);
  transaction.objectStore(ENTRIES).put(entry);
  transaction.objectStore(PAYLOADS).put(payload, id);
  await done;
  return entry;
}

export async function deleteLibraryEntry(id: string) {
  const db = await openLibraryDatabase();
  const transaction = db.transaction([ENTRIES, PAYLOADS], 'readwrite');
  const done = transactionDone(transaction);
  transaction.objectStore(ENTRIES).delete(id);
  transaction.objectStore(PAYLOADS).delete(id);
  await done;
}

export async function getLibraryUsage() {
  const entries = await listLibraryEntries();
  const byKind: Record<string, number> = Object.create(null);
  for (const entry of entries) byKind[entry.kind] = (byKind[entry.kind] ?? 0) + entry.byteLength;
  return { byteLength: entries.reduce((sum, entry) => sum + entry.byteLength, 0), byKind };
}
