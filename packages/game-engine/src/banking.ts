import type { CreditTier, InvestmentTier } from "@domo/contracts";
import { BANKS_BY_ID, COMPANY_TIERS_BY_KEY } from "./catalogs/index.js";
import { multiplyBps } from "./money.js";
import {
  appendLedger,
  DomainError,
  type BankContractState,
  type GameState,
  type InvestmentState,
  type LoanState,
} from "./state.js";
import { calculateTotalPatrimonioCents } from "./modules/buildings.js";

/**
 * Official credit limit basis points (ADR-002):
 * baixo = 0.1x (1000 bps), medio = 0.2x (2000 bps), alto = 0.3x (3000 bps)
 */
export const CREDIT_LIMIT_BPS: Readonly<Record<CreditTier, number>> = Object.freeze({
  baixo: 1_000,
  medio: 2_000,
  alto: 3_000,
});

const LOAN_BASE_MONTHLY_RATE_PCT: Readonly<Record<CreditTier, number>> = Object.freeze({
  baixo: 2,
  medio: 3,
  alto: 4,
});

const LOAN_INSTALLMENT_MULTIPLIER: Readonly<Record<CreditTier, Readonly<Record<3 | 6 | 12, number>>>> =
  Object.freeze({
    baixo: { 3: 1.5, 6: 1.2, 12: 1.0 },
    medio: { 3: 1.7, 6: 1.5, 12: 1.2 },
    alto: { 3: 2.0, 6: 1.7, 12: 1.5 },
  });

const POS_INVESTMENT_RATE_BPS: Readonly<Record<InvestmentTier, number>> = Object.freeze({
  baixa: 100, // 1% a.m.
  media: 300, // 3% a.m.
  alta: 500, // 5% a.m.
});

const PRE_INVESTMENT_RATE_BPS: Readonly<Record<InvestmentTier, Readonly<Record<90 | 180 | 360, number>>>> =
  Object.freeze({
    baixa: { 90: 50, 180: 70, 360: 100 }, // 0.5%, 0.7%, 1.0% a.m.
    media: { 90: 70, 180: 100, 360: 150 }, // 0.7%, 1.0%, 1.5% a.m.
    alta: { 90: 150, 180: 200, 360: 250 }, // 1.5%, 2.0%, 2.5% a.m.
  });

export function getCreditLimitMultiplier(tier: CreditTier): number {
  return CREDIT_LIMIT_BPS[tier] / 10_000;
}

export function calculateCreditLimitCents(patrimonioCents: bigint, tier: CreditTier): bigint {
  if (patrimonioCents <= 0n) return 0n;
  return multiplyBps(patrimonioCents, CREDIT_LIMIT_BPS[tier]);
}

export function openBankContract(
  state: GameState,
  params: {
    bankId: string;
    cardId: string;
    durationDays: 90 | 180 | 360;
    contractId: string;
  }
): GameState {
  const { bankId, cardId, durationDays, contractId } = params;
  const bank = BANKS_BY_ID.get(bankId);
  if (!bank) {
    throw new DomainError("NOT_FOUND", `Unknown bank "${bankId}"`);
  }
  const card = bank.cards.find((c) => c.id === cardId);
  if (!card) {
    throw new DomainError("NOT_FOUND", `Card "${cardId}" does not belong to bank "${bankId}"`);
  }

  if (state.bankContracts.some((c) => c.bankId === bankId)) {
    throw new DomainError("ALREADY_EXISTS", `Active contract already exists for bank "${bankId}"`);
  }

  const tier = COMPANY_TIERS_BY_KEY.get(state.companyTierKey);
  const maxSlots = tier?.bankContractSlots ?? 1;
  if (state.bankContracts.length >= maxSlots) {
    throw new DomainError(
      "TIER_LIMIT_EXCEEDED",
      `Max bank contract slots (${maxSlots}) reached for tier "${state.companyTierKey}"`
    );
  }

  const patrimonioCents = calculateTotalPatrimonioCents(state);
  const limitCents = calculateCreditLimitCents(patrimonioCents, card.creditTier);

  const contract: BankContractState = {
    id: contractId,
    bankId,
    cardId,
    creditTier: card.creditTier,
    interestTier: card.interestTier,
    investmentTier: card.investmentTier,
    creditLimitCents: limitCents,
    availableLimitCents: limitCents,
    startDay: state.day,
    endDay: state.day + durationDays,
    lastLimitReviewDay: state.day,
  };

  return {
    ...state,
    bankContracts: [...state.bankContracts, contract],
  };
}

