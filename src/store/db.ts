import { openDB } from 'idb'

const dbPromise = openDB('app-prospect-db', 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('items')) {
      const store = db.createObjectStore('items', { keyPath: 'id' })
      store.createIndex('by-updatedAt', 'updatedAt')
    }
  }
})

export const putItem = async (item: { id: string; value: string | number; updatedAt: number }) =>
  (await dbPromise).put('items', item)

export const getAllItems = async () => (await dbPromise).getAll('items')
