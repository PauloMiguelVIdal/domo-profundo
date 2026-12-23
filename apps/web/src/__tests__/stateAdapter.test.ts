import { describe, expect, it } from "vitest";
import {
  applyAuthoritativeSaveToLegacyStores,
  buildCentralStorePatchFromSave,
  buildEconomyContextPatchFromSave,
  centsStringToReais,
  getBlockedReasonFeedback,
  mapEconomyStateToLegacyLabel,
} from "../lib/stateAdapter";
import type { GameSaveDto } from "../services/gameApi";

function makeSampleSave(overrides: Partial<GameSaveDto> = {}): GameSaveDto {
  const defaultSave: GameSaveDto = {
    id: "save-1",
    userId: "local-player",
    version: 3,
    createdAt: "2026-12-23T00:00:00.000Z",
    updatedAt: "2026-12-23T00:01:00.000Z",
    patrimonioCents: "4000000",
    storage: {
      usedMilliSlotsByCategory: {} as GameSaveDto["storage"]["usedMilliSlotsByCategory"],
      dedicatedCapacityMilliSlotsByCategory:
        {} as GameSaveDto["storage"]["dedicatedCapacityMilliSlotsByCategory"],
      overflowMilliSlotsByCategory:
        {} as GameSaveDto["storage"]["overflowMilliSlotsByCategory"],
      totalVariableCapacityMilliSlots: 0,
      remainingVariableCapacityMilliSlots: 0,
    },
    state: {
      day: 30,
      balanceCents: "10000000",
      companyName: "Domo Web SA",
      companyTierKey: "sociedade_limitada",
      isBankrupt: false,
      stage2Converted: false,
      globalEconomy: "declinio",
      sectors: {
        agricultura: {
          economyState: "aquecida",
          annualTaxRateBps: 2000,
          accruedAnnualTaxCents: "250000",
          monthlyRevenueCents: "0",
          dailyRevenueHistoryCents: [],
        },
        tecnologia: {
          economyState: "estavel",
          annualTaxRateBps: 2400,
          accruedAnnualTaxCents: "0",
          monthlyRevenueCents: "0",
          dailyRevenueHistoryCents: [],
        },
        industria: {
          economyState: "recessao",
          annualTaxRateBps: 2400,
          accruedAnnualTaxCents: "0",
          monthlyRevenueCents: "0",
          dailyRevenueHistoryCents: [],
        },
        comercio: {
          economyState: "progressiva",
          annualTaxRateBps: 2200,
          accruedAnnualTaxCents: "0",
          monthlyRevenueCents: "0",
          dailyRevenueHistoryCents: [],
        },
        imobiliario: {
          economyState: "estavel",
          annualTaxRateBps: 2200,
          accruedAnnualTaxCents: "0",
          monthlyRevenueCents: "0",
          dailyRevenueHistoryCents: [],
        },
        energia: {
          economyState: "declinio",
          annualTaxRateBps: 2000,
          accruedAnnualTaxCents: "0",
          monthlyRevenueCents: "0",
          dailyRevenueHistoryCents: [],
        },
      },
      baseBuildings: {
        terrenos: 2,
        lojasP: 1,
        lojasM: 0,
        lojasG: 0,
      },
      buildings: { silo: 1 },
      unlockedLicenses: [],
      inventory: {},
      marketOrders: [],
      productionJobs: [],
      salesContracts: [],
      salesJobs: [],
      bankContracts: [],
      loans: [],
      investments: [],
      monthlyExpensesDueCents: "750000",
      monthlyExpensesPaid: false,
      annualTaxDueCents: "250000",
      annualTaxPaid: false,
      ledger: [],
    },
  };

  return { ...defaultSave, ...overrides };
}

