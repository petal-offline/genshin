import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

const DB_NAME = 'genshin_wish_sim_asset_overrides_v1';
const STORE_NAME = 'assets';

function openAssetsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll(): Promise<Record<string, Blob>> {
  const db = await openAssetsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const result: Record<string, Blob> = {};
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        if (cursor.value instanceof Blob) {
          result[String(cursor.key)] = cursor.value;
        }
        cursor.continue();
      } else {
        resolve(result);
      }
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });
}

async function idbPut(key: string, blob: Blob): Promise<void> {
  const db = await openAssetsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openAssetsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClear(): Promise<void> {
  const db = await openAssetsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

interface AssetOverrideContextValue {
  overrides: Record<string, string>; // key -> Object URL
  setOverride: (key: string, file: Blob) => Promise<void>;
  removeOverride: (key: string) => Promise<void>;
  clearAllOverrides: () => Promise<void>;
  getOverrideUrl: (key: string) => string | undefined;
}

const AssetOverrideContext = createContext<AssetOverrideContextValue>({
  overrides: {},
  setOverride: async () => {},
  removeOverride: async () => {},
  clearAllOverrides: async () => {},
  getOverrideUrl: () => undefined,
});

export const AssetOverrideProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [overrides, setOverrides] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const createdUrls: string[] = [];

    idbGetAll()
      .then((blobs) => {
        if (!active) return;
        const urls: Record<string, string> = {};
        for (const [k, blob] of Object.entries(blobs)) {
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          urls[k] = url;
        }
        setOverrides(urls);
      })
      .catch(() => {
        // IndexedDB unavailable in private mode; silently continue
      });

    return () => {
      active = false;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const setOverride = useCallback(async (key: string, file: Blob) => {
    await idbPut(key, file);
    const nextUrl = URL.createObjectURL(file);
    setOverrides((prev) => {
      if (prev[key]) URL.revokeObjectURL(prev[key]);
      return { ...prev, [key]: nextUrl };
    });
  }, []);

  const removeOverride = useCallback(async (key: string) => {
    await idbDelete(key);
    setOverrides((prev) => {
      if (prev[key]) URL.revokeObjectURL(prev[key]);
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const clearAllOverrides = useCallback(async () => {
    await idbClear();
    setOverrides((prev) => {
      Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
      return {};
    });
  }, []);

  const getOverrideUrl = useCallback(
    (key: string) => overrides[key],
    [overrides],
  );

  return (
    <AssetOverrideContext.Provider
      value={{
        overrides,
        setOverride,
        removeOverride,
        clearAllOverrides,
        getOverrideUrl,
      }}
    >
      {children}
    </AssetOverrideContext.Provider>
  );
};

export function useAssetOverrides() {
  return useContext(AssetOverrideContext);
}
