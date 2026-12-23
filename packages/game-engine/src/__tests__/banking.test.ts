import { describe, expect, it } from "vitest";
import {
  addFundsToPosInvestment,
  BANKS_CATALOG,
  BUILDINGS_CATALOG,
  calculateCreditLimitCents,
  calculateLoanSchedule,
  calculateTotalPatrimonioCents,
  createInitialGameState,
  createInvestment,
  DomainError,
  openBankContract,
  payLoanEarly,
  reaisToCents,
  redeemInvestment,
  reviewBankCreditLimits,
  takeLoan,
} from "../index.js";

describe("banking, loans, and investments module", () => {
  const bank = BANKS_CATALOG[0]!;
  const card = bank.cards[0]!;

  it("opens contract with 0 limit pre-day-270 (final-building-only patrimonio ADR-002)", () => {
    const state = createInitialGameState({
      initialDay: 1,
      initialBalanceCents: reaisToCents(100_000),
    });

    const opened = openBankContract(state, {
      bankId: bank.id,
      cardId: card.id,
      durationDays: 90,
      contractId: "bc-1",
    });

    expect(opened.bankContracts[0]?.creditLimitCents).toBe(0n);
    expect(opened.bankContracts[0]?.availableLimitCents).toBe(0n);
  });

  it("preserves 120-day limit increase after early loan payoff (H4 regression)", () => {
    const building = BUILDINGS_CATALOG[0]!;
    let state = createInitialGameState({
      initialDay: 270,
      initialBalanceCents: reaisToCents(10_000_000),
    });
    state = { ...state, buildings: { [building.id]: 1 } };

    state = openBankContract(state, {
      bankId: bank.id,
      cardId: card.id,
      durationDays: 360,
      contractId: "bc-1",
    });

    const initialLimit = state.bankContracts[0]!.creditLimitCents;
    expect(initialLimit).toBeGreaterThan(0n);

    state = takeLoan(state, {
      contractId: "bc-1",
      principalCents: initialLimit,
      installments: 3,
      loanId: "loan-1",
    });
    expect(state.bankContracts[0]!.availableLimitCents).toBe(0n);

    // Double patrimonio and advance 120 days -> review increases limit
    state = {
      ...state,
      day: 390,
      buildings: { [building.id]: 2 },
    };
    const reviewed = reviewBankCreditLimits(state);
    expect(reviewed.updatedCount).toBe(1);
    const expectedNewLimit = calculateCreditLimitCents(
      calculateTotalPatrimonioCents(state),
      card.creditTier
    );
    expect(reviewed.nextState.bankContracts[0]!.creditLimitCents).toBe(expectedNewLimit);

    // Pay off loan early -> availableLimitCents must become expectedNewLimit (not old initialLimit!)
    const paidOff = payLoanEarly(reviewed.nextState, "loan-1");
    expect(paidOff.bankContracts[0]!.availableLimitCents).toBe(expectedNewLimit);
  });

  it("rejects early loan payoff with insufficient balance", () => {
    const building = BUILDINGS_CATALOG[0]!;
    let state = createInitialGameState({
      initialDay: 270,
      initialBalanceCents: 0n,
    });
    state = { ...state, buildings: { [building.id]: 1 } };
    state = openBankContract(state, {
      bankId: bank.id,
      cardId: card.id,
      durationDays: 180,
      contractId: "bc-1",
    });
    const limit = state.bankContracts[0]!.creditLimitCents;
    state = takeLoan(state, {
      contractId: "bc-1",
      principalCents: limit,
      installments: 3,
      loanId: "loan-1",
    });
    // Zero out balance so interest makes payoff unaffordable
    state = { ...state, balanceCents: 0n };
    expect(() => payLoanEarly(state, "loan-1")).toThrow(DomainError);
  });

  it("computes loan schedule using interestTier (not creditTier)", () => {
    const low = calculateLoanSchedule(reaisToCents(100_000), "baixo", 12);
    const high = calculateLoanSchedule(reaisToCents(100_000), "alto", 12);
    expect(high.totalWithInterestCents).toBeGreaterThan(low.totalWithInterestCents);
  });

  it("prevents retroactive interest exploit when adding funds to pos-fixed investment", () => {
    let state = createInitialGameState({
      initialDay: 1,
      initialBalanceCents: reaisToCents(10_000_000),
    });
    state = openBankContract(state, {
      bankId: bank.id,
      cardId: card.id,
      durationDays: 360,
      contractId: "bc-1",
    });
    state = createInvestment(state, {
      contractId: "bc-1",
      type: "pos",
      amountCents: reaisToCents(100),
      investmentId: "inv-1",
    });

    // Advance 90 days (3 months) and add a large deposit
    state = { ...state, day: 91 };
    const beforeDeposit = state.balanceCents;
    const deposit = reaisToCents(1_000_000);
    state = addFundsToPosInvestment(state, "inv-1", deposit, "inv-2");

    // New tranche starts on day 91 -> redeeming immediately yields ZERO retroactive interest!
    const afterRedeemNew = redeemInvestment(state, "inv-2");
    expect(afterRedeemNew.balanceCents).toBe(beforeDeposit);
  });
});
