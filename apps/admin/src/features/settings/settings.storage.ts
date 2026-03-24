type SettingsStoreValue<T> = {
  key: string;
  value: T;
  updatedAt: number;
};

const DB_NAME = 'travnet-settings';
const DB_VERSION = 1;
const STORE_NAME = 'settings';

let dbPromise: Promise<IDBDatabase> | null = null;

const openSettingsDb = () => {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return dbPromise;
};

export const getSettingsDraft = async <T>(key: string): Promise<T | null> => {
  const db = await openSettingsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const record = request.result as SettingsStoreValue<T> | undefined;
      resolve(record?.value ?? null);
    };
  });
};

export const setSettingsDraft = async <T>(key: string, value: T): Promise<void> => {
  const db = await openSettingsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const payload: SettingsStoreValue<T> = {
      key,
      value,
      updatedAt: Date.now(),
    };
    const request = store.put(payload);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};
