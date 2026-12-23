import { SECTOR_CODES, type CreditTier, type EconomyState, type InvestmentTier, type MarketOrderSide, type SectorCode } from "@domo/contracts";
import { BUILDINGS_BY_ID, INITIAL_SECTOR_ANNUAL_TAX_BPS } from "@domo/game-engine";
import type {
  BankContractState,
  GameState,
  InvestmentState,
  LedgerEntry,
  LoanState,
  MarketOrderState,
  ProductionJobState,
  SalesContractState,
  SalesJobState,
  SectorRuntimeState,
} from "@domo/game-engine";
import type { Prisma, PrismaClient } from "@prisma/client";
import {
  NotFoundError,
  VersionConflictError,
  type SaveListItem,
  type SaveRepository,
  type StoredSave,
  type TransactionOutcome,
} from "./saveRepository.js";

const FULL_SAVE_INCLUDE = {
  sectors: true,
  buildings: true,
  licenses: true,
  inventory: true,
  marketOrders: true,
  productionJobs: true,
  salesContracts: true,
  salesJobs: true,
  bankContracts: {
    include: {
      loans: true,
      investments: true,
    },
  },
  ledgerEntries: {
    orderBy: [{ entryIndex: "asc" as const }, { createdAt: "asc" as const }],
  },
} satisfies Prisma.GameSaveInclude;

type LoadedGameSave = Prisma.GameSaveGetPayload<{ include: typeof FULL_SAVE_INCLUDE }>;

function parseDailyHistoryJson(raw: string): bigint[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === "string").map((v) => BigInt(v));
  } catch {
    return [];
  }
}