export function closeBankContract(state: GameState, contractId: string): GameState {
  const contract = state.bankContracts.find((c) => c.id === contractId);
  if (!contract) {
    throw new DomainError("NOT_FOUND", `Bank contract "${contractId}" not found`);
  }
  if (state.day <= contract.endDay) {
    throw new DomainError(
      "CONTRACT_NOT_EXPIRED",
      `Cannot close contract "${contractId}" before day ${contract.endDay + 1}`
    );
  }
  if (state.loans.some((l) => l.contractId === contractId && !l.isPaid)) {
    throw new DomainError("LOAN_ACTIVE", `Cannot close contract "${contractId}" with unpaid loan`);
  }
  if (state.investments.some((i) => i.contractId === contractId && !i.isRedeemed)) {
    throw new DomainError(
      "CONTRACT_ACTIVE",
      `Cannot close contract "${contractId}" with unredeemed investments`
    );
  }

  return {
    ...state,
    bankContracts: state.bankContracts.filter((c) => c.id !== contractId),
  };
}

/**
 * Reviews all bank contracts every 120 days using official 0.1x–0.3x patrimonio rule.
 * Preserves updated limits even when a loan is active (fixes legacy H4 bug).
 */
export function reviewBankCreditLimits(state: GameState): {
  nextState: GameState;
  updatedCount: number;
} {
  let updatedCount = 0;
  const patrimonioCents = calculateTotalPatrimonioCents(state);

  const nextContracts = state.bankContracts.map((contract) => {
    if (state.day - contract.lastLimitReviewDay < 120) return contract;
    updatedCount += 1;
    const newLimit = calculateCreditLimitCents(patrimonioCents, contract.creditTier);
    const activeLoanPrincipal = state.loans
      .filter((l) => l.contractId === contract.id && !l.isPaid)
      .reduce((acc, l) => acc + l.principalCents, 0n);
    const newAvailable = newLimit > activeLoanPrincipal ? newLimit - activeLoanPrincipal : 0n;

    return {
      ...contract,
      creditLimitCents: newLimit,
      availableLimitCents: newAvailable,
      lastLimitReviewDay: state.day,
    };
  });

  if (updatedCount === 0) {
    return { nextState: state, updatedCount: 0 };
  }

  return {
    nextState: { ...state, bankContracts: nextContracts },
    updatedCount,
  };
}

/**
 * Computes loan schedule using contract interestTier (fixes legacy BankInterface.jsx:526 bug).
 */
export function calculateLoanSchedule(
  principalCents: bigint,
  interestTier: CreditTier,
  installments: 3 | 6 | 12
): {
  monthlyRateBps: number;
  totalWithInterestCents: bigint;
  installmentCents: bigint;
} {
  if (principalCents <= 0n) {
    throw new DomainError("INVALID_INPUT", "Loan principal must be positive");
  }
  const basePct = LOAN_BASE_MONTHLY_RATE_PCT[interestTier];
  const mult = LOAN_INSTALLMENT_MULTIPLIER[interestTier][installments];
  const monthlyRatePct = basePct * mult;
  const monthlyRateBps = Math.round(monthlyRatePct * 100);

  let amount = principalCents;
  const compoundFactorBps = 10_000 + monthlyRateBps;
  for (let i = 0; i < installments; i++) {
    amount = multiplyBps(amount, compoundFactorBps);
  }

  const totalWithInterestCents = amount;
  const installmentCents =
    (totalWithInterestCents + BigInt(installments) - 1n) / BigInt(installments);

  return { monthlyRateBps, totalWithInterestCents, installmentCents };
}

