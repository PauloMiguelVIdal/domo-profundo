import { STORAGE_CATEGORIES, type StorageCategory } from "@domo/contracts";
import {
  PRODUCTS_BY_ID,
  STORAGE_CATEGORY_COSTS_CENTS,
  STORAGE_PROFILES_CATALOG,
} from "../catalogs/index.js";
import { multiplyBps } from "../money.js";
import type { GameState } from "../state.js";

const MILLISLOT_SCALE = 1_000;

export function toMilliSlots(slots: number): number {
  return Math.round(slots * MILLISLOT_SCALE);
}

interface VariablePool {
  allowedCategories: readonly StorageCategory[];
  remainingMilliSlots: number;
}

export interface StorageSnapshot {
  usedMilliSlotsByCategory: Record<StorageCategory, number>;
  dedicatedCapacityMilliSlotsByCategory: Record<StorageCategory, number>;
  overflowMilliSlotsByCategory: Record<StorageCategory, number>;
  variablePools: VariablePool[];
  totalVariableCapacityMilliSlots: number;
  remainingVariableCapacityMilliSlots: number;
}

function emptyCategoryMap(): Record<StorageCategory, number> {
  const map = {} as Record<StorageCategory, number>;
  for (const cat of STORAGE_CATEGORIES) {
    map[cat] = 0;
  }
  return map;
}

/**
 * Allocates category overflows into shared variable warehouses ordered from
 * most-constrained (fewest allowed categories) to most-general.
 * Fixes the legacy double-counting bug across shared variable warehouses.
 */
function allocateOverflows(
  overflows: Record<StorageCategory, number>,
  pools: VariablePool[]
): { residualPools: VariablePool[]; unallocatedByCategory: Record<StorageCategory, number> } {
  const residualPools: VariablePool[] = pools.map((p) => ({
    allowedCategories: p.allowedCategories,
    remainingMilliSlots: p.remainingMilliSlots,
  }));
  const unallocated = emptyCategoryMap();

  const sortedPools = [...residualPools].sort(
    (a, b) => a.allowedCategories.length - b.allowedCategories.length
  );

  // Order categories by how few variable pools accept them (most constrained first)
  const categoriesByConstraint = [...STORAGE_CATEGORIES].sort((a, b) => {
    const countA = sortedPools.filter((p) => p.allowedCategories.includes(a)).length;
    const countB = sortedPools.filter((p) => p.allowedCategories.includes(b)).length;
    return countA - countB;
  });

  for (const cat of categoriesByConstraint) {
    let needed = overflows[cat];
    if (needed <= 0) continue;

    for (const pool of sortedPools) {
      if (needed <= 0) break;
      if (!pool.allowedCategories.includes(cat) || pool.remainingMilliSlots <= 0) continue;
      const take = Math.min(needed, pool.remainingMilliSlots);
      pool.remainingMilliSlots -= take;
      needed -= take;
    }

    unallocated[cat] = needed;
  }

  return { residualPools, unallocatedByCategory: unallocated };
}

export function calculateStorageSnapshot(
  state: Pick<GameState, "buildings" | "inventory" | "marketOrders">,
  includeInTransitBuys = false
): StorageSnapshot {
  const used = emptyCategoryMap();

  for (const [productId, qty] of Object.entries(state.inventory)) {
    if (qty <= 0) continue;
    const product = PRODUCTS_BY_ID.get(productId);
    if (!product) continue;
    used[product.storageCategory] += toMilliSlots(qty * product.slotSize);
  }

  if (includeInTransitBuys) {
    for (const order of state.marketOrders) {
      if (order.side !== "buy" || order.quantity <= 0) continue;
      const product = PRODUCTS_BY_ID.get(order.productId);
      if (!product) continue;
      used[product.storageCategory] += toMilliSlots(order.quantity * product.slotSize);
    }
  }

  const dedicated = emptyCategoryMap();
  const basePools: VariablePool[] = [];
  let totalVariableCap = 0;

  for (const profile of STORAGE_PROFILES_CATALOG) {
    const qty = state.buildings[profile.buildingId] ?? 0;
    if (qty <= 0) continue;
    const capMilli = toMilliSlots(qty * profile.capacityPerBuilding);

    if (profile.type === "dedicated") {
      const cat = profile.allowedCategories[0];
      if (cat) dedicated[cat] += capMilli;
    } else {
      basePools.push({
        allowedCategories: profile.allowedCategories,
        remainingMilliSlots: capMilli,
      });
      totalVariableCap += capMilli;
    }
  }

  const overflows = emptyCategoryMap();
  for (const cat of STORAGE_CATEGORIES) {
    overflows[cat] = Math.max(0, used[cat] - dedicated[cat]);
  }

  const { residualPools } = allocateOverflows(overflows, basePools);
  const remainingVariableCap = residualPools.reduce((acc, p) => acc + p.remainingMilliSlots, 0);

  return {
    usedMilliSlotsByCategory: used,
    dedicatedCapacityMilliSlotsByCategory: dedicated,
    overflowMilliSlotsByCategory: overflows,
    variablePools: residualPools,
    totalVariableCapacityMilliSlots: totalVariableCap,
    remainingVariableCapacityMilliSlots: remainingVariableCap,
  };
}

