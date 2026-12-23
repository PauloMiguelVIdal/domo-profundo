import { SALES_BUILDINGS_BY_ID, SALES_FORMULAS_BY_ID } from "../catalogs/index.js";
import { multiplyBps } from "../money.js";
import type { RngFn } from "../rng.js";
import {
  appendLedger,
  DomainError,
  type GameState,
  type SalesContractState,
  type SalesJobState,
} from "../state.js";
import { getBuildingPowerUpLevel } from "./buildings.js";
import { getProductMarketUnitPriceCents } from "./market.js";

function randomInRange(rng: RngFn, min: number, max: number): number {
  return min + rng() * (max - min);
}

export function getMaxSimultaneousSalesJobs(buildingId: string, ownedQty: number): number {
  const cfg = SALES_BUILDINGS_BY_ID.get(buildingId);
  if (!cfg || ownedQty <= 0) return 0;
  const level = getBuildingPowerUpLevel(buildingId, ownedQty);
  const key = `level${level}` as const;
  return cfg.maxSimultaneousActionsByLevel[key];
}

export function generateSalesContractsForBuilding(
  state: GameState,
  buildingId: string,
  rng: RngFn,
  idPrefix: string
): SalesContractState[] {
  const cfg = SALES_BUILDINGS_BY_ID.get(buildingId);
  if (!cfg) {
    throw new DomainError("NOT_FOUND", `Unknown sales building "${buildingId}"`);
  }

  const ownedQty = state.buildings[buildingId] ?? 0;
  if (ownedQty <= 0) return [];

  const level = getBuildingPowerUpLevel(buildingId, ownedQty);
  const levelKey = `level${level}` as const;
  const contractCount = Math.round(cfg.maxAvailableContractsPerLevel * cfg.levelMultiplier[levelKey]);

  const contracts: SalesContractState[] = [];
  for (let i = 0; i < contractCount; i++) {
    const fIdx = Math.min(
      cfg.formulaIds.length - 1,
      Math.floor(rng() * cfg.formulaIds.length)
    );
    const formulaId = cfg.formulaIds[fIdx];
    if (!formulaId) continue;
    const formula = SALES_FORMULAS_BY_ID.get(formulaId);
    if (!formula) continue;

    const unitMarketPriceCents = getProductMarketUnitPriceCents(state, formula.productId);
    const qtyMult = randomInRange(
      rng,
      cfg.quantityMultiplierRange.min,
      cfg.quantityMultiplierRange.max
    );
    const quantity = Math.max(1, Math.round(cfg.capacityPerBuilding * ownedQty * qtyMult));
    const marginDelta = randomInRange(rng, cfg.marginVariationPct.min, cfg.marginVariationPct.max);
    const marginBps = Math.round((100 + formula.baseMarginPct + marginDelta) * 100);
    const totalCents = multiplyBps(unitMarketPriceCents * BigInt(quantity), marginBps);
    const durationDays = Math.max(
      1,
      Math.round(randomInRange(rng, cfg.durationDaysRange.min, cfg.durationDaysRange.max))
    );

    contracts.push({
      id: `${idPrefix}_${i + 1}`,
      buildingId,
      formulaId: formula.id,
      productId: formula.productId,
      quantity,
      totalCents,
      durationDays,
      expiresAtDay: state.day + cfg.contractRefreshDays,
    });
  }

  return contracts;
}

/**
 * Accepts a commercial sales contract, strictly validating stock and slot limits
 * (fixes the legacy GameContext.jsx:1633 free-money exploit).
 */
export function acceptSalesContract(
  state: GameState,
  contractId: string,
  jobId: string
): GameState {
  const contract = state.salesContracts.find((c) => c.id === contractId);
  if (!contract) {
    throw new DomainError("NOT_FOUND", `Sales contract "${contractId}" not found`);
  }

  const ownedQty = state.buildings[contract.buildingId] ?? 0;
  if (ownedQty <= 0) {
    throw new DomainError("PREREQUISITE_REQUIRED", `Must own "${contract.buildingId}"`);
  }

  const maxJobs = getMaxSimultaneousSalesJobs(contract.buildingId, ownedQty);
  const activeJobs = state.salesJobs.filter((j) => j.buildingId === contract.buildingId).length;
  if (activeJobs >= maxJobs) {
    throw new DomainError(
      "LIMIT_EXCEEDED",
      `Max simultaneous sales jobs (${maxJobs}) reached for "${contract.buildingId}"`
    );
  }

  const available = state.inventory[contract.productId] ?? 0;
  if (available < contract.quantity) {
    throw new DomainError(
      "INSUFFICIENT_STOCK",
      `Insufficient stock for contract "${contractId}": need ${contract.quantity}, have ${available}`
    );
  }

  const nextInventory = { ...state.inventory };
  const remaining = available - contract.quantity;
  if (remaining > 0) nextInventory[contract.productId] = remaining;
  else delete nextInventory[contract.productId];

  const job: SalesJobState = {
    id: jobId,
    contractId: contract.id,
    buildingId: contract.buildingId,
    formulaId: contract.formulaId,
    productId: contract.productId,
    quantity: contract.quantity,
    totalCents: contract.totalCents,
    remainingDays: contract.durationDays,
  };

  return {
    ...state,
    inventory: nextInventory,
    salesContracts: state.salesContracts.filter((c) => c.id !== contractId),
    salesJobs: [...state.salesJobs, job],
  };
}

export function processSalesTick(state: GameState): {
  nextState: GameState;
  settledJobs: SalesJobState[];
} {
  const remainingJobs: SalesJobState[] = [];
  const settledJobs: SalesJobState[] = [];

  for (const job of state.salesJobs) {
    if (job.remainingDays > 1) {
      remainingJobs.push({ ...job, remainingDays: job.remainingDays - 1 });
    } else {
      settledJobs.push(job);
    }
  }

  let nextBalance = state.balanceCents;
  let nextLedger = state.ledger;
  for (const job of settledJobs) {
    nextBalance += job.totalCents;
    nextLedger = appendLedger(
      nextLedger,
      state.day,
      "sales_contract",
      job.totalCents,
      nextBalance,
      job.id
    );
  }

  return {
    nextState: {
      ...state,
      balanceCents: nextBalance,
      salesJobs: remainingJobs,
      ledger: nextLedger,
    },
    settledJobs,
  };
}
