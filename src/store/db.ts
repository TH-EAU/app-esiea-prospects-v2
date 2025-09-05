import { openDB } from 'idb'

export const DB_NAME = "app-prospect-db";
export const STORE_NAME = "items";

export const getDBPromise = async () => {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
        store.createIndex('by-updatedAt', 'updatedAt')
        store.createIndex("type_idx", "type"); 
      }
    },
  });
}
