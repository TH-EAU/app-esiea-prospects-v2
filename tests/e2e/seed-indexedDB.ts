import type { Page } from "@playwright/test";

export async function seedIndexedDB(page: Page, mockLead: any) {
  // Use native IndexedDB API directly without depending on window.__DB_PROMISE
  await page.evaluate(async (args) => {
    const { lead } = args;
    return new Promise<void>((resolve, reject) => {
      // Open the database directly using IndexedDB API
      const request = indexedDB.open("app-prospect-db", 1);

      request.onerror = () => {
        reject(new Error(`Failed to open database: ${request.error}`));
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as any).result;
        if (!db.objectStoreNames.contains("items")) {
          const store = db.createObjectStore("items", {
            keyPath: "id",
            autoIncrement: true,
          });
          store.createIndex("by-updatedAt", "updatedAt");
          store.createIndex("type_idx", "type");
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(["items"], "readwrite");
        const store = transaction.objectStore("items");

        // Prepare the item with type and UUID
        let newItem = {
          ...lead,
          type: "lead",
          uuid: crypto.randomUUID(),
        };

            const addRequest = store.add(newItem);

        addRequest.onerror = () => {
          db.close();
          reject(new Error(`Failed to add lead: ${addRequest.error}`));
        };

        addRequest.onsuccess = () => {
          db.close();
          console.log("[SEED] Lead added to IndexedDB:", newItem.id);
          resolve();
        };
      };
    });
  }, { lead: mockLead });
}