export function takeLoan(
  state: GameState,
  params: {
    contractId: string;
    principalCents: bigint;
    installments: 3 | 6 | 12;
    loanId: string;
  }
): GameState {
  const { contractId, principalCents, installments, loanId } = params;
  const contract = state.bankContracts.find((c) => c.id === contractId);
  if (!contract) {
    throw new DomainError("NOT_FOUND", `Bank contract "${contractId}" not found`);
  }
  if (state.loans.some((l) => l.contractId === contractId && !l.isPaid)) {
    throw new DomainError("LOAN_ACTIVE", `Contract "${contractId}" already has an active loan`);
  }
  if (principalCents <= 0n) {
    throw new DomainError("INVALID_INPUT", "Loan principal must be positive");
  }
  if (principalCents > contract.availableLimitCents) {
    throw new DomainError("LIMIT_EXCEEDED", "Requested loan exceeds available credit limit");
  }

  const schedule = calculateLoanSchedule(principalCents, contract.interestTier, installments);
  const loan: LoanState = {
    id: loanId,
    contractId,
    principalCents,
    totalWithInterestCents: schedule.totalWithInterestCents,
    remainingCents: schedule.totalWithInterestCents,
    installmentCents: schedule.installmentCents,
    totalInstallments: installments,
    currentInstallment: 1,
    nextDueDay: state.day + 30,
    startDay: state.day,
    isPaid: false,
  };

  const nextBalance = state.balanceCents + principalCents;
  const nextContracts = state.bankContracts.map((c) =>
    c.id === contractId
      ? { ...c, availableLimitCents: c.availableLimitCents - principalCents }
      : c
  );

  return {
    ...state,
    balanceCents: nextBalance,
    bankContracts: nextContracts,
    loans: [...state.loans, loan],
    ledger: appendLedger(state.ledger, state.day, "loan_disbursement", principalCents, nextBalance, loanId),
  };
}

export function payLoanInstallment(state: GameState, loanId: string): GameState {
  const loan = state.loans.find((l) => l.id === loanId);
  if (!loan) {
    throw new DomainError("NOT_FOUND", `Loan "${loanId}" not found`);
  }
  if (loan.isPaid) {
    throw new DomainError("ALREADY_PAID", `Loan "${loanId}" is already paid`);
  }
  if (state.day < loan.nextDueDay) {
    throw new DomainError("NOT_DUE", `Installment not due until day ${loan.nextDueDay}`);
  }

  const amountDue =
    loan.currentInstallment >= loan.totalInstallments
      ? loan.remainingCents
      : loan.installmentCents < loan.remainingCents
        ? loan.installmentCents
        : loan.remainingCents;

  if (state.balanceCents < amountDue) {
    throw new DomainError("INSUFFICIENT_BALANCE", "Insufficient balance to pay loan installment");
  }

  const nextBalance = state.balanceCents - amountDue;
  const nextRemaining = loan.remainingCents - amountDue;
  const isNowPaid = loan.currentInstallment >= loan.totalInstallments || nextRemaining <= 0n;

  const nextLoans = state.loans.map((l) =>
    l.id === loanId
      ? {
          ...l,
          remainingCents: isNowPaid ? 0n : nextRemaining,
          currentInstallment: isNowPaid ? l.totalInstallments : l.currentInstallment + 1,
          nextDueDay: isNowPaid ? l.nextDueDay : l.nextDueDay + 30,
          isPaid: isNowPaid,
        }
      : l
  );

  const nextContracts = isNowPaid
    ? state.bankContracts.map((c) =>
        c.id === loan.contractId ? { ...c, availableLimitCents: c.creditLimitCents } : c
      )
    : state.bankContracts;

  return {
    ...state,
    balanceCents: nextBalance,
    bankContracts: nextContracts,
    loans: nextLoans,
    ledger: appendLedger(state.ledger, state.day, "loan_installment", -amountDue, nextBalance, loanId),
  };
}

export function payLoanEarly(state: GameState, loanId: string): GameState {
  const loan = state.loans.find((l) => l.id === loanId);
  if (!loan) {
    throw new DomainError("NOT_FOUND", `Loan "${loanId}" not found`);
  }
  if (loan.isPaid) {
    throw new DomainError("ALREADY_PAID", `Loan "${loanId}" is already paid`);
  }
  if (state.balanceCents < loan.remainingCents) {
    throw new DomainError("INSUFFICIENT_BALANCE", "Insufficient balance to pay off loan early");
  }

  const nextBalance = state.balanceCents - loan.remainingCents;
  const nextLoans = state.loans.map((l) =>
    l.id === loanId ? { ...l, remainingCents: 0n, isPaid: true } : l
  );
  const nextContracts = state.bankContracts.map((c) =>
    c.id === loan.contractId ? { ...c, availableLimitCents: c.creditLimitCents } : c
  );

  return {
    ...state,
    balanceCents: nextBalance,
    bankContracts: nextContracts,
    loans: nextLoans,
    ledger: appendLedger(
      state.ledger,
      state.day,
      "loan_early_payoff",
      -loan.remainingCents,
      nextBalance,
      loanId
    ),
  };
}

