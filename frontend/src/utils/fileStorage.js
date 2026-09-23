/**
 * IndexedDB Utility for Client-Side File Persistence
 *
 * Stores raw File/Blob objects and their metadata locally in the browser
 * so users don't have to re-select their CSV datasets on page reload or restart.
 */

const DB_NAME = 'wodle_file_cache_db';
const DB_VERSION = 1;
const STORE_NAME = 'cached_files';

/**
 * Opens or initializes the IndexedDB instance.
 * @returns {Promise<IDBDatabase>}
 */
function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Saves a File or Blob into IndexedDB with metadata.
 * @param {string} key - Unique key identifier (e.g. 'workoutFile', 'biometricsFile' or prefixed with userId)
 * @param {File|Blob} file - The file object to persist
 * @returns {Promise<void>}
 */
export async function saveCachedFile(key, file) {
  if (!file) return;

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    // Read the arrayBuffer or store the file blob directly
    const record = {
      key,
      name: file.name || `${key}.csv`,
      type: file.type || 'text/csv',
      size: file.size || 0,
      lastModified: file.lastModified || Date.now(),
      cachedAt: new Date().toISOString(),
      blob: file
    };

    const request = store.put(record);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Retrieves a cached File from IndexedDB and reconstructs a proper File object.
 * @param {string} key - Unique key identifier
 * @returns {Promise<{ file: File, meta: { name: string, size: number, cachedAt: string } } | null>}
 */
export async function getCachedFile(key) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => {
        const record = request.result;
        if (!record || !record.blob) {
          resolve(null);
          return;
        }

        // Reconstruct standard File object from stored Blob/File
        const fileObj = new File([record.blob], record.name, {
          type: record.type || 'text/csv',
          lastModified: record.lastModified || Date.now()
        });

        resolve({
          file: fileObj,
          meta: {
            name: record.name,
            size: record.size,
            cachedAt: record.cachedAt,
            lastModified: record.lastModified
          }
        });
      };

      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn(`[FileStorage] Failed to get cached file for ${key}:`, err);
    return null;
  }
}

/**
 * Deletes a single cached file by key.
 * @param {string} key
 * @returns {Promise<void>}
 */
export async function deleteCachedFile(key) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn(`[FileStorage] Failed to delete cached file for ${key}:`, err);
  }
}

/**
 * Clears all cached files from IndexedDB.
 * @returns {Promise<void>}
 */
export async function clearAllCachedFiles() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('[FileStorage] Failed to clear cached files:', err);
  }
}
