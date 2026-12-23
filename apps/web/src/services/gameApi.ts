import type {
  AcceptSalesContractRequest,
  AddInvestmentFundsRequest,
  AdvanceDayRequest,
  BaseBuildingId,
  BuyBaseBuildingRequest,
  BuyBuildingRequest,
  BuyLicenseRequest,
  CreateInvestmentRequest,
  CreateSaveRequest,
  EconomyState,
  GenerateSalesContractsRequest,
  MarketOrderSide,
  OpenBankContractRequest,
  PayLoanRequest,
  PayTaxRequest,
  PlaceMarketOrderRequest,
  RedeemInvestmentRequest,
  SectorCode,
  SellBuildingRequest,
  StartProductionRequest,
  StorageCategory,
  TakeLoanRequest,
  UpgradeCompanyTierRequest,
} from "@domo/contracts";

export interface ApiErrorPayload {
  error?: string;
  message?: string;
  expectedVersion?: number;
  actualVersion?: number;
  details?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly expectedVersion?: number;
  readonly actualVersion?: number;
  readonly details?: unknown;

  constructor(status: number, payload: ApiErrorPayload, fallbackMessage?: string) {
    const message = payload.message ?? payload.error ?? fallbackMessage ?? `HTTP ${status}`;
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload.error ?? `HTTP_${status}`;
    if (payload.expectedVersion !== undefined) this.expectedVersion = payload.expectedVersion;
    if (payload.actualVersion !== undefined) this.actualVersion = payload.actualVersion;
    if (payload.details !== undefined) this.details = payload.details;
  }
}

export interface HealthResponseDto {
  status: string;
  service: string;
  timestamp: string;
}

export interface ConfigDefaultsDto {
  newGame: {
    initialDay: number;
    initialBalanceCents: string;
    initialCompanyTierKey: string;
  };
  marketSettlementDays: number;
  creditLimitMultipliers: Record<"baixo" | "medio" | "alto", number>;
}

export interface CatalogSummaryDto {
  products: number;
  baseBuildings: number;
  buildings: number;
  licenses: number;
  globalLicenses: number;
  sectorLicenses: number;
  companyTiers: number;
  productionBuildings: number;
  productionRecipes: number;
  salesBuildings: number;
  salesFormulas: number;
  storageCategories: number;
  storageProfiles: number;
  banks: number;
  bankCards: number;
}

export interface SectorRuntimeDto {
  economyState: EconomyState;
  annualTaxRateBps: number;
  accruedAnnualTaxCents: string;
  monthlyRevenueCents: string;
  dailyRevenueHistoryCents: string[];
}

export interface MarketOrderDto {
  id: string;
  side: MarketOrderSide;
  productId: string;
  quantity: number;
  totalCents: string;
  remainingDays: number;
  createdAtDay: number;
}

export interface ProductionJobDto {
  id: string;
  buildingId: string;
  recipeId: string;
  batches: number;
  remainingDays: number;
  outputs: Record<string, number>;
}

export interface SalesContractDto {
  id: string;
  buildingId: string;
  formulaId: string;
  productId: string;
  quantity: number;
  totalCents: string;
  durationDays: number;
  expiresAtDay: number;
}

export interface SalesJobDto {
  id: string;
  contractId: string;
  buildingId: string;
  formulaId: string;
  productId: string;
  quantity: number;
  totalCents: string;
  remainingDays: number;
}

export interface BankContractDto {
  id: string;
  bankId: string;
  cardId: string;
  creditTier: string;
  interestTier: string;
  investmentTier: string;
  creditLimitCents: string;
  availableLimitCents: string;
  startDay: number;
  endDay: number;
  lastLimitReviewDay: number;
}

export interface LoanDto {
  id: string;
  contractId: string;
  principalCents: string;
  totalWithInterestCents: string;
  remainingCents: string;
  installmentCents: string;
  totalInstallments: number;
  currentInstallment: number;
  nextDueDay: number;
  startDay: number;
  isPaid: boolean;
}

export interface InvestmentDto {
  id: string;
  contractId: string;
  type: "pos" | "pre";
  amountCents: string;
  monthlyRateBps: number;
  startDay: number;
  maturityDay: number | null;
  isRedeemed: boolean;
}

