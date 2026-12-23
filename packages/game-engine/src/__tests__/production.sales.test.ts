import { describe, expect, it } from "vitest";
import {
  acceptSalesContract,
  createInitialGameState,
  DomainError,
  generateSalesContractsForBuilding,
  processProductionTick,
  processSalesTick,
  PRODUCTION_RECIPES_CATALOG,
  SALES_BUILDINGS_CATALOG,
  startProduction,
  createSeededRng,
} from "../index.js";

describe("production and sales modules", () => {
  it("runs a production job from input deduction to storage-capped completion", () => {
    const recipe = PRODUCTION_RECIPES_CATALOG.find(
      (r) => Object.keys(r.inputs).length > 0 && Object.keys(r.outputs).length > 0
    )!;
    const base = createInitialGameState({ initialDay: 270 });
    const inputs: Record<string, number> = {};
    for (const [pid, qty] of Object.entries(recipe.inputs)) {
      inputs[pid] = qty;
    }

    let state = {
      ...base,
      buildings: { [recipe.buildingId]: 1, armazem: 10 },
      inventory: inputs,
    };

    state = startProduction(state, { recipeId: recipe.id, batches: 1, jobId: "job-1" });
    expect(state.productionJobs).toHaveLength(1);
    for (const pid of Object.keys(recipe.inputs)) {
      expect(state.inventory[pid] ?? 0).toBe(0);
    }

    for (let d = 0; d < recipe.durationDays - 1; d++) {
      state = processProductionTick(state).nextState;
    }
    const done = processProductionTick(state);
    expect(done.completedJobs).toHaveLength(1);
    expect(done.nextState.productionJobs).toHaveLength(0);
    for (const pid of Object.keys(recipe.outputs)) {
      expect(done.nextState.inventory[pid] ?? 0).toBeGreaterThan(0);
    }
  });

  it("reports overflow instead of silently exceeding warehouse capacity", () => {
    const recipe = PRODUCTION_RECIPES_CATALOG.find((r) => Object.keys(r.outputs).length > 0)!;
    const base = createInitialGameState({ initialDay: 270 });
    const state = {
      ...base,
      buildings: { [recipe.buildingId]: 1 }, // no warehouse capacity at all
      productionJobs: [
        {
          id: "job-ovf",
          buildingId: recipe.buildingId,
          recipeId: recipe.id,
          batches: 1,
          remainingDays: 1,
          outputs: { semente_milho: 999999 },
        },
      ],
    };

    const done = processProductionTick(state);
    expect(done.overflows.length).toBeGreaterThan(0);
    expect(done.overflows[0]?.overflowQty).toBeGreaterThan(0);
  });

  it("generates sales contracts and rejects accepting without stock (free-money exploit regression)", () => {
    const salesCfg = SALES_BUILDINGS_CATALOG[0]!;
    let state = createInitialGameState({ initialDay: 270 });
    state = { ...state, buildings: { [salesCfg.buildingId]: 1 } };

    const contracts = generateSalesContractsForBuilding(
      state,
      salesCfg.buildingId,
      createSeededRng(123),
      "c"
    );
    expect(contracts.length).toBeGreaterThan(0);
    state = { ...state, salesContracts: contracts };
    const first = contracts[0]!;

    // No stock -> must reject!
    expect(() => acceptSalesContract(state, first.id, "sj-1")).toThrow(DomainError);

    // Give exact stock -> succeeds and settles after durationDays
    state = { ...state, inventory: { [first.productId]: first.quantity } };
    state = acceptSalesContract(state, first.id, "sj-1");
    expect(state.inventory[first.productId] ?? 0).toBe(0);
    expect(state.salesJobs).toHaveLength(1);

    for (let d = 0; d < first.durationDays - 1; d++) {
      state = processSalesTick(state).nextState;
    }
    const settled = processSalesTick(state);
    expect(settled.settledJobs).toHaveLength(1);
    expect(settled.nextState.balanceCents).toBe(state.balanceCents + first.totalCents);
  });
});
