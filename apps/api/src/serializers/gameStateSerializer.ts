import { calculateStorageSnapshot, calculateTotalPatrimonioCents } from "@domo/game-engine";
import type { AdvanceDayEvents, GameState } from "@domo/game-engine";
import type { SaveListItem, StoredSave } from "../repositories/saveRepository.js";

export function serializeGameState(state: GameState) {
  const sectors = Object.fromEntries(
    Object.entries(state.sectors).map(([sector, s]) => [
      sector,
      {
        economyState: s.economyState,
        annualTaxRateBps: s.annualTaxRateBps,
        accruedAnnualTaxCents: s.accruedAnnualTaxCents.toString(),
        monthlyRevenueCents: s.monthlyRevenueCents.toString(),
        dailyRevenueHistoryCents: s.dailyRevenueHistoryCents.map((v) => v.toString()),
      },
    ])
  );

  return {
    day: state.day,
    balanceCents: state.balanceCents.toString(),
    companyName: state.companyName,
    companyTierKey: state.companyTierKey,
    isBankrupt: state.isBankrupt,
    stage2Converted: state.stage2Converted,
    globalEconomy: state.globalEconomy,
    sectors,
    baseBuildings: state.baseBuildings,
    buildings: state.buildings,
    unlockedLicenses: state.unlockedLicenses,
    inventory: state.inventory,
    marketOrders: state.marketOrders.map((o) => ({
      ...o,
      totalCents: o.totalCents.toString(),
    })),
    productionJobs: state.productionJobs,
    salesContracts: state.salesContracts.map((c) => ({
      ...c,
      totalCents: c.totalCents.toString(),
    })),
    salesJobs: state.salesJobs.map((j) => ({
      ...j,
      totalCents: j.totalCents.toString(),
    })),
    bankContracts: state.bankContracts.map((c) => ({
      ...c,
      creditLimitCents: c.creditLimitCents.toString(),
      availableLimitCents: c.availableLimitCents.toString(),
    })),
    loans: state.loans.map((l) => ({
      ...l,
      principalCents: l.principalCents.toString(),
      totalWithInterestCents: l.totalWithInterestCents.toString(),
      remainingCents: l.remainingCents.toString(),
      installmentCents: l.installmentCents.toString(),
    })),
    investments: state.investments.map((i) => ({
      ...i,
      amountCents: i.amountCents.toString(),
    })),
    monthlyExpensesDueCents: state.monthlyExpensesDueCents.toString(),
    monthlyExpensesPaid: state.monthlyExpensesPaid,
    annualTaxDueCents: state.annualTaxDueCents.toString(),
    annualTaxPaid: state.annualTaxPaid,
    ledger: state.ledger.map((e) => ({
      day: e.day,
      category: e.category,
      amountCents: e.amountCents.toString(),
      balanceAfterCents: e.balanceAfterCents.toString(),
      ...(e.referenceId !== undefined ? { referenceId: e.referenceId } : {}),
    })),
  };
}

export function serializeGameSave(stored: StoredSave) {
  return {
    id: stored.id,
    userId: stored.userId,
    version: stored.version,
    createdAt: stored.createdAt.toISOString(),
    updatedAt: stored.updatedAt.toISOString(),
    patrimonioCents: calculateTotalPatrimonioCents(stored.state).toString(),
    storage: calculateStorageSnapshot(stored.state, true),
    state: serializeGameState(stored.state),
  };
}

export function serializeSaveListItem(item: SaveListItem) {
  return {
    id: item.id,
    userId: item.userId,
    companyName: item.companyName,
    day: item.day,
    balanceCents: item.balanceCents.toString(),
    companyTierKey: item.companyTierKey,
    isBankrupt: item.isBankrupt,
    version: item.version,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function serializeAdvanceDayEvents(events: AdvanceDayEvents) {
  return {
    stage2RefundCents: events.stage2RefundCents.toString(),
    macroEconomyChanged: events.macroEconomyChanged,
    deliveredMarketBuys: events.deliveredMarketBuys,
    settledMarketSells: events.settledMarketSells,
    completedProductionJobs: events.completedProductionJobs,
    productionOverflows: events.productionOverflows,
    settledSalesJobs: events.settledSalesJobs,
    dailyRevenueCents: events.dailyRevenueCents.toString(),
    creditLimitsReviewed: events.creditLimitsReviewed,
  };
}