export function createInvestment(
  state: GameState,
  params: {
    contractId: string;
    type: "pos" | "pre";
    amountCents: bigint;
    lockDays?: 90 | 180 | 360;
    investmentId: string;
  }
): GameState {
  const { contractId, type, amountCents, lockDays, investmentId } = params;
  const contract = state.bankContracts.find((c) => c.id === contractId);
  if (!contract) {
    throw new DomainError("NOT_FOUND", `Bank contract "${contractId}" not found`);
  }
  if (amountCents <= 0n) {
    throw new DomainError("INVALID_INPUT", "Investment amount must be positive");
  }
  if (state.balanceCents < amountCents) {
    throw new DomainError("INSUFFICIENT_BALANCE", "Insufficient balance for investment");
  }

  let monthlyRateBps: number;
  let maturityDay: number | null = null;
  if (type === "pos") {
    monthlyRateBps = POS_INVESTMENT_RATE_BPS[contract.investmentTier];
  } else {
    if (!lockDays) {
      throw new DomainError("INVALID_INPUT", "Pre-fixed investment requires lockDays (90/180/360)");
    }
    monthlyRateBps = PRE_INVESTMENT_RATE_BPS[contract.investmentTier][lockDays];
    maturityDay = state.day + lockDays;
  }

  const inv: InvestmentState = {
    id: investmentId,
    contractId,
    type,
    amountCents,
    monthlyRateBps,
    startDay: state.day,
    maturityDay,
    isRedeemed: false,
  };

  const nextBalance = state.balanceCents - amountCents;
  return {
    ...state,
    balanceCents: nextBalance,
    investments: [...state.investments, inv],
    ledger: appendLedger(
      state.ledger,
      state.day,
      "investment_deposit",
      -amountCents,
      nextBalance,
      investmentId
    ),
  };
}

/**
 * Adds funds to a pos-fixed investment by creating a NEW tranche with startDay = state.day
 * (fixes the legacy retroactive-interest free-money exploit in BankInterface.jsx:727-750).
 */
export function addFundsToPosInvestment(
  state: GameState,
  existingInvestmentId: string,
  additionalCents: bigint,
  newInvestmentId: string
): GameState {
  const existing = state.investments.find((i) => i.id === existingInvestmentId);
  if (!existing || existing.type !== "pos" || existing.isRedeemed) {
    throw new DomainError("NOT_FOUND", `Active pos-fixed investment "${existingInvestmentId}" not found`);
  }
  return createInvestment(state, {
    contractId: existing.contractId,
    type: "pos",
    amountCents: additionalCents,
    investmentId: newInvestmentId,
  });
}

export function redeemInvestment(state: GameState, investmentId: string): GameState {
  const inv = state.investments.find((i) => i.id === investmentId);
  if (!inv) {
    throw new DomainError("NOT_FOUND", `Investment "${investmentId}" not found`);
  }
  if (inv.isRedeemed) {
    throw new DomainError("ALREADY_REDEEMED", `Investment "${investmentId}" already redeemed`);
  }

  let payoutCents: bigint;
  if (inv.type === "pos") {
    const completeMonths = Math.max(0, Math.floor((state.day - inv.startDay) / 30));
    const totalRateBps = inv.monthlyRateBps * completeMonths;
    payoutCents = inv.amountCents + multiplyBps(inv.amountCents, totalRateBps);
  } else {
    const isMatured = inv.maturityDay !== null && state.day >= inv.maturityDay;
    if (isMatured && inv.maturityDay !== null) {
      const months = Math.floor((inv.maturityDay - inv.startDay) / 30);
      const totalRateBps = inv.monthlyRateBps * months;
      payoutCents = inv.amountCents + multiplyBps(inv.amountCents, totalRateBps);
    } else {
      // Early withdrawal penalty: -10% principal, 0% yield
      payoutCents = multiplyBps(inv.amountCents, 9_000);
    }
  }

  const nextBalance = state.balanceCents + payoutCents;
  const nextInvestments = state.investments.map((i) =>
    i.id === investmentId ? { ...i, isRedeemed: true } : i
  );

  return {
    ...state,
    balanceCents: nextBalance,
    investments: nextInvestments,
    ledger: appendLedger(
      state.ledger,
      state.day,
      "investment_redemption",
      payoutCents,
      nextBalance,
      investmentId
    ),
  };
}
