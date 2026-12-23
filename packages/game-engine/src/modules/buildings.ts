import type { BaseBuildingId, SectorCode } from "@domo/contracts";
import {
  BASE_BUILDINGS_BY_ID,
  BUILDINGS_BY_ID,
  BUILDINGS_CATALOG,
  COMPANY_TIERS_BY_KEY,
  LICENSES_BY_ID,
} from "../catalogs/index.js";
import { multiplyBps } from "../money.js";
import { appendLedger, DomainError, type GameState } from "../state.js";

const DIVESTMENT_LIQUIDITY_BPS: Readonly<Record<string, number>> = Object.freeze({
  recessao: 5_000,
  declinio: 6_000,
  estavel: 7_000,
  progressiva: 7_500,
  aquecida: 8_000,
});

function assertPositiveInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new DomainError("INVALID_INPUT", `${label} must be a positive integer`);
  }
}

export function getBuildingPowerUpLevel(buildingId: string, ownedQty: number): 1 | 2 | 3 {
  const def = BUILDINGS_BY_ID.get(buildingId);
  if (!def) return 1;
  if (ownedQty >= def.powerUpLevels.level3.minQuantity) return 3;
  if (ownedQty >= def.powerUpLevels.level2.minQuantity) return 2;
  return 1;
}

/**
 * Computes aggregated efficiency bonuses received by a building from owned
 * related buildings (fixes the legacy PayTexes.jsx:233 array-path bug).
 */
export function calculateBuildingSynergyModifiers(
  state: Pick<GameState, "buildings">,
  buildingId: string
): { costReductionPct: number; revenueBoostPct: number } {
  const def = BUILDINGS_BY_ID.get(buildingId);
  if (!def) return { costReductionPct: 0, revenueBoostPct: 0 };

  const ownedQty = state.buildings[buildingId] ?? 0;
  const levelKey =
    ownedQty >= def.powerUpLevels.level3.minQuantity
      ? "level3"
      : ownedQty >= def.powerUpLevels.level2.minQuantity
        ? "level2"
        : "level1";

  let costReductionPct = 0;
  let revenueBoostPct = 0;

  for (const rel of def.receivesEfficiency) {
    const providerQty = state.buildings[rel.targetBuildingId] ?? 0;
    if (providerQty > 0) {
      costReductionPct += rel.costReductionPct[levelKey];
      revenueBoostPct += rel.revenueBoostPct[levelKey];
    }
  }

  return {
    costReductionPct: Math.min(95, Math.max(0, costReductionPct)),
    revenueBoostPct: Math.max(0, revenueBoostPct),
  };
}

export function buyBaseBuilding(
  state: GameState,
  baseId: BaseBuildingId,
  quantity: number
): GameState {
  assertPositiveInteger(quantity, "Base building quantity");
  const def = BASE_BUILDINGS_BY_ID.get(baseId);
  if (!def) {
    throw new DomainError("NOT_FOUND", `Unknown base building "${baseId}"`);
  }

  const requiredTerrains = def.requiredTerrains * quantity;
  if (requiredTerrains > 0 && state.baseBuildings.terrenos < requiredTerrains) {
    throw new DomainError(
      "PREREQUISITE_REQUIRED",
      `Need ${requiredTerrains} terrains to buy ${quantity}x ${baseId}`
    );
  }

  const totalCost = BigInt(def.constructionCostCents) * BigInt(quantity);
  if (state.balanceCents < totalCost) {
    throw new DomainError("INSUFFICIENT_BALANCE", `Insufficient balance to buy ${quantity}x ${baseId}`);
  }

  const nextBase = { ...state.baseBuildings };
  if (requiredTerrains > 0) {
    nextBase.terrenos -= requiredTerrains;
  }
  nextBase[baseId] += quantity;

  const nextBalance = state.balanceCents - totalCost;
  return {
    ...state,
    balanceCents: nextBalance,
    baseBuildings: nextBase,
    ledger: appendLedger(state.ledger, state.day, `buy_base_${baseId}`, -totalCost, nextBalance, baseId),
  };
}

export function buyLicense(state: GameState, licenseId: string): GameState {
  const def = LICENSES_BY_ID.get(licenseId);
  if (!def) {
    throw new DomainError("NOT_FOUND", `Unknown license "${licenseId}"`);
  }
  if (state.unlockedLicenses.includes(licenseId)) {
    throw new DomainError("ALREADY_EXISTS", `License "${licenseId}" is already unlocked`);
  }

  const cost = BigInt(def.costCents);
  if (state.balanceCents < cost) {
    throw new DomainError("INSUFFICIENT_BALANCE", `Insufficient balance to buy license "${licenseId}"`);
  }

  const nextBalance = state.balanceCents - cost;
  return {
    ...state,
    balanceCents: nextBalance,
    unlockedLicenses: [...state.unlockedLicenses, licenseId],
    ledger: appendLedger(state.ledger, state.day, "buy_license", -cost, nextBalance, licenseId),
  };
}

