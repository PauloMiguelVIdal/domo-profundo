import { reviewBankCreditLimits } from "../banking.js";
import { advanceMacroEconomy } from "../economy.js";
import { settleMarketOrdersForDay } from "../modules/market.js";
import { processProductionTick, type ProductionOverflow } from "../modules/production.js";
import { processSalesTick } from "../modules/sales.js";
import { applyStage2Transition, processDailyBuildingFinances } from "../modules/taxes.js";
import type { RngFn } from "../rng.js";
import type { GameState } from "../state.js";

export type AdvanceDayBlockedReason =
  | "BANKRUPT"
  | "UNPAID_MONTHLY_EXPENSES"
  | "OVERDUE_LOAN_INSTALLMENT"
  | "UNPAID_ANNUAL_TAX";

export interface AdvanceDayEvents {
  stage2RefundCents: bigint;
  macroEconomyChanged: boolean;
  deliveredMarketBuys: number;
  settledMarketSells: number;
  completedProductionJobs: number;
  productionOverflows: ProductionOverflow[];
  settledSalesJobs: number;
  dailyRevenueCents: bigint;
  creditLimitsReviewed: number;
}

export interface AdvanceDayResult {
  nextState: GameState;
  blockedReason: AdvanceDayBlockedReason | null;
  events: AdvanceDayEvents;
}

const EMPTY_EVENTS: AdvanceDayEvents = {
  stage2RefundCents: 0n,
  macroEconomyChanged: false,
  deliveredMarketBuys: 0,
  settledMarketSells: 0,
  completedProductionJobs: 0,
  productionOverflows: [],
  settledSalesJobs: 0,
  dailyRevenueCents: 0n,
  creditLimitsReviewed: 0,
};

/**
 * Unified, single-pass, deterministic day progression engine.
 * Eliminates React state-batching races and stale closure bugs.
 */
export function advanceDay(state: GameState, rng: RngFn): AdvanceDayResult {
  if (state.balanceCents < 0n) {
    return {
      nextState: { ...state, isBankrupt: true },
      blockedReason: "BANKRUPT",
      events: EMPTY_EVENTS,
    };
  }

  if (state.day % 30 === 0 && !state.monthlyExpensesPaid && state.monthlyExpensesDueCents > 0n) {
    return {
      nextState: state,
      blockedReason: "UNPAID_MONTHLY_EXPENSES",
      events: EMPTY_EVENTS,
    };
  }

  if (state.loans.some((loan) => !loan.isPaid && state.day >= loan.nextDueDay)) {
    return {
      nextState: state,
      blockedReason: "OVERDUE_LOAN_INSTALLMENT",
      events: EMPTY_EVENTS,
    };
  }

  if (state.day >= 270 && state.day % 360 === 0 && !state.annualTaxPaid && state.annualTaxDueCents > 0n) {
    return {
      nextState: state,
      blockedReason: "UNPAID_ANNUAL_TAX",
      events: EMPTY_EVENTS,
    };
  }

  let current: GameState = { ...state, day: state.day + 1 };

  let stage2RefundCents = 0n;
  if (current.day === 270 && !current.stage2Converted) {
    const s2 = applyStage2Transition(current);
    current = s2.nextState;
    stage2RefundCents = s2.refundCents;
  }

  const macro = advanceMacroEconomy(current, rng);
  current = macro.nextState;

  const market = settleMarketOrdersForDay(current);
  current = market.nextState;

  const prod = processProductionTick(current);
  current = prod.nextState;

  const sales = processSalesTick(current);
  current = sales.nextState;

  const finances = processDailyBuildingFinances(current, rng);
  current = finances.nextState;

  const bankReview = reviewBankCreditLimits(current);
  current = bankReview.nextState;

  return {
    nextState: current,
    blockedReason: null,
    events: {
      stage2RefundCents,
      macroEconomyChanged: macro.changed,
      deliveredMarketBuys: market.deliveredBuys.length,
      settledMarketSells: market.settledSells.length,
      completedProductionJobs: prod.completedJobs.length,
      productionOverflows: prod.overflows,
      settledSalesJobs: sales.settledJobs.length,
      dailyRevenueCents: finances.dailyRevenueCents,
      creditLimitsReviewed: bankReview.updatedCount,
    },
  };
}
