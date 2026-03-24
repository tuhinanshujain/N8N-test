const DB_NAME = 'travnet-operations';
const DB_VERSION = 1;
const STORE = 'ops-preferences';

let operationsDbPromise: Promise<IDBDatabase> | null = null;

const getDb = () => {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB not available'));
  }

  if (!operationsDbPromise) {
    operationsDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE);
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return operationsDbPromise;
};

export type OpsQueueFilters = {
  tab: string;
  search: string;
  agent: string;
  payment: string;
};

export type OpsTaskBoardPrefs = {
  viewMode: string;
  search: string;
  urgencyFilter: string;
};

export type TravelKitPrefs = {
  includePricing: boolean;
  showBranding: boolean;
  addTips: boolean;
};

const getPreference = async <T>(key: string): Promise<T | null> => {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const request = store.get(key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      resolve((request.result as T) ?? null);
    };
  });
};

const setPreference = async <T>(key: string, value: T) => {
  const db = await getDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const request = store.put(value, key);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

export const getOpsQueueFilters = () => getPreference<OpsQueueFilters>('queue-filters');
export const saveOpsQueueFilters = (filters: OpsQueueFilters) => setPreference('queue-filters', filters);

export const getOpsTaskBoardPrefs = () => getPreference<OpsTaskBoardPrefs>('taskboard-prefs');
export const saveOpsTaskBoardPrefs = (prefs: OpsTaskBoardPrefs) => setPreference('taskboard-prefs', prefs);

export const getTravelKitPrefs = () => getPreference<TravelKitPrefs>('travel-kit-prefs');
export const saveTravelKitPrefs = (prefs: TravelKitPrefs) => setPreference('travel-kit-prefs', prefs);
