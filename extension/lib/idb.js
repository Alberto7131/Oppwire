// Minimal promise wrapper. A fresh connection per call: nothing is cached across service-worker restarts.
const DB_NAME = 'oppwire';

export function openDb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore('queue', { autoIncrement: true });
      db.createObjectStore('seen', { keyPath: 'key' }).createIndex('ts', 'ts');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
export const done = (tx) => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error); });

export async function withDb(fn) {
  const db = await openDb();
  try { return await fn(db); } finally { db.close(); }
}