function parseOutputsJson(raw: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "number" && Number.isFinite(v)) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function mapPrismaToStoredSave(row: LoadedGameSave): StoredSave {
  const sectors = {} as Record<SectorCode, SectorRuntimeState>;
  const sectorRowsByCode = new Map(row.sectors.map((s) => [s.sectorCode, s]));
  for (const sector of SECTOR_CODES) {
    const sr = sectorRowsByCode.get(sector);
    sectors[sector] = sr
      ? {
          economyState: sr.economyState as EconomyState,
          annualTaxRateBps: sr.annualTaxRateBps,
          accruedAnnualTaxCents: sr.accruedAnnualTaxCents,
          monthlyRevenueCents: sr.monthlyRevenueCents,
          dailyRevenueHistoryCents: parseDailyHistoryJson(sr.dailyRevenueHistoryJson),
        }
      : {
          economyState: "estavel",
          annualTaxRateBps: INITIAL_SECTOR_ANNUAL_TAX_BPS[sector],
          accruedAnnualTaxCents: 0n,
          monthlyRevenueCents: 0n,
          dailyRevenueHistoryCents: [],
        };
  }

  const buildings: Record<string, number> = {};
  for (const b of row.buildings) {
    if (b.quantity > 0) buildings[b.buildingId] = b.quantity;
  }

  const inventory: Record<string, number> = {};
  for (const item of row.inventory) {
    if (item.quantity > 0) inventory[item.productId] = item.quantity;
  }

  const marketOrders: MarketOrderState[] = row.marketOrders.map((o) => ({
    id: o.id,
    side: o.side as MarketOrderSide,
    productId: o.productId,
    quantity: o.quantity,
    totalCents: o.totalCents,
    remainingDays: o.remainingDays,
    createdAtDay: o.createdAtDay,
  }));

  const productionJobs: ProductionJobState[] = row.productionJobs.map((j) => ({
    id: j.id,
    buildingId: j.buildingId,
    recipeId: j.recipeId,
    batches: j.batches,
    remainingDays: j.remainingDays,
    outputs: parseOutputsJson(j.outputsJson),
  }));

  const salesContracts: SalesContractState[] = row.salesContracts.map((c) => ({
    id: c.id,
    buildingId: c.buildingId,
    formulaId: c.formulaId,
    productId: c.productId,
    quantity: c.quantity,
    totalCents: c.totalCents,
    durationDays: c.durationDays,
    expiresAtDay: c.expiresAtDay,
  }));

  const salesJobs: SalesJobState[] = row.salesJobs.map((j) => ({
    id: j.id,
    contractId: j.contractId,
    buildingId: j.buildingId,
    formulaId: j.formulaId,
    productId: j.productId,
    quantity: j.quantity,
    totalCents: j.totalCents,
    remainingDays: j.remainingDays,
  }));

  const bankContracts: BankContractState[] = [];
  const loans: LoanState[] = [];
  const investments: InvestmentState[] = [];
  for (const bc of row.bankContracts) {
    bankContracts.push({
      id: bc.id,
      bankId: bc.bankId,
      cardId: bc.cardId,
      creditTier: bc.creditTier as CreditTier,
      interestTier: bc.interestTier as CreditTier,
      investmentTier: bc.investmentTier as InvestmentTier,
      creditLimitCents: bc.creditLimitCents,
      availableLimitCents: bc.availableLimitCents,
      startDay: bc.startDay,
      endDay: bc.endDay,
      lastLimitReviewDay: bc.lastLimitReviewDay,
    });
    for (const loan of bc.loans) {
      loans.push({
        id: loan.id,
        contractId: loan.contractId,
        principalCents: loan.principalCents,
        totalWithInterestCents: loan.totalWithInterestCents,
        remainingCents: loan.remainingCents,
        installmentCents: loan.installmentCents,
        totalInstallments: loan.totalInstallments,
        currentInstallment: loan.currentInstallment,
        nextDueDay: loan.nextDueDay,
        startDay: loan.startDay,
        isPaid: loan.isPaid,
      });
    }
    for (const inv of bc.investments) {
      investments.push({
        id: inv.id,
        contractId: inv.contractId,
        type: inv.type as "pos" | "pre",
        amountCents: inv.amountCents,
        monthlyRateBps: inv.monthlyRateBps,
        startDay: inv.startDay,
        maturityDay: inv.maturityDay,
        isRedeemed: inv.isRedeemed,
      });
    }
  }

  const ledger: LedgerEntry[] = row.ledgerEntries.map((e) => ({
    day: e.day,
    category: e.category,
    amountCents: e.amountCents,
    balanceAfterCents: e.balanceAfterCents,
    ...(e.referenceId !== null ? { referenceId: e.referenceId } : {}),
  }));

  const state: GameState = {
    day: row.day,
    balanceCents: row.balanceCents,
    companyName: row.companyName,
    companyTierKey: row.companyTierKey,
    isBankrupt: row.isBankrupt,
    stage2Converted: row.stage2Converted,
    globalEconomy: row.globalEconomyState as EconomyState,
    sectors,
    baseBuildings: {
      terrenos: row.baseTerrains,
      lojasP: row.baseLojasP,
      lojasM: row.baseLojasM,
      lojasG: row.baseLojasG,
    },
    buildings,
    unlockedLicenses: row.licenses.map((l) => l.licenseId),
    inventory,
    marketOrders,
    productionJobs,
    salesContracts,
    salesJobs,
    bankContracts,
    loans,
    investments,
    monthlyExpensesDueCents: row.monthlyExpensesDueCents,
    monthlyExpensesPaid: row.monthlyExpensesPaid,
    annualTaxDueCents: row.annualTaxDueCents,
    annualTaxPaid: row.annualTaxPaid,
    ledger,
  };

  return {
    id: row.id,
    userId: row.userId,
    version: row.version,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    state,
  };
}

/**
 * Authoritative PostgreSQL repository using Prisma ACID transactions
 * and optimistic locking on GameSave.version.
 */