export function getAvailableMilliSlotsForCategory(
  state: Pick<GameState, "buildings" | "inventory" | "marketOrders">,
  category: StorageCategory,
  includeInTransitBuys = false
): number {
  const snapshot = calculateStorageSnapshot(state, includeInTransitBuys);
  const dedicatedFree = Math.max(
    0,
    snapshot.dedicatedCapacityMilliSlotsByCategory[category] -
      snapshot.usedMilliSlotsByCategory[category]
  );
  const variableFree = snapshot.variablePools
    .filter((p) => p.allowedCategories.includes(category))
    .reduce((acc, p) => acc + p.remainingMilliSlots, 0);

  return dedicatedFree + variableFree;
}

export function getMaxAddableQuantity(
  state: Pick<GameState, "buildings" | "inventory" | "marketOrders">,
  productId: string,
  includeInTransitBuys = false
): number {
  const product = PRODUCTS_BY_ID.get(productId);
  if (!product) return 0;

  const slotSizeMilli = toMilliSlots(product.slotSize);
  if (slotSizeMilli <= 0) return 0;

  const availableMilli = getAvailableMilliSlotsForCategory(
    state,
    product.storageCategory,
    includeInTransitBuys
  );
  return Math.max(0, Math.floor(availableMilli / slotSizeMilli));
}

export function canAddProductToStorage(
  state: Pick<GameState, "buildings" | "inventory" | "marketOrders">,
  productId: string,
  quantity: number,
  includeInTransitBuys = false
): boolean {
  if (!Number.isInteger(quantity) || quantity <= 0) return false;
  return quantity <= getMaxAddableQuantity(state, productId, includeInTransitBuys);
}

const SENSITIVE_MAINTENANCE_CATEGORIES = new Set<StorageCategory>([
  "pereciveis",
  "materiais_sensiveis",
  "aeronaves",
]);

/**
 * Computes monthly warehouse maintenance cost in integer cents,
 * preserving the legacy GameContext penalty and maintenance rate formulas.
 */
export function calculateWarehouseMaintenanceCents(buildings: Readonly<Record<string, number>>): bigint {
  let totalCents = 0n;

  for (const profile of STORAGE_PROFILES_CATALOG) {
    const qty = buildings[profile.buildingId] ?? 0;
    if (qty <= 0) continue;

    const cats = profile.allowedCategories;
    const avgCostCents =
      cats.reduce((acc, cat) => acc + BigInt(STORAGE_CATEGORY_COSTS_CENTS[cat]), 0n) /
      BigInt(cats.length);

    const penaltyBps = cats.length === 1 ? 10_000 : cats.length === 2 ? 11_500 : 13_500;
    const buildValuePerUnit = multiplyBps(
      BigInt(Math.round(profile.capacityPerBuilding)) * avgCostCents,
      penaltyBps
    );

    const isSensitive = cats.some((cat) => SENSITIVE_MAINTENANCE_CATEGORIES.has(cat));
    const maintenanceRateBps = isSensitive ? 250 : 150; // 2.5% or 1.5%
    const unitMaintenanceCents = multiplyBps(buildValuePerUnit, maintenanceRateBps);

    totalCents += unitMaintenanceCents * BigInt(qty);
  }

  return totalCents;
}
