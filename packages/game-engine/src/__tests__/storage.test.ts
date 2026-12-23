import { describe, expect, it } from "vitest";
import {
  calculateWarehouseMaintenanceCents,
  canAddProductToStorage,
  createInitialGameState,
  getMaxAddableQuantity,
} from "../index.js";

describe("storage module", () => {
  it("supports dedicated storage and prevents overflow", () => {
    const base = createInitialGameState({ initialDay: 270 });
    // silo is dedicated to agricolas_secos
    const state = {
      ...base,
      buildings: { silo: 1 },
    };

    const maxSeeds = getMaxAddableQuantity(state, "semente_milho");
    expect(maxSeeds).toBeGreaterThan(0);
    expect(canAddProductToStorage(state, "semente_milho", maxSeeds)).toBe(true);
    expect(canAddProductToStorage(state, "semente_milho", maxSeeds + 1)).toBe(false);
    expect(canAddProductToStorage(state, "semente_milho", 0)).toBe(false);
    expect(canAddProductToStorage(state, "semente_milho", 1.5)).toBe(false);
  });

  it("allocates shared variable warehouses without double counting across categories", () => {
    const base = createInitialGameState({ initialDay: 270 });
    // armazem accepts multiple categories as a shared variable pool
    const withArmazem = {
      ...base,
      buildings: { armazem: 1 },
    };

    const maxBefore = getMaxAddableQuantity(withArmazem, "semente_milho");
    expect(maxBefore).toBeGreaterThan(10);

    // Filling half with semente_milho must reduce available space for a DIFFERENT category in the same pool
    const halfUsed = Math.floor(maxBefore / 2);
    const afterFilling = {
      ...withArmazem,
      inventory: { semente_milho: halfUsed },
    };
    const maxAfter = getMaxAddableQuantity(afterFilling, "semente_milho");
    expect(maxAfter).toBe(maxBefore - halfUsed);
  });

  it("accounts for in-transit buy orders when includeInTransitBuys is true", () => {
    const base = createInitialGameState({ initialDay: 270 });
    const state = {
      ...base,
      buildings: { silo: 1 },
      marketOrders: [],
    };
    const maxFree = getMaxAddableQuantity(state, "semente_milho", true);
    const withPendingBuy = {
      ...state,
      marketOrders: [
        {
          id: "ord-1",
          side: "buy" as const,
          productId: "semente_milho",
          quantity: 10,
          totalCents: 1000n,
          remainingDays: 10,
          createdAtDay: 270,
        },
      ],
    };

    expect(getMaxAddableQuantity(withPendingBuy, "semente_milho", false)).toBe(maxFree);
    expect(getMaxAddableQuantity(withPendingBuy, "semente_milho", true)).toBe(maxFree - 10);
  });

  it("computes positive monthly warehouse maintenance for owned storage buildings", () => {
    expect(calculateWarehouseMaintenanceCents({})).toBe(0n);
    expect(calculateWarehouseMaintenanceCents({ armazem_de_materiais_sensiveis: 1 })).toBeGreaterThan(0n);
  });
});
