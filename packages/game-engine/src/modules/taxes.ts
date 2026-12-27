import { SECTOR_CODES, type BaseBuildingId, type SectorCode } from "@domo/contracts";
import { BASE_BUILDINGS_BY_ID, BUILDINGS_BY_ID } from "../catalogs/index.js";
import { getBuildingRevenueMultiplierBps } from "../economy.js";
import { multiplyBps } from "../money.js";
import type { RngFn } from "../rng.js";
import { appendLedger, DomainError, type GameState, type SectorRuntimeState } from "../state.js";
import {
  calculateBuildingSynergyModifiers,
  calculateSectorPatrimonioCents,
} from "./buildings.js";

/**
 * Stage 2 transition (Day 270): refunds 100% of base building costs once.
 */
export function applyStage2Transition(state: GameState): {
  nextState: GameState;
  refundCents: bigint;
} {
  if (state.stage2Converted) {
    return { nextState: state, refundCents: 0n };
  }

  const terrainDef = BASE_BUILDINGS_BY_ID.get("terrenos");
  const terrainCost = terrainDef ? BigInt(terrainDef.constructionCostCents) : 0n;

  let refundCents = 0n;
  for (const baseId of ["terrenos", "lojasP", "lojasM", "lojasG"] as const) {
    const qty = state.baseBuildings[baseId];
    if (qty <= 0) continue;
    const def = BASE_BUILDINGS_BY_ID.get(baseId);
    if (!def) continue;
    const unitValue = BigInt(def.constructionCostCents) + BigInt(def.requiredTerrains) * terrainCost;
    refundCents += unitValue * BigInt(qty);
  }

  const nextBalance = state.balanceCents + refundCents;
  const nextLedger =
    refundCents > 0n
      ? appendLedger(state.ledger, state.day, "stage2_refund", refundCents, nextBalance)
      : state.ledger;

  return {
    nextState: {
      ...state,
      balanceCents: nextBalance,
      stage2Converted: true,
      ledger: nextLedger,
    },
    refundCents,
  };
}