export interface LedgerEntryDto {
  day: number;
  category: string;
  amountCents: string;
  balanceAfterCents: string;
  referenceId?: string;
}

export interface StorageSnapshotDto {
  usedMilliSlotsByCategory: Record<StorageCategory, number>;
  dedicatedCapacityMilliSlotsByCategory: Record<StorageCategory, number>;
  overflowMilliSlotsByCategory: Record<StorageCategory, number>;
  totalVariableCapacityMilliSlots: number;
  remainingVariableCapacityMilliSlots: number;
}

export interface GameStateDto {
  day: number;
  balanceCents: string;
  companyName: string;
  companyTierKey: string;
  isBankrupt: boolean;
  stage2Converted: boolean;
  globalEconomy: EconomyState;
  sectors: Record<SectorCode, SectorRuntimeDto>;
  baseBuildings: Record<BaseBuildingId, number>;
  buildings: Record<string, number>;
  unlockedLicenses: string[];
  inventory: Record<string, number>;
  marketOrders: MarketOrderDto[];
  productionJobs: ProductionJobDto[];
  salesContracts: SalesContractDto[];
  salesJobs: SalesJobDto[];
  bankContracts: BankContractDto[];
  loans: LoanDto[];
  investments: InvestmentDto[];
  monthlyExpensesDueCents: string;
  monthlyExpensesPaid: boolean;
  annualTaxDueCents: string;
  annualTaxPaid: boolean;
  ledger: LedgerEntryDto[];
}

export interface GameSaveDto {
  id: string;
  userId: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  patrimonioCents: string;
  storage: StorageSnapshotDto;
  state: GameStateDto;
}

export interface SaveListItemDto {
  id: string;
  userId: string;
  companyName: string;
  day: number;
  balanceCents: string;
  companyTierKey: string;
  isBankrupt: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdvanceDayEventsDto {
  stage2RefundCents: string;
  macroEconomyChanged: boolean;
  deliveredMarketBuys: number;
  settledMarketSells: number;
  completedProductionJobs: number;
  productionOverflows: Array<{ productId: string; overflowQty: number }>;
  settledSalesJobs: number;
  dailyRevenueCents: string;
  creditLimitsReviewed: number;
}

export interface AdvanceDayResponseDto {
  advanced: boolean;
  blockedReason: string | null;
  events: AdvanceDayEventsDto;
  save: GameSaveDto;
}

export interface SaveMutationResponseDto {
  save: GameSaveDto;
}

export interface MarketPriceItemDto {
  productId: string;
  name: string;
  sector: SectorCode;
  storageCategory: StorageCategory;
  slotSize: number;
  basePriceCents: string;
  unitPriceCents: string;
}

export interface MarketPricesResponseDto {
  day: number;
  globalEconomy: EconomyState;
  prices: MarketPriceItemDto[];
}

export interface GameApiClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

function getDefaultBaseUrl(): string {
  const meta = import.meta as unknown as { env?: { VITE_API_URL?: string } };
  const raw = meta.env?.VITE_API_URL;
  return raw ? raw.replace(/\/+$/, "") : "";
}

export function createGameApiClient(options: GameApiClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? getDefaultBaseUrl()).replace(/\/+$/, "");
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  async function request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const headers: Record<string, string> = {};
    const init: RequestInit = { method, headers };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    const res = await fetchImpl(`${baseUrl}${path}`, init);

    if (res.status === 204) {
      return undefined as T;
    }

