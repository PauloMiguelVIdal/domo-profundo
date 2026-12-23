import type {
  BaseBuildingId,
  CreditTier,
  EconomyState,
  InvestmentTier,
  MarketOrderSide,
  SectorCode,
} from "@domo/contracts";
import { SECTOR_CODES } from "@domo/contracts";
import { resolveNewGameOptions, type NewGameOptions } from "./newGame.js";

export type DomainErrorCode =
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "ALREADY_EXISTS"
  | "INSUFFICIENT_BALANCE"
  | "INSUFFICIENT_STOCK"
  | "STORAGE_FULL"
  | "LICENSE_REQUIRED"
  | "PREREQUISITE_REQUIRED"
  | "TIER_LIMIT_EXCEEDED"
  | "INVALID_PROGRESSION"
  | "LIMIT_EXCEEDED"
  | "CONTRACT_ACTIVE"
  | "CONTRACT_NOT_EXPIRED"
  | "LOAN_ACTIVE"
  | "NOT_DUE"
  | "ALREADY_PAID"
  | "ALREADY_REDEEMED";

export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}

export interface SectorRuntimeState {
  economyState: EconomyState;
  annualTaxRateBps: number;
  accruedAnnualTaxCents: bigint;
  monthlyRevenueCents: bigint;
  dailyRevenueHistoryCents: bigint[];
}

export interface MarketOrderState {
  id: string;
  side: MarketOrderSide;
  productId: string;
  quantity: number;
  totalCents: bigint;
  remainingDays: number;
  createdAtDay: number;
}

export interface ProductionJobState {
  id: string;
  buildingId: string;
  recipeId: string;
  batches: number;
  remainingDays: number;
  outputs: Record<string, number>;
}

export interface SalesContractState {
  id: string;
  buildingId: string;
  formulaId: string;
  productId: string;
  quantity: number;
  totalCents: bigint;
  durationDays: number;
  expiresAtDay: number;
}

export interface SalesJobState {
  id: string;
  contractId: string;
  buildingId: string;
  formulaId: string;
  productId: string;
  quantity: number;
  totalCents: bigint;
  remainingDays: number;
}

export interface BankContractState {
  id: string;
  bankId: string;
  cardId: string;
  creditTier: CreditTier;
  interestTier: CreditTier;
  investmentTier: InvestmentTier;
  creditLimitCents: bigint;
  availableLimitCents: bigint;
  startDay: number;
  endDay: number;
  lastLimitReviewDay: number;
}

export interface LoanState {
  id: string;
  contractId: string;
  principalCents: bigint;
  totalWithInterestCents: bigint;
  remainingCents: bigint;
  installmentCents: bigint;
  totalInstallments: number;
  currentInstallment: number;
  nextDueDay: number;
  startDay: number;
  isPaid: boolean;
}

export interface InvestmentState {
  id: string;
  contractId: string;
  type: "pos" | "pre";
  amountCents: bigint;
  monthlyRateBps: number;
  startDay: number;
  maturityDay: number | null;
  isRedeemed: boolean;
}

export interface LedgerEntry {
  day: number;
  category: string;
  amountCents: bigint;
  balanceAfterCents: bigint;
  referenceId?: string;
}

export interface GameState {
  day: number;
  balanceCents: bigint;
  companyName: string;
  companyTierKey: string;
  isBankrupt: boolean;
  stage2Converted: boolean;
  globalEconomy: EconomyState;
  sectors: Record<SectorCode, SectorRuntimeState>;
  baseBuildings: Record<BaseBuildingId, number>;
  buildings: Record<string, number>;
  unlockedLicenses: string[];
  inventory: Record<string, number>;
  marketOrders: MarketOrderState[];
  productionJobs: ProductionJobState[];
  salesContracts: SalesContractState[];
  salesJobs: SalesJobState[];
  bankContracts: BankContractState[];
  loans: LoanState[];
  investments: InvestmentState[];
  monthlyExpensesDueCents: bigint;
  monthlyExpensesPaid: boolean;
  annualTaxDueCents: bigint;
  annualTaxPaid: boolean;
  ledger: LedgerEntry[];
}

export const INITIAL_SECTOR_ANNUAL_TAX_BPS: Readonly<Record<SectorCode, number>> = Object.freeze({
  agricultura: 2_000,
  tecnologia: 2_400,
  industria: 2_400,
  comercio: 2_200,
  imobiliario: 2_200,
  energia: 2_000,
});

export function appendLedger(
  ledger: readonly LedgerEntry[],
  day: number,
  category: string,
  amountCents: bigint,
  balanceAfterCents: bigint,
  referenceId?: string
): LedgerEntry[] {
  const entry: LedgerEntry = {
    day,
    category,
    amountCents,
    balanceAfterCents,
    ...(referenceId !== undefined ? { referenceId } : {}),
  };
  return [...ledger, entry];
}

export function createInitialGameState(
  config: Partial<NewGameOptions> & { companyName?: string } = {}
): GameState {
  const opts = resolveNewGameOptions(config);
  const sectors = {} as Record<SectorCode, SectorRuntimeState>;
  for (const sector of SECTOR_CODES) {
    sectors[sector] = {
      economyState: "estavel",
      annualTaxRateBps: INITIAL_SECTOR_ANNUAL_TAX_BPS[sector],
      accruedAnnualTaxCents: 0n,
      monthlyRevenueCents: 0n,
      dailyRevenueHistoryCents: [],
    };
  }

  return {
    day: opts.initialDay,
    balanceCents: opts.initialBalanceCents,
    companyName: config.companyName?.trim() || "Nova Empresa",
    companyTierKey: opts.initialCompanyTierKey,
    isBankrupt: false,
    stage2Converted: opts.initialDay >= 270,
    globalEconomy: "estavel",
    sectors,
    baseBuildings: {
      terrenos: 0,
      lojasP: 0,
      lojasM: 0,
      lojasG: 0,
    },
    buildings: {},
    unlockedLicenses: [],
    inventory: {},
    marketOrders: [],
    productionJobs: [],
    salesContracts: [],
    salesJobs: [],
    bankContracts: [],
    loans: [],
    investments: [],
    monthlyExpensesDueCents: 0n,
    monthlyExpensesPaid: true,
    annualTaxDueCents: 0n,
    annualTaxPaid: true,
    ledger: [],
  };
}