export class PrismaSaveRepository implements SaveRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(params: { userId: string; state: GameState }): Promise<StoredSave> {
    const { userId, state } = params;
    const created = await this.prisma.gameSave.create({
      data: {
        userId,
        companyName: state.companyName,
        day: state.day,
        balanceCents: state.balanceCents,
        companyTierKey: state.companyTierKey,
        globalEconomyState: state.globalEconomy,
        isBankrupt: state.isBankrupt,
        stage2Converted: state.stage2Converted,
        baseTerrains: state.baseBuildings.terrenos,
        baseLojasP: state.baseBuildings.lojasP,
        baseLojasM: state.baseBuildings.lojasM,
        baseLojasG: state.baseBuildings.lojasG,
        monthlyExpensesDueCents: state.monthlyExpensesDueCents,
        monthlyExpensesPaid: state.monthlyExpensesPaid,
        annualTaxDueCents: state.annualTaxDueCents,
        annualTaxPaid: state.annualTaxPaid,
        version: 1,
        sectors: {
          create: SECTOR_CODES.map((sectorCode) => {
            const s = state.sectors[sectorCode];
            return {
              sectorCode,
              economyState: s.economyState,
              annualTaxRateBps: s.annualTaxRateBps,
              accruedAnnualTaxCents: s.accruedAnnualTaxCents,
              monthlyRevenueCents: s.monthlyRevenueCents,
              dailyRevenueHistoryJson: JSON.stringify(
                s.dailyRevenueHistoryCents.map((v) => v.toString())
              ),
            };
          }),
        },
      },
      include: FULL_SAVE_INCLUDE,
    });

