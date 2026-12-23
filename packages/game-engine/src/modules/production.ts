import { PRODUCTION_BUILDINGS_BY_ID, PRODUCTION_RECIPES_BY_ID } from "../catalogs/index.js";
import { DomainError, type GameState, type ProductionJobState } from "../state.js";
import { getBuildingPowerUpLevel } from "./buildings.js";
import { getMaxAddableQuantity } from "./storage.js";

export function getMaxSimultaneousProductionJobs(buildingId: string, ownedQty: number): number {
  const cfg = PRODUCTION_BUILDINGS_BY_ID.get(buildingId);
  if (!cfg || ownedQty <= 0) return 0;
  const level = getBuildingPowerUpLevel(buildingId, ownedQty);
  const key = `level${level}` as const;
  return cfg.maxSimultaneousActionsByLevel[key];
}

export interface StartProductionParams {
  recipeId: string;
  batches: number;
  jobId: string;
}

export function startProduction(state: GameState, params: StartProductionParams): GameState {
  const { recipeId, batches, jobId } = params;

  if (!Number.isInteger(batches) || batches <= 0) {
    throw new DomainError("INVALID_INPUT", "Production batches must be a positive integer");
  }

  const recipe = PRODUCTION_RECIPES_BY_ID.get(recipeId);
  if (!recipe) {
    throw new DomainError("NOT_FOUND", `Unknown production recipe "${recipeId}"`);
  }

  const ownedQty = state.buildings[recipe.buildingId] ?? 0;
  if (ownedQty <= 0) {
    throw new DomainError("PREREQUISITE_REQUIRED", `Must own "${recipe.buildingId}" to run "${recipeId}"`);
  }

  const maxJobs = getMaxSimultaneousProductionJobs(recipe.buildingId, ownedQty);
  const activeJobsForBuilding = state.productionJobs.filter(
    (j) => j.buildingId === recipe.buildingId
  ).length;
  if (activeJobsForBuilding >= maxJobs) {
    throw new DomainError(
      "LIMIT_EXCEEDED",
      `Max simultaneous production jobs (${maxJobs}) reached for "${recipe.buildingId}"`
    );
  }

  const maxBatches = recipe.capacityPerBuilding * ownedQty;
  if (batches > maxBatches) {
    throw new DomainError(
      "LIMIT_EXCEEDED",
      `Requested ${batches} batches exceeds capacity (${maxBatches}) for "${recipeId}"`
    );
  }

  const nextInventory = { ...state.inventory };
  for (const [productId, unitQty] of Object.entries(recipe.inputs)) {
    const required = unitQty * batches;
    const available = nextInventory[productId] ?? 0;
    if (available < required) {
      throw new DomainError(
        "INSUFFICIENT_STOCK",
        `Insufficient input "${productId}": need ${required}, have ${available}`
      );
    }
    const left = available - required;
    if (left > 0) nextInventory[productId] = left;
    else delete nextInventory[productId];
  }

  const outputs: Record<string, number> = {};
  for (const [productId, unitQty] of Object.entries(recipe.outputs)) {
    outputs[productId] = unitQty * batches;
  }

  const job: ProductionJobState = {
    id: jobId,
    buildingId: recipe.buildingId,
    recipeId: recipe.id,
    batches,
    remainingDays: recipe.durationDays,
    outputs,
  };

  return {
    ...state,
    inventory: nextInventory,
    productionJobs: [...state.productionJobs, job],
  };
}

export interface ProductionOverflow {
  productId: string;
  overflowQty: number;
}

/**
 * Advances production queue by 1 day and respects warehouse storage capacity
 * (reporting overflow instead of silently exceeding storage).
 */
export function processProductionTick(state: GameState): {
  nextState: GameState;
  completedJobs: ProductionJobState[];
  overflows: ProductionOverflow[];
} {
  const remainingJobs: ProductionJobState[] = [];
  const completedJobs: ProductionJobState[] = [];

  for (const job of state.productionJobs) {
    if (job.remainingDays > 1) {
      remainingJobs.push({ ...job, remainingDays: job.remainingDays - 1 });
    } else {
      completedJobs.push(job);
    }
  }

  const nextInventory = { ...state.inventory };
  const overflows: ProductionOverflow[] = [];

  for (const job of completedJobs) {
    for (const [productId, qty] of Object.entries(job.outputs)) {
      const addable = getMaxAddableQuantity(
        {
          buildings: state.buildings,
          inventory: nextInventory,
          marketOrders: state.marketOrders,
        },
        productId,
        false
      );
      const stored = Math.min(qty, addable);
      if (stored > 0) {
        nextInventory[productId] = (nextInventory[productId] ?? 0) + stored;
      }
      const excess = qty - stored;
      if (excess > 0) {
        overflows.push({ productId, overflowQty: excess });
      }
    }
  }

  return {
    nextState: {
      ...state,
      inventory: nextInventory,
      productionJobs: remainingJobs,
    },
    completedJobs,
    overflows,
  };
}