export function upgradeCompanyTier(state: GameState, targetTierKey: string): GameState {
  const current = COMPANY_TIERS_BY_KEY.get(state.companyTierKey);
  const target = COMPANY_TIERS_BY_KEY.get(targetTierKey);
  if (!current || !target) {
    throw new DomainError("NOT_FOUND", `Unknown company tier "${targetTierKey}"`);
  }
  if (target.rank !== current.rank + 1) {
    throw new DomainError(
      "INVALID_PROGRESSION",
      `Cannot upgrade directly from "${current.key}" to "${target.key}"`
    );
  }

  const cost = BigInt(target.upgradeCostCents);
  if (state.balanceCents < cost) {
    throw new DomainError("INSUFFICIENT_BALANCE", `Insufficient balance to upgrade to "${target.key}"`);
  }

  const nextBalance = state.balanceCents - cost;
  return {
    ...state,
    balanceCents: nextBalance,
    companyTierKey: target.key,
    ledger: appendLedger(state.ledger, state.day, "upgrade_company_tier", -cost, nextBalance, target.key),
  };
}

/**
 * Enforces all 4 CompanyTier caps (fixes legacy cardsModal.jsx:591 string-arg bypass).
 */
export function assertCompanyBuildingLimits(
  state: Pick<GameState, "companyTierKey" | "buildings">,
  buildingId: string,
  addQty: number
): void {
  const tier = COMPANY_TIERS_BY_KEY.get(state.companyTierKey);
  const def = BUILDINGS_BY_ID.get(buildingId);
  if (!tier || !def) {
    throw new DomainError("NOT_FOUND", "Unknown company tier or building");
  }

  const currentQty = state.buildings[buildingId] ?? 0;
  if (currentQty + addQty > tier.maxPerBuildingType) {
    throw new DomainError(
      "TIER_LIMIT_EXCEEDED",
      `Exceeds maxPerBuildingType (${tier.maxPerBuildingType}) for "${buildingId}"`
    );
  }

  const simulated = { ...state.buildings, [buildingId]: currentQty + addQty };
  let totalBuildings = 0;
  let distinctTypes = 0;
  const activeSectors = new Set<SectorCode>();

  for (const [bid, qty] of Object.entries(simulated)) {
    if (qty <= 0) continue;
    totalBuildings += qty;
    distinctTypes += 1;
    const bDef = BUILDINGS_BY_ID.get(bid);
    if (bDef) activeSectors.add(bDef.sector);
  }

  if (totalBuildings > tier.maxTotalBuildings) {
    throw new DomainError(
      "TIER_LIMIT_EXCEEDED",
      `Exceeds maxTotalBuildings (${tier.maxTotalBuildings})`
    );
  }
  if (distinctTypes > tier.maxDistinctBuildingTypes) {
    throw new DomainError(
      "TIER_LIMIT_EXCEEDED",
      `Exceeds maxDistinctBuildingTypes (${tier.maxDistinctBuildingTypes})`
    );
  }
  if (activeSectors.size > tier.maxSectors) {
    throw new DomainError("TIER_LIMIT_EXCEEDED", `Exceeds maxSectors (${tier.maxSectors})`);
  }
}

export function buyBuilding(state: GameState, buildingId: string, quantity = 1): GameState {
  assertPositiveInteger(quantity, "Building quantity");
  const def = BUILDINGS_BY_ID.get(buildingId);
  if (!def) {
    throw new DomainError("NOT_FOUND", `Unknown building "${buildingId}"`);
  }

  if (!state.unlockedLicenses.includes(def.unlockingLicenseId)) {
    throw new DomainError(
      "LICENSE_REQUIRED",
      `License "${def.unlockingLicenseId}" is required to build "${buildingId}"`
    );
  }

  for (const reqId of def.requiredBuildingIds) {
    if ((state.buildings[reqId] ?? 0) < 1) {
      throw new DomainError("PREREQUISITE_REQUIRED", `Requires at least 1x "${reqId}"`);
    }
  }

  for (const resId of def.constructionResourceBuildingIds) {
    if ((state.buildings[resId] ?? 0) < quantity) {
      throw new DomainError(
        "PREREQUISITE_REQUIRED",
        `Requires ${quantity}x "${resId}" as construction resource`
      );
    }
  }

  const nextBase = { ...state.baseBuildings };
  for (const baseId of ["terrenos", "lojasP", "lojasM", "lojasG"] as const) {
    const needed = def.requiredBaseBuildings[baseId] * quantity;
    if (needed > 0 && nextBase[baseId] < needed) {
      throw new DomainError("PREREQUISITE_REQUIRED", `Requires ${needed}x "${baseId}"`);
    }
    nextBase[baseId] -= needed;
  }

  const nextBuildings = { ...state.buildings };
  for (const resId of def.constructionResourceBuildingIds) {
    const remaining = (nextBuildings[resId] ?? 0) - quantity;
    if (remaining > 0) nextBuildings[resId] = remaining;
    else delete nextBuildings[resId];
  }

  assertCompanyBuildingLimits(
    { companyTierKey: state.companyTierKey, buildings: nextBuildings },
    buildingId,
    quantity
  );

  const totalCost = BigInt(def.constructionCostCents) * BigInt(quantity);
  if (state.balanceCents < totalCost) {
    throw new DomainError("INSUFFICIENT_BALANCE", `Insufficient balance to build ${quantity}x "${buildingId}"`);
  }

  nextBuildings[buildingId] = (nextBuildings[buildingId] ?? 0) + quantity;
  const nextBalance = state.balanceCents - totalCost;

  return {
    ...state,
    balanceCents: nextBalance,
    baseBuildings: nextBase,
    buildings: nextBuildings,
    ledger: appendLedger(state.ledger, state.day, "buy_building", -totalCost, nextBalance, buildingId),
  };
}

