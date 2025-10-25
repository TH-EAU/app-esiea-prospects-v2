let mockItems: any[] = [];
const mockIndex = {
  getAll: vi.fn(async (_type) => mockItems),
};
const mockStore = {
  index: vi.fn(() => mockIndex),
  put: vi.fn(async (item) => item),
};
const mockTx = {
  objectStore: vi.fn(() => mockStore),
  done: Promise.resolve(),
};
const mockDb = {
  transaction: vi.fn(() => mockTx),
  add: vi.fn(async (_store, item) => item),
  delete: vi.fn(async (_store, id) => id),
};

import { vi } from "vitest";
vi.mock("@/store/db", () => ({
  getDBPromise: async () => mockDb,
  STORE_NAME: "items",
}));

import { beforeEach, describe, expect, it } from "vitest";

import * as indexDb from "@/repositories/indexDb";
import { STORE_NAME } from "@/store/db";

describe("indexDb repository", () => {
  beforeEach(() => {
    mockItems = [];
    mockDb.add.mockClear();
    mockDb.delete.mockClear();
    mockStore.put.mockClear();
  });

  it("read retourne tous les items du type demandé", async () => {
    //ARRANGE
    mockItems = [{ id: "1", type: "lead" }, { id: "2", type: "lead" }];
    //ACT
    const result = await indexDb.read({ value: "lead" });
    //ASSERT
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("1");
  });

  it("read filtre les items selon le champ et les valeurs", async () => {
    //ARRANGE
    mockItems = [
      { id: "1", type: "lead", status: "A" },
      { id: "2", type: "lead", status: "B" },
    ];
    //ACT
    const result = await indexDb.read({ value: "lead" }, { field: "status", values: ["B"] });
    //ASSERT
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe("B");
  });

  it("readOne retourne l'item avec l'id donné", async () => {
    //ARRANGE
    mockItems = [{ id: "1", type: "lead" }, { id: "2", type: "lead" }];
    //ACT
    const result = await indexDb.readOne({ value: "lead" }, "2");
    //ASSERT
    expect(result).toBeDefined();
    expect(result.id).toBe("2");
  });

  it("create ajoute un nouvel item et retourne l'item créé", async () => {
    //ARRANGE
    const newLead = { id: "3", type: "lead" };
    //ACT
    const result = await indexDb.create({ value: "lead" }, newLead);
    //ASSERT
    expect(mockDb.add).toHaveBeenCalledWith(STORE_NAME, expect.objectContaining({ id: "3" }));
    expect(result.id).toBe("3");
  });

  it("update modifie un item existant et retourne l'item mis à jour", async () => {
    //ARRANGE
    mockItems = [{ id: "1", type: "lead", status: "A" }];
    //ACT
    const result = await indexDb.update({ value: "lead" }, { id: "1", status: "B" });
    //ASSERT
    expect(mockStore.put).toHaveBeenCalledWith(expect.objectContaining({ id: "1", status: "B" }));
    expect(result.status).toBe("B");
  });

  it("update lève une erreur si l'item n'existe pas", async () => {
    //ARRANGE
    mockItems = [{ id: "1", type: "lead" }];
    //ACT & ASSERT
    await expect(indexDb.update({ value: "lead" }, { id: "2", status: "B" })).rejects.toThrow();
  });

  it("deleteOne supprime l'item avec l'id donné", async () => {
    //ARRANGE
    //ACT
    await indexDb.deleteOne("1");
    //ASSERT
    expect(mockDb.delete).toHaveBeenCalledWith(STORE_NAME, "1");
  });
});
