import { describe, expect, it } from "vitest";
import {
  applyStage2Transition,
  BUILDINGS_CATALOG,
  buyBaseBuilding,
  calculateBuildingSynergyModifiers,
  calculateTotalPatrimonioCents,
  createInitialGameState,
  DomainError,
  multiplyBps,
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

  it("does not multiply post-270 monthly revenue tax across multiple buildings in the same sector", () => {
    const profitableInAgri = BUILDINGS_CATALOG.filter(
      (b) => b.sector === "agricultura" && BigInt(b.dailyUnitRevenueCents) > 0n && b.revenueTaxBps > 0
    );
    expect(profitableInAgri.length).toBeGreaterThanOrEqual(2);
    const b1 = profitableInAgri[0]!;
    const b2 = profitableInAgri[1]!;

    let state = {
      ...createInitialGameState({ initialDay: 271, initialBalanceCents: 0n }),
      buildings: { [b1.id]: 1, [b2.id]: 1 },
    };

    const rng = createSeededRng(1);
    for (let day = 271; day <= 300; day++) {
      state = processDailyBuildingFinances({ ...state, day }, rng).nextState;
    }

    const computeBuilding = (b: typeof b1) => {
      const syn = calculateBuildingSynergyModifiers(state, b.id);
      const boostBps = Math.round((100 + syn.revenueBoostPct) * 100);
      const redBps = Math.round((100 - syn.costReductionPct) * 100);
      const dailyRev = multiplyBps(BigInt(b.dailyUnitRevenueCents), boostBps);
      const fixedTax = multiplyBps(BigInt(b.monthlyFixedTaxCents), redBps);
      const taxRateBps = Math.round((b.revenueTaxBps * redBps) / 10_000);
      const dailyRevTax = multiplyBps(dailyRev, taxRateBps);
      return { dailyRev, fixedTax, taxRateBps, dailyRevTax };
    };

    const c1 = computeBuilding(b1);
    const c2 = computeBuilding(b2);
    const expectedMonthly = c1.fixedTax + c2.fixedTax + 30n * (c1.dailyRevTax + c2.dailyRevTax);
    const sector30dRev = 30n * (c1.dailyRev + c2.dailyRev);
    const oldBuggyOvercharge =
      c1.fixedTax +
      c2.fixedTax +
      multiplyBps(sector30dRev, c1.taxRateBps) +
      multiplyBps(sector30dRev, c2.taxRateBps);

    const diff =
      state.monthlyExpensesDueCents > expectedMonthly
        ? state.monthlyExpensesDueCents - expectedMonthly
        : expectedMonthly - state.monthlyExpensesDueCents;
    expect(diff).toBeLessThanOrEqual(1n);
    expect(state.monthlyExpensesDueCents).toBeLessThan(oldBuggyOvercharge);
  });

  it("handles negative-revenue R&D buildings alongside profitable ones in the same sector", () => {
    const rdBuilding = BUILDINGS_CATALOG.find((b) => BigInt(b.dailyUnitRevenueCents) < 0n);
    expect(rdBuilding).toBeDefined();
    if (!rdBuilding) return;

    const profitableSameSector = BUILDINGS_CATALOG.find(
      (b) =>
        b.sector === rdBuilding.sector &&
        BigInt(b.dailyUnitRevenueCents) > 0n &&
        b.revenueTaxBps > 0
    );
    expect(profitableSameSector).toBeDefined();
    if (!profitableSameSector) return;

    let state = {
      ...createInitialGameState({ initialDay: 271, initialBalanceCents: 0n }),
      buildings: { [rdBuilding.id]: 1, [profitableSameSector.id]: 1 },
    };

    const rng = createSeededRng(2);
    for (let day = 271; day <= 300; day++) {
      state = processDailyBuildingFinances({ ...state, day }, rng).nextState;
    }

    const synRd = calculateBuildingSynergyModifiers(state, rdBuilding.id);
    const synProf = calculateBuildingSynergyModifiers(state, profitableSameSector.id);
    const redRd = Math.round((100 - synRd.costReductionPct) * 100);
    const redProf = Math.round((100 - synProf.costReductionPct) * 100);
    const boostProf = Math.round((100 + synProf.revenueBoostPct) * 100);
    const fixedRd = multiplyBps(BigInt(rdBuilding.monthlyFixedTaxCents), redRd);
    const fixedProf = multiplyBps(BigInt(profitableSameSector.monthlyFixedTaxCents), redProf);
    const dailyProfRev = multiplyBps(BigInt(profitableSameSector.dailyUnitRevenueCents), boostProf);
    const rateProf = Math.round((profitableSameSector.revenueTaxBps * redProf) / 10_000);
    const expectedRevTax = multiplyBps(
      state.sectors[rdBuilding.sector].monthlyRevenueCents > 0n
        ? state.sectors[rdBuilding.sector].monthlyRevenueCents
        : 0n,
      rateProf
    );

    expect(dailyProfRev).toBeGreaterThan(0n);
    const expectedTotal = fixedRd + fixedProf + expectedRevTax;
    const diff =
      state.monthlyExpensesDueCents > expectedTotal
        ? state.monthlyExpensesDueCents - expectedTotal
        : expectedTotal - state.monthlyExpensesDueCents;
    expect(diff).toBeLessThanOrEqual(1n);
  });
});