/**
 * Recursive unit patrimonio cost for a final building (with cycle guard).
 */
export function calculateBuildingUnitPatrimonioCents(
  buildingId: string,
  visited: Set<string> = new Set()
): bigint {
  if (visited.has(buildingId)) return 0n;
  visited.add(buildingId);

  const def = BUILDINGS_BY_ID.get(buildingId);
  if (!def) return 0n;

  let total = BigInt(def.constructionCostCents);
  for (const baseId of ["terrenos", "lojasP", "lojasM", "lojasG"] as const) {
    const qty = def.requiredBaseBuildings[baseId];
    if (qty > 0) {
      const baseDef = BASE_BUILDINGS_BY_ID.get(baseId);
      if (baseDef) total += BigInt(baseDef.constructionCostCents) * BigInt(qty);
    }
  }

  for (const resId of def.constructionResourceBuildingIds) {
    total += calculateBuildingUnitPatrimonioCents(resId, visited);
  }

  return total;
}

export function calculateSectorPatrimonioCents(
  state: Pick<GameState, "buildings">,
  sector: SectorCode
): bigint {
  let total = 0n;
  for (const def of BUILDINGS_CATALOG) {
    if (def.sector !== sector) continue;
    const qty = state.buildings[def.id] ?? 0;
    if (qty > 0) {
      total += calculateBuildingUnitPatrimonioCents(def.id) * BigInt(qty);
    }
  }
  return total;
}

/**
 * Official ADR-002 patrimonio base: strictly final buildings only
 * (excludes base properties and bank cash).
 */
export function calculateTotalPatrimonioCents(state: Pick<GameState, "buildings">): bigint {
  let total = 0n;
  for (const [buildingId, qty] of Object.entries(state.buildings)) {
    if (qty > 0) {
      total += calculateBuildingUnitPatrimonioCents(buildingId) * BigInt(qty);
    }
  }
  return total;
}

/**
 * Sells owned final buildings at sector liquidity ratio (fixes legacy SellModal "declinio" 10% bug).
 */
export function sellBuilding(state: GameState, buildingId: string, quantity = 1): GameState {
  assertPositiveInteger(quantity, "Sell building quantity");
  const def = BUILDINGS_BY_ID.get(buildingId);
  if (!def) {
    throw new DomainError("NOT_FOUND", `Unknown building "${buildingId}"`);
  }

  const owned = state.buildings[buildingId] ?? 0;
  if (owned < quantity) {
    throw new DomainError("INSUFFICIENT_STOCK", `Cannot sell ${quantity}x "${buildingId}" (owned: ${owned})`);
  }

  const sectorEco = state.sectors[def.sector].economyState;
  const liquidityBps = DIVESTMENT_LIQUIDITY_BPS[sectorEco] ?? 7_000;
  const grossValue = calculateBuildingUnitPatrimonioCents(buildingId) * BigInt(quantity);
  const netProceeds = multiplyBps(grossValue, liquidityBps);

  const nextBuildings = { ...state.buildings };
  const remaining = owned - quantity;
  if (remaining > 0) nextBuildings[buildingId] = remaining;
  else delete nextBuildings[buildingId];

  const nextBalance = state.balanceCents + netProceeds;
  return {
    ...state,
    balanceCents: nextBalance,
    buildings: nextBuildings,
    ledger: appendLedger(state.ledger, state.day, "sell_building", netProceeds, nextBalance, buildingId),
  };
}