    return mapPrismaToStoredSave(created);
  }

  async findById(saveId: string): Promise<StoredSave | null> {
    const row = await this.prisma.gameSave.findUnique({
      where: { id: saveId },
      include: FULL_SAVE_INCLUDE,
    });
    return row ? mapPrismaToStoredSave(row) : null;
  }

  async listByUser(userId: string): Promise<SaveListItem[]> {
    const rows = await this.prisma.gameSave.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        userId: true,
        companyName: true,
        day: true,
        balanceCents: true,
        companyTierKey: true,
        isBankrupt: true,
        version: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return rows;
  }

  async delete(saveId: string): Promise<boolean> {
    const result = await this.prisma.gameSave.deleteMany({
      where: { id: saveId },
    });
    return result.count > 0;
  }

  async runTransaction<T>(
    saveId: string,
    expectedVersion: number | undefined,
    updater: (current: StoredSave) => TransactionOutcome<T>
  ): Promise<{ save: StoredSave; result: T }> {
    return this.prisma.$transaction(async (tx) => {
      const existingRow = await tx.gameSave.findUnique({
        where: { id: saveId },
        include: FULL_SAVE_INCLUDE,
      });

      if (!existingRow) {
        throw new NotFoundError(`Save "${saveId}" not found`);
      }

      if (expectedVersion !== undefined && existingRow.version !== expectedVersion) {
        throw new VersionConflictError(expectedVersion, existingRow.version);
      }

      const currentSave = mapPrismaToStoredSave(existingRow);
      const outcome = updater(currentSave);

      if (outcome.skipPersist) {
        return {
          save: currentSave,
          result: outcome.result,
        };
      }

      const nextState = outcome.nextState;

      const updatedHeader = await tx.gameSave.updateMany({
        where: {
          id: saveId,
          version: existingRow.version,
        },
        data: {
          companyName: nextState.companyName,
          day: nextState.day,
          balanceCents: nextState.balanceCents,
          companyTierKey: nextState.companyTierKey,
          globalEconomyState: nextState.globalEconomy,
          isBankrupt: nextState.isBankrupt,
          stage2Converted: nextState.stage2Converted,
          baseTerrains: nextState.baseBuildings.terrenos,
          baseLojasP: nextState.baseBuildings.lojasP,
          baseLojasM: nextState.baseBuildings.lojasM,
          baseLojasG: nextState.baseBuildings.lojasG,
          monthlyExpensesDueCents: nextState.monthlyExpensesDueCents,
          monthlyExpensesPaid: nextState.monthlyExpensesPaid,
          annualTaxDueCents: nextState.annualTaxDueCents,
          annualTaxPaid: nextState.annualTaxPaid,
          version: { increment: 1 },
        },
      });

      if (updatedHeader.count !== 1) {
        throw new VersionConflictError(existingRow.version, existingRow.version + 1);
      }

      for (const sectorCode of SECTOR_CODES) {
        const s = nextState.sectors[sectorCode];
        const historyJson = JSON.stringify(s.dailyRevenueHistoryCents.map((v) => v.toString()));
        await tx.sectorState.upsert({
          where: { saveId_sectorCode: { saveId, sectorCode } },
          create: {
            saveId,
            sectorCode,
            economyState: s.economyState,
            annualTaxRateBps: s.annualTaxRateBps,
            accruedAnnualTaxCents: s.accruedAnnualTaxCents,
            monthlyRevenueCents: s.monthlyRevenueCents,
            dailyRevenueHistoryJson: historyJson,
          },
          update: {
            economyState: s.economyState,
            annualTaxRateBps: s.annualTaxRateBps,
            accruedAnnualTaxCents: s.accruedAnnualTaxCents,
            monthlyRevenueCents: s.monthlyRevenueCents,
            dailyRevenueHistoryJson: historyJson,
          },
        });
      }

      await tx.ownedBuilding.deleteMany({ where: { saveId } });
      const buildingRows = Object.entries(nextState.buildings)
        .filter(([, qty]) => qty > 0)
        .map(([buildingId, quantity]) => ({
          saveId,
          buildingId,
          sectorCode: BUILDINGS_BY_ID.get(buildingId)?.sector ?? "comercio",
          quantity,
        }));
      if (buildingRows.length > 0) {
        await tx.ownedBuilding.createMany({ data: buildingRows });
      }

      const existingLicenseDay = new Map(
        existingRow.licenses.map((l) => [l.licenseId, l.unlockedAtDay])
      );
      const nextLicenseSet = new Set(nextState.unlockedLicenses);
      await tx.ownedLicense.deleteMany({
        where: {
          saveId,
          licenseId: { notIn: [...nextLicenseSet] },
        },
      });
      const newLicenseRows = [...nextLicenseSet]
        .filter((licenseId) => !existingLicenseDay.has(licenseId))
        .map((licenseId) => ({
          saveId,
          licenseId,
          unlockedAtDay: nextState.day,
        }));
      if (newLicenseRows.length > 0) {
        await tx.ownedLicense.createMany({ data: newLicenseRows });
      }

      await tx.inventoryItem.deleteMany({ where: { saveId } });
      const inventoryRows = Object.entries(nextState.inventory)
        .filter(([, qty]) => qty > 0)
        .map(([productId, quantity]) => ({
          saveId,
          productId,
          quantity,
        }));
      if (inventoryRows.length > 0) {
        await tx.inventoryItem.createMany({ data: inventoryRows });
      }

      await tx.marketOrder.deleteMany({ where: { saveId } });
      if (nextState.marketOrders.length > 0) {
        await tx.marketOrder.createMany({
          data: nextState.marketOrders.map((o) => ({
            id: o.id,
            saveId,
            side: o.side,
            productId: o.productId,
            quantity: o.quantity,
            totalCents: o.totalCents,
            remainingDays: o.remainingDays,
            createdAtDay: o.createdAtDay,
          })),
        });
      }

      await tx.productionJob.deleteMany({ where: { saveId } });
      if (nextState.productionJobs.length > 0) {
        await tx.productionJob.createMany({
          data: nextState.productionJobs.map((j) => ({
            id: j.id,
            saveId,
            buildingId: j.buildingId,
            recipeId: j.recipeId,
            batches: j.batches,
            remainingDays: j.remainingDays,
            outputsJson: JSON.stringify(j.outputs),
          })),
        });
      }

      await tx.salesContract.deleteMany({ where: { saveId } });
      if (nextState.salesContracts.length > 0) {
        await tx.salesContract.createMany({
          data: nextState.salesContracts.map((c) => ({
            id: c.id,
            saveId,
            buildingId: c.buildingId,
            formulaId: c.formulaId,
            productId: c.productId,
            quantity: c.quantity,
            totalCents: c.totalCents,
            durationDays: c.durationDays,
            expiresAtDay: c.expiresAtDay,
          })),
        });
      }

      await tx.salesJob.deleteMany({ where: { saveId } });
      if (nextState.salesJobs.length > 0) {
        await tx.salesJob.createMany({
          data: nextState.salesJobs.map((j) => ({
            id: j.id,
            saveId,
            contractId: j.contractId,
            buildingId: j.buildingId,
            formulaId: j.formulaId,
            productId: j.productId,
            quantity: j.quantity,
            totalCents: j.totalCents,
            remainingDays: j.remainingDays,
          })),
        });
      }

      // Cascade deletes Loans and Investments tied to old BankContracts before recreating.
      // Filter historical loans/investments whose contract was closed so PostgreSQL FK constraints hold.
      const activeContractIds = new Set(nextState.bankContracts.map((c) => c.id));
      await tx.bankContract.deleteMany({ where: { saveId } });
      if (nextState.bankContracts.length > 0) {
        await tx.bankContract.createMany({
          data: nextState.bankContracts.map((c) => ({
            id: c.id,
            saveId,
            bankId: c.bankId,
            cardId: c.cardId,
            creditTier: c.creditTier,
            interestTier: c.interestTier,
            investmentTier: c.investmentTier,
            creditLimitCents: c.creditLimitCents,
            availableLimitCents: c.availableLimitCents,
            startDay: c.startDay,
            endDay: c.endDay,
            lastLimitReviewDay: c.lastLimitReviewDay,
          })),
        });
      }
      const activeContractLoans = nextState.loans.filter((l) =>
        activeContractIds.has(l.contractId)
      );
      if (activeContractLoans.length > 0) {
        await tx.loan.createMany({
          data: activeContractLoans.map((l) => ({
            id: l.id,
            contractId: l.contractId,
            principalCents: l.principalCents,
            totalWithInterestCents: l.totalWithInterestCents,
            remainingCents: l.remainingCents,
            installmentCents: l.installmentCents,
            totalInstallments: l.totalInstallments,
            currentInstallment: l.currentInstallment,
            nextDueDay: l.nextDueDay,
            startDay: l.startDay,
            isPaid: l.isPaid,
          })),
        });
      }
      const activeContractInvestments = nextState.investments.filter((i) =>
        activeContractIds.has(i.contractId)
      );
      if (activeContractInvestments.length > 0) {
        await tx.investment.createMany({
          data: activeContractInvestments.map((i) => ({
            id: i.id,
            contractId: i.contractId,
            type: i.type,
            amountCents: i.amountCents,
            monthlyRateBps: i.monthlyRateBps,
            startDay: i.startDay,
            maturityDay: i.maturityDay,
            isRedeemed: i.isRedeemed,
          })),
        });
      }

      const prevLedgerLength = currentSave.state.ledger.length;
      if (nextState.ledger.length > prevLedgerLength) {
        const newEntries = nextState.ledger.slice(prevLedgerLength);
        await tx.financialLedger.createMany({
          data: newEntries.map((entry, idx) => ({
            saveId,
            day: entry.day,
            entryIndex: prevLedgerLength + idx,
            category: entry.category,
            amountCents: entry.amountCents,
            balanceAfterCents: entry.balanceAfterCents,
            referenceId: entry.referenceId ?? null,
          })),
        });
      }

      const reloaded = await tx.gameSave.findUniqueOrThrow({
        where: { id: saveId },
        include: FULL_SAVE_INCLUDE,
      });

      return {
        save: mapPrismaToStoredSave(reloaded),
        result: outcome.result,
      };
    });
  }
}
