import { describe, expect, it } from "vitest";
import {
  applyStage2Transition,
  BUILDINGS_CATALOG,
  buyBaseBuilding,
  calculateBuildingSynergyModifiers,
  calculateTotalPatrimonioCents,
  createInitialGameState,
  DomainError,
  payMonthlyExpenses,
  processDailyBuildingFinances,
  reaisToCents,
  sellBuilding,
  upgradeCompanyTier,
  createSeededRng,
} from "../index.js";

describe("buildings, synergies, divestment, and taxes", () => {
  it("enforces terrain requirement for base buildings and refunds once on stage 2", () => {
    let state = createInitialGameState({ initialBalanceCents: reaisToCents(500_000) });

    expect(() => buyBaseBuilding(state, "lojasP", 1)).toThrow(DomainError);

    state = buyBaseBuilding(state, "terrenos", 2);
    expect(state.baseBuildings.terrenos).toBe(2);
    state = buyBaseBuilding(state, "lojasP", 1);
    expect(state.baseBuildings.terrenos).toBe(1);
    expect(state.baseBuildings.lojasP).toBe(1);

    const beforeRefund = state.balanceCents;
    const s2 = applyStage2Transition({ ...state, day: 270 });
    expect(s2.refundCents).toBe(reaisToCents(40_000 + 50_000 + 40_000));
    expect(s2.nextState.balanceCents).toBe(beforeRefund + s2.refundCents);

    // Calling again is a safe no-op
    const s2Again = applyStage2Transition(s2.nextState);
    expect(s2Again.refundCents).toBe(0n);
  });

  it("enforces sequential company tier upgrades", () => {
    const state = createInitialGameState({ initialBalanceCents: reaisToCents(1_000_000) });
    expect(() => upgradeCompanyTier(state, "companhia_local")).toThrow(DomainError);

    const upgraded = upgradeCompanyTier(state, "sociedade_limitada");
    expect(upgraded.companyTierKey).toBe("sociedade_limitada");
    expect(upgraded.balanceCents).toBe(reaisToCents(800_000));
  });

  it("computes RecebeMelhoraEficiencia synergies accurately (PayTexes:233 regression)", () => {
    const withSynergy = BUILDINGS_CATALOG.find((b) => b.receivesEfficiency.length > 0);
    expect(withSynergy).toBeDefined();
    if (!withSynergy) return;
    const provider = withSynergy.receivesEfficiency[0]!;

    const withoutProvider = createInitialGameState({ initialDay: 270 });
    expect(calculateBuildingSynergyModifiers(withoutProvider, withSynergy.id)).toEqual({
      costReductionPct: 0,
      revenueBoostPct: 0,
    });

    const withProvider = {
      ...withoutProvider,
      buildings: {
        [withSynergy.id]: 1,
        [provider.targetBuildingId]: 1,
      },
    };
    const mod = calculateBuildingSynergyModifiers(withProvider, withSynergy.id);
    expect(mod.costReductionPct).toBe(provider.costReductionPct.level1);
    expect(mod.revenueBoostPct).toBe(provider.revenueBoostPct.level1);
  });

  it("sells buildings at 60% liquidity in declinio instead of legacy 10% bug", () => {
    const base = createInitialGameState({ initialDay: 270, initialBalanceCents: 0n });
    const target = BUILDINGS_CATALOG[0]!;
    const state = {
      ...base,
      buildings: { [target.id]: 1 },
      sectors: {
        ...base.sectors,
        [target.sector]: { ...base.sectors[target.sector], economyState: "declinio" as const },
      },
    };
    const pat = calculateTotalPatrimonioCents(state);
    expect(pat).toBeGreaterThan(0n);

    const sold = sellBuilding(state, target.id, 1);
    expect(sold.buildings[target.id]).toBeUndefined();
    expect(sold.balanceCents).toBe((pat * 60n) / 100n);
  });

  it("calculates and pays monthly expenses on day 30 deterministically", () => {
    let state = createInitialGameState({ initialBalanceCents: reaisToCents(200_000) });
    state = buyBaseBuilding(state, "terrenos", 1);
    state = { ...state, day: 30 };

    const fin = processDailyBuildingFinances(state, createSeededRng(7));
    expect(fin.nextState.monthlyExpensesPaid).toBe(false);
    expect(fin.nextState.monthlyExpensesDueCents).toBeGreaterThan(0n);

    const paid = payMonthlyExpenses(fin.nextState);
    expect(paid.monthlyExpensesPaid).toBe(true);
    expect(paid.monthlyExpensesDueCents).toBe(0n);
  });
});
