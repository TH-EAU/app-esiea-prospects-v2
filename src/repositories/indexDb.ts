import { getDBPromise, STORE_NAME } from "@/store/db";

// Repository key factory
type BDType = {
  value: string;
};
export const ExhibitionBDType: BDType = { value: 'exhibition' };
export const LeadBDType: BDType = { value: 'lead' };

// DB methods
export const read = async (
  type: BDType,
  filters?: { field: string; values: string[] }
) => {
  const db = await getDBPromise();
  const tx = db.transaction(STORE_NAME, "readonly");
  const store = tx.objectStore(STORE_NAME);
  const index = store.index("type_idx");

  let items = await index.getAll(type.value);

  if (filters) {
    const { field, values } = filters;
    items = items.filter((item) => values.includes(item[field]));
  }

  await tx.done;
  return items;
};

export const readOne = async (type: BDType, id: string) => {
  const db = await getDBPromise();
  const tx = db.transaction(STORE_NAME, "readonly");
  const store = tx.objectStore(STORE_NAME);
  const index = store.index("type_idx");

  const items = await index.getAll(type.value);
  await tx.done;
  return items.find((item) => item.id === id);
};

export const create = async <T>(type: BDType, data: T) => {
  const db = await getDBPromise();
  const newItem = {
    ...data,
    type: type.value,
    uuid: crypto.randomUUID(),
  };
  await db.add(STORE_NAME, newItem);
  return newItem;
};

export const update = async <T extends { id: string }>(type: BDType, data: T) => {
  const db = await getDBPromise();
  const tx = db.transaction(STORE_NAME, "readwrite");

  const store = tx.objectStore(STORE_NAME);
  const index = store.index("type_idx");
  const items = await index.getAll(type.value);

  const existingItem = items.find((item) => item.id === data.id);
  if (!existingItem) {
    throw new Error(`Item with id ${data.id} not found`);
  }

  const updatedItem = { ...existingItem, ...data };
  await store.put(updatedItem);
  await tx.done;
  return updatedItem;
}

export const deleteOne = async (id: string) => {
  const db = await getDBPromise();
  await db.delete(STORE_NAME, id)
}