    const text = await res.text();
    let parsed: unknown = undefined;
    if (text.length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = undefined;
      }
    }

    if (!res.ok) {
      const payload =
        parsed && typeof parsed === "object"
          ? (parsed as ApiErrorPayload)
          : {};
      throw new ApiError(res.status, payload, res.statusText);
    }

    return parsed as T;
  }

  const encode = (id: string) => encodeURIComponent(id);

  return {
    getHealth: () => request<HealthResponseDto>("GET", "/health"),
    getConfigDefaults: () => request<ConfigDefaultsDto>("GET", "/api/v1/config/defaults"),
    getCatalogSummary: () => request<CatalogSummaryDto>("GET", "/api/v1/catalogs/summary"),

    listSaves: (userId = "local-player") =>
      request<{ saves: SaveListItemDto[] }>(
        "GET",
        `/api/v1/saves?userId=${encodeURIComponent(userId)}`
      ),
    createSave: (body: Partial<CreateSaveRequest> = {}) =>
      request<GameSaveDto>("POST", "/api/v1/saves", body),
    getSave: (saveId: string) =>
      request<GameSaveDto>("GET", `/api/v1/saves/${encode(saveId)}`),
    deleteSave: (saveId: string) =>
      request<void>("DELETE", `/api/v1/saves/${encode(saveId)}`),

    advanceDay: (saveId: string, body: AdvanceDayRequest = {}) =>
      request<AdvanceDayResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/advance-day`,
        body
      ),

    buyBaseBuilding: (saveId: string, body: BuyBaseBuildingRequest) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/base-buildings/buy`,
        body
      ),
    buyLicense: (saveId: string, body: BuyLicenseRequest) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/licenses/buy`,
        body
      ),
    upgradeCompanyTier: (saveId: string, body: UpgradeCompanyTierRequest) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/company-tier/upgrade`,
        body
      ),
    buyBuilding: (saveId: string, body: BuyBuildingRequest) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/buildings/buy`,
        body
      ),
    sellBuilding: (saveId: string, body: SellBuildingRequest) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/buildings/sell`,
        body
      ),

    getMarketPrices: (saveId: string, sector?: SectorCode) =>
      request<MarketPricesResponseDto>(
        "GET",
        `/api/v1/saves/${encode(saveId)}/market/prices${sector ? `?sector=${encodeURIComponent(sector)}` : ""}`
      ),
    placeMarketOrder: (saveId: string, body: PlaceMarketOrderRequest) =>
      request<{ orderId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/market/orders`,
        body
      ),

    startProduction: (saveId: string, body: StartProductionRequest) =>
      request<{ jobId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/production/start`,
        body
      ),
    generateSalesContracts: (saveId: string, body: GenerateSalesContractsRequest) =>
      request<{ generatedCount: number; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/sales/contracts/generate`,
        body
      ),
    acceptSalesContract: (
      saveId: string,
      contractId: string,
      body: AcceptSalesContractRequest = {}
    ) =>
      request<{ jobId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/sales/contracts/${encode(contractId)}/accept`,
        body
      ),

    openBankContract: (saveId: string, body: OpenBankContractRequest) =>
      request<{ contractId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/contracts`,
        body
      ),
    closeBankContract: (
      saveId: string,
      contractId: string,
      expectedVersion?: number
    ) =>
      request<SaveMutationResponseDto>(
        "DELETE",
        `/api/v1/saves/${encode(saveId)}/banking/contracts/${encode(contractId)}${
          expectedVersion !== undefined ? `?expectedVersion=${expectedVersion}` : ""
        }`
      ),
    takeLoan: (saveId: string, body: TakeLoanRequest) =>
      request<{ loanId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/loans`,
        body
      ),
    payLoanInstallment: (
      saveId: string,
      loanId: string,
      body: PayLoanRequest = {}
    ) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/loans/${encode(loanId)}/pay-installment`,
        body
      ),
    payLoanEarly: (
      saveId: string,
      loanId: string,
      body: PayLoanRequest = {}
    ) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/loans/${encode(loanId)}/pay-early`,
        body
      ),
    createInvestment: (saveId: string, body: CreateInvestmentRequest) =>
      request<{ investmentId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/investments`,
        body
      ),
    addInvestmentFunds: (
      saveId: string,
      investmentId: string,
      body: AddInvestmentFundsRequest
    ) =>
      request<{ investmentId: string; save: GameSaveDto }>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/investments/${encode(investmentId)}/add-funds`,
        body
      ),
    redeemInvestment: (
      saveId: string,
      investmentId: string,
      body: RedeemInvestmentRequest = {}
    ) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/banking/investments/${encode(investmentId)}/redeem`,
        body
      ),

    payMonthlyExpenses: (saveId: string, body: PayTaxRequest = {}) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/taxes/pay-monthly`,
        body
      ),
    payAnnualTax: (saveId: string, body: PayTaxRequest = {}) =>
      request<SaveMutationResponseDto>(
        "POST",
        `/api/v1/saves/${encode(saveId)}/taxes/pay-annual`,
        body
      ),
  };
}

export type GameApiClient = ReturnType<typeof createGameApiClient>;
export const gameApi = createGameApiClient();
