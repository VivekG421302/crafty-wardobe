import { openDB } from 'idb';

const DB_NAME = 'CraftyWardrobe';
const DB_VERSION = 1;

let dbPromise = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('clothes')) {
          db.createObjectStore('clothes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('outfits')) {
          db.createObjectStore('outfits', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('accessories')) {
          db.createObjectStore('accessories', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function dbGetAll(store) {
  const db = await getDB();
  return db.getAll(store);
}

export async function dbPut(store, obj) {
  const db = await getDB();
  return db.put(store, obj);
}

export async function dbDelete(store, id) {
  const db = await getDB();
  return db.delete(store, id);
}

export async function dbClear(store) {
  const db = await getDB();
  return db.clear(store);
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