describe("stateAdapter", () => {
  it("converts integer cents strings to reais accurately", () => {
    expect(centsStringToReais("0")).toBe(0);
    expect(centsStringToReais("10000000")).toBe(100000);
    expect(centsStringToReais("123456")).toBe(1234.56);
  });

  it("maps canonical ASCII economy states to legacy accented labels", () => {
    expect(mapEconomyStateToLegacyLabel("recessao")).toBe("recessão");
    expect(mapEconomyStateToLegacyLabel("declinio")).toBe("declínio");
    expect(mapEconomyStateToLegacyLabel("estavel")).toBe("estável");
    expect(mapEconomyStateToLegacyLabel("progressiva")).toBe("progressiva");
    expect(mapEconomyStateToLegacyLabel("aquecida")).toBe("aquecida");
  });

  it("builds central and economy patches from GameSaveDto", () => {
    const save = makeSampleSave();
    const centralPatch = buildCentralStorePatchFromSave(save);
    expect(centralPatch).toEqual({
      dia: 30,
      companyName: "Domo Web SA",
      baseBuildingQuantities: { terrenos: 2, lojasP: 1, lojasM: 0, lojasG: 0 },
      monthlyExpensesDue: 7500,
      monthlyExpensesPaid: false,
      diaPagarDespesas: true,
      proximoPagamentoMensal: 0,
      proximaEconomia: 60,
    });

    const economyPatch = buildEconomyContextPatchFromSave(save);
    expect(economyPatch.saldo).toBe(100000);
    expect(economyPatch.patrimonio).toBe(40000);
    expect(economyPatch.economiaGlobal).toBe("declínio");
    expect(economyPatch.monthlyExpensesDue).toBe(7500);
    expect(economyPatch.diaPagarImpostoAnual).toBe(false);
    expect(economyPatch.proximoPagamentoAnual).toBe(330);
    expect(economyPatch.hasOverdueLoan).toBe(false);
    expect(economyPatch.sectors.agricultura.estadoAtual).toBe("aquecida");
    expect(economyPatch.sectors.agricultura.valorImpostoAnualAtual).toBe(2500);
    expect(economyPatch.sectors.industria.estadoAtual).toBe("recessão");
    expect(economyPatch.annualTaxDue).toBe(2500);
    expect(economyPatch.annualTaxPaid).toBe(false);
  });

  it("maps advanceDay blocked reasons to user feedback", () => {
    expect(getBlockedReasonFeedback(null)).toBeNull();
    expect(getBlockedReasonFeedback("BANKRUPT")?.markBankrupt).toBe(true);
    expect(getBlockedReasonFeedback("UNPAID_MONTHLY_EXPENSES")?.openMonthlyModal).toBe(true);
    expect(getBlockedReasonFeedback("OVERDUE_LOAN_INSTALLMENT")?.head).toMatch(/empréstimo/i);
    expect(getBlockedReasonFeedback("UNPAID_ANNUAL_TAX")?.head).toMatch(/anual/i);
    expect(getBlockedReasonFeedback("UNKNOWN_CODE")?.content).toContain("UNKNOWN_CODE");
  });

  it("hydrates legacy stores including company tier caps and tick events", () => {
    const save = makeSampleSave();
    const centralDraft = {
      dia: 1,
      proximaEconomia: 90,
      inicioGame: { nomeEmpresa: "Antiga" },
      faturamento: { faturamentoDiário: 0, faturamentoDiario: 0 },
      modalEconomiaGlobal: { estadoModal: false },
      edificiosBase: {
        terrenos: { quantidade: 0 },
        lojasP: { quantidade: 0 },
        lojasM: { quantidade: 0 },
        lojasG: { quantidade: 0 },
      },
      despesas: { despesasPagas: true, diaPagarDespesas: false, proximoPagamento: 30, valorDespesasMensais: 0 },
    };

    let ecoState: Record<string, unknown> = {
      saldo: 0,
      economiaGlobal: "estável",
      porteEmpresa: [
        {
          chave: "empreendimento_individual",
          nome: "Empreendimento Individual",
          qtdMaxSetores: 2,
          edificiosUnicosMax: 3,
          qtdMaxDiversificar: 3,
          totalMaxEdificios: 5,
          status: true,
        },
        {
          chave: "sociedade_limitada",
          nome: "Sociedade Limitada",
          qtdMaxSetores: 3,
          edificiosUnicosMax: 5,
          qtdMaxDiversificar: 5,
          totalMaxEdificios: 15,
          status: false,
        },
      ],
      centralEdificios: {
        classificacaoPorteEmpresa: "Empreendimento Individual",
        quantidadeUnicoMax: 3,
        quantidadeSetoresMax: 2,
        quantidadeDiversosEdificiosMax: 3,
        quantidadeEdificiosMax: 5,
      },
      despesasImpostoAnual: { impostoAnualPago: true },
    };

    applyAuthoritativeSaveToLegacyStores(
      save,
      {
        updateCentralStore: (updater) => updater(centralDraft),
        setEconomiaSetores: (updater) => {
          ecoState = updater(ecoState);
        },
      },
      {
        stage2RefundCents: "0",
        macroEconomyChanged: true,
        deliveredMarketBuys: 0,
        settledMarketSells: 0,
        completedProductionJobs: 0,
        productionOverflows: [],
        settledSalesJobs: 0,
        dailyRevenueCents: "150050",
        creditLimitsReviewed: 0,
      }
    );

    expect(centralDraft.dia).toBe(30);
    expect(centralDraft.proximaEconomia).toBe(60);
    expect(centralDraft.inicioGame.nomeEmpresa).toBe("Domo Web SA");
    expect(centralDraft.faturamento.faturamentoDiário).toBe(1500.5);
    expect(centralDraft.modalEconomiaGlobal.estadoModal).toBe(true);
    expect(centralDraft.edificiosBase.terrenos.quantidade).toBe(2);
    expect(centralDraft.edificiosBase.lojasP.quantidade).toBe(1);
    expect(centralDraft.despesas.despesasPagas).toBe(false);
    expect(centralDraft.despesas.diaPagarDespesas).toBe(true);
    expect(centralDraft.despesas.proximoPagamento).toBe(0);
    expect(centralDraft.despesas.valorDespesasMensais).toBe(7500);

    expect(ecoState.saldo).toBe(100000);
    expect(ecoState.patrimonio).toBe(40000);
    expect(ecoState.economiaGlobal).toBe("declínio");
    expect((ecoState.imposto as { impostoMensal: number }).impostoMensal).toBe(7500);
    expect((ecoState.despesasEmprestimo as { despesasPagas: boolean }).despesasPagas).toBe(true);
    expect((ecoState.centralEdificios as { classificacaoPorteEmpresa: string }).classificacaoPorteEmpresa).toBe(
      "Sociedade Limitada"
    );
    expect((ecoState.centralEdificios as { quantidadeEdificiosMax: number }).quantidadeEdificiosMax).toBe(15);
    expect((ecoState.porteEmpresa as Array<{ status: boolean }>).map((t) => t.status)).toEqual([
      true,
      true,
    ]);
  });
});