export function processDailyBuildingFinances(
  state: GameState,
  rng: RngFn
): {
  nextState: GameState;
  dailyRevenueCents: bigint;
} {
  let dailyRevenueCents = 0n;
  let monthlyFixedTaxCents = 0n;
  let monthlyRevenueTaxCents = 0n;

  const nextSectors = {} as Record<SectorCode, SectorRuntimeState>;
  for (const sector of SECTOR_CODES) {
    nextSectors[sector] = {
      ...state.sectors[sector],
      dailyRevenueHistoryCents: [...state.sectors[sector].dailyRevenueHistoryCents],
    };
  }

  if (state.day < 270) {
    for (const baseId of ["terrenos", "lojasP", "lojasM", "lojasG"] as BaseBuildingId[]) {
      const qty = state.baseBuildings[baseId];
      if (qty <= 0) continue;
      const def = BASE_BUILDINGS_BY_ID.get(baseId);
      if (!def) continue;

      // ±30% randomized daily revenue via injectable PRNG
      const varianceBps = Math.round((0.7 + rng() * 0.6) * 10_000);
      const unitRev = multiplyBps(BigInt(def.dailyUnitRevenueCents), varianceBps);
      const totalRev = unitRev * BigInt(qty);
      dailyRevenueCents += totalRev;
      monthlyFixedTaxCents += BigInt(def.monthlyFixedTaxCents) * BigInt(qty);
      monthlyRevenueTaxCents += multiplyBps(totalRev, def.revenueTaxBps);
    }
  } else {
    const isFirstDayOfMonth = state.day % 30 === 1;
    const sectorDailyRev = {} as Record<SectorCode, bigint>;
    const sectorPositiveDailyRev = {} as Record<SectorCode, bigint>;
    const sectorPositiveDailyRevenueTax = {} as Record<SectorCode, bigint>;
    for (const sector of SECTOR_CODES) {
      sectorDailyRev[sector] = 0n;
      sectorPositiveDailyRev[sector] = 0n;
      sectorPositiveDailyRevenueTax[sector] = 0n;
    }

    for (const [buildingId, qty] of Object.entries(state.buildings)) {
      if (qty <= 0) continue;
      const def = BUILDINGS_BY_ID.get(buildingId);
      if (!def) continue;

      const synergy = calculateBuildingSynergyModifiers(state, buildingId);
      const ecoBps = getBuildingRevenueMultiplierBps(state.sectors[def.sector].economyState);
      const boostBps = Math.round((100 + synergy.revenueBoostPct) * 100);
      const redBps = Math.round((100 - synergy.costReductionPct) * 100);

      const unitRev = multiplyBps(
        multiplyBps(BigInt(def.dailyUnitRevenueCents), boostBps),
        ecoBps
      );
      const totalRev = unitRev * BigInt(qty);
      dailyRevenueCents += totalRev;
      sectorDailyRev[def.sector] += totalRev;

      const fixedUnit = multiplyBps(BigInt(def.monthlyFixedTaxCents), redBps);
      monthlyFixedTaxCents += fixedUnit * BigInt(qty);

      const taxRateBps = Math.round((def.revenueTaxBps * redBps) / 10_000);
      if (totalRev > 0n) {
        sectorPositiveDailyRev[def.sector] += totalRev;
        sectorPositiveDailyRevenueTax[def.sector] += multiplyBps(totalRev, taxRateBps);
      }
    }

    for (const sector of SECTOR_CODES) {
      const s = nextSectors[sector];
      const nextHistory = isFirstDayOfMonth
        ? [sectorDailyRev[sector]]
        : [...s.dailyRevenueHistoryCents, sectorDailyRev[sector]].slice(-360);
      s.dailyRevenueHistoryCents = nextHistory;
      s.monthlyRevenueCents = nextHistory.slice(-30).reduce((a, b) => a + b, 0n);

      // Compute sector monthly revenue tax once per sector (avoids N× multiplication across buildings)
      if (s.monthlyRevenueCents > 0n && sectorPositiveDailyRev[sector] > 0n) {
        monthlyRevenueTaxCents +=
          (s.monthlyRevenueCents * sectorPositiveDailyRevenueTax[sector] +
            sectorPositiveDailyRev[sector] / 2n) /
          sectorPositiveDailyRev[sector];
      }

      // Monthly wealth tax accrual on day % 30 === 0 (single authoritative pass)
      if (state.day % 30 === 0) {
        const sectorPat = calculateSectorPatrimonioCents(state, sector);
        const monthlyWealthTax =
          (multiplyBps(sectorPat, s.annualTaxRateBps) + 6n) / 12n;
        s.accruedAnnualTaxCents += monthlyWealthTax;
      }
    }
  }

  let nextBalance = state.balanceCents + dailyRevenueCents;
  let nextLedger = state.ledger;
  if (dailyRevenueCents !== 0n) {
    nextLedger = appendLedger(
      nextLedger,
      state.day,
      "daily_building_revenue",
      dailyRevenueCents,
      nextBalance
    );
  }

  let monthlyExpensesDueCents = state.monthlyExpensesDueCents;
  let monthlyExpensesPaid = state.monthlyExpensesPaid;
  if (state.day % 30 === 0) {
    monthlyExpensesDueCents = monthlyFixedTaxCents + monthlyRevenueTaxCents;
    monthlyExpensesPaid = monthlyExpensesDueCents <= 0n;
  }

  let annualTaxDueCents = state.annualTaxDueCents;
  let annualTaxPaid = state.annualTaxPaid;
  if (state.day >= 270 && state.day % 360 === 0) {
    annualTaxDueCents = SECTOR_CODES.reduce(
      (acc, sector) => acc + nextSectors[sector].accruedAnnualTaxCents,
      0n
    );
    annualTaxPaid = annualTaxDueCents <= 0n;
  }

  return {
    nextState: {
      ...state,
      balanceCents: nextBalance,
      sectors: nextSectors,
      monthlyExpensesDueCents,
      monthlyExpensesPaid,
      annualTaxDueCents,
      annualTaxPaid,
      ledger: nextLedger,
    },
    dailyRevenueCents,
  };
}

export function payMonthlyExpenses(state: GameState): GameState {
  if (state.monthlyExpensesPaid || state.monthlyExpensesDueCents <= 0n) {
    throw new DomainError("ALREADY_PAID", "No unpaid monthly expenses due");
  }
  if (state.balanceCents < state.monthlyExpensesDueCents) {
    throw new DomainError("INSUFFICIENT_BALANCE", "Insufficient balance to pay monthly expenses");
  }

  const nextBalance = state.balanceCents - state.monthlyExpensesDueCents;
  return {
    ...state,
    balanceCents: nextBalance,
    monthlyExpensesDueCents: 0n,
    monthlyExpensesPaid: true,
    ledger: appendLedger(
      state.ledger,
      state.day,
      "monthly_expenses_tax",
      -state.monthlyExpensesDueCents,
      nextBalance
    ),
  };
}

export function payAnnualTax(state: GameState): GameState {
  if (state.annualTaxPaid || state.annualTaxDueCents <= 0n) {
    throw new DomainError("ALREADY_PAID", "No unpaid annual wealth tax due");
  }
  if (state.balanceCents < state.annualTaxDueCents) {
    throw new DomainError("INSUFFICIENT_BALANCE", "Insufficient balance to pay annual wealth tax");
  }

  const nextBalance = state.balanceCents - state.annualTaxDueCents;
  const nextSectors = {} as Record<SectorCode, SectorRuntimeState>;
  for (const sector of SECTOR_CODES) {
    nextSectors[sector] = {
      ...state.sectors[sector],
      accruedAnnualTaxCents: 0n,
    };
  }

  return {
    ...state,
    balanceCents: nextBalance,
    sectors: nextSectors,
    annualTaxDueCents: 0n,
    annualTaxPaid: true,
    ledger: appendLedger(
      state.ledger,
      state.day,
      "annual_wealth_tax",
      -state.annualTaxDueCents,
      nextBalance
    ),
  };
}
