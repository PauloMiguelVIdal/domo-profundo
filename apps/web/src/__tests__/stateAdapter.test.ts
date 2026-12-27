import { describe, expect, it } from "vitest";
import {
  BANKS_CATALOG,
  calculateSectorPatrimonioCents,
  LICENSES_CATALOG,
  PRODUCTION_RECIPES_CATALOG,
  PRODUCTS_CATALOG,
  SALES_FORMULAS_CATALOG,
} from "@domo/game-engine";
import {
  applyAuthoritativeSaveToLegacyStores,
  buildCentralStorePatchFromSave,
  buildEconomyContextPatchFromSave,
  buildLegacyInventoryFromSave,
  buildLegacyMarketTransactionsFromSave,
  buildLegacyProductionQueueFromSave,
  buildLegacySalesContractsByBuildingFromSave,
  buildLegacySellQueueFromSave,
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
    expect(economyPatch.sectors.agricultura.patrimonio).toBe(
      Number(calculateSectorPatrimonioCents({ buildings: { silo: 1 } }, "agricultura")) / 100
    );
    expect(economyPatch.sectors.tecnologia.patrimonio).toBe(0);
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

  it("hydrates inventory, market orders, buildings, licenses, and banking while preserving card visuals", () => {
    const bank = BANKS_CATALOG[0]!;
    const card = bank.cards[0]!;
    const sectorLicense = LICENSES_CATALOG.find(
      (l) => l.kind === "sector" && l.sector === "agricultura"
    )!;
    const sectorLicenseIdx = sectorLicense.legacySectorIndex ?? 0;
    const product = PRODUCTS_CATALOG.find((p) => p.id === "semente_milho")!;

    const save = makeSampleSave();
    save.state.unlockedLicenses = [sectorLicense.id];
    save.state.buildings = { silo: 2 };
    save.state.inventory = { [product.id]: 15 };
    save.state.marketOrders = [
      {
        id: "ord-1",
        side: "buy",
        productId: product.id,
        quantity: 5,
        totalCents: "25000",
        remainingDays: 10,
        createdAtDay: 30,
      },
    ];
    save.state.bankContracts = [
      {
        id: "bc-server-1",
        bankId: bank.id,
        cardId: card.id,
        creditTier: card.creditTier,
        interestTier: card.interestTier,
        investmentTier: card.investmentTier,
        creditLimitCents: "1200000",
        availableLimitCents: "800000",
        startDay: 30,
        endDay: 210,
        lastLimitReviewDay: 30,
      },
    ];
    save.state.loans = [
      {
        id: "loan-1",
        contractId: "bc-server-1",
        principalCents: "400000",
        totalWithInterestCents: "460000",
        remainingCents: "460000",
        installmentCents: "153334",
        totalInstallments: 3,
        currentInstallment: 1,
        nextDueDay: 60,
        startDay: 30,
        isPaid: false,
      },
    ];
    save.state.investments = [
      {
        id: "inv-1",
        contractId: "bc-server-1",
        type: "pos",
        amountCents: "500000",
        monthlyRateBps: 300,
        startDay: 30,
        maturityDay: null,
        isRedeemed: false,
      },
    ];

    expect(buildLegacyInventoryFromSave(save)).toEqual({ [product.legacyId]: 15 });
    expect(buildLegacyMarketTransactionsFromSave(save)).toEqual([
      {
        id: "ord-1",
        tipo: "buy",
        produtoId: product.legacyId,
        quantidade: 5,
        valorTotal: 250,
        diasRestantes: 10,
      },
    ]);

    const centralDraft = {
      dia: 1,
      edificiosBase: {
        terrenos: { quantidade: 0 },
        lojasP: { quantidade: 0 },
        lojasM: { quantidade: 0 },
        lojasG: { quantidade: 0 },
      },
      edificiosFinais: {
        agricultura: {
          edificios: Array.from({ length: 10 }, () => ({
            quantidade: 0,
            licençaLiberado: { liberado: false },
          })),
        },
      },
      licençasStatus: {
        agricultura: Array.from({ length: sectorLicenseIdx + 1 }, () => ({ status: false })),
      },
      despesas: { despesasPagas: true },
    };

    let ecoState: Record<string, unknown> = {
      idContrato: 0,
      contratosBancos: [
        {
          serverContractId: "bc-server-1",
          bancoId: bank.legacyId,
          cartaoId: card.legacyId,
          cor1: "#111111",
          cor2: "#222222",
          design: "custom-gold",
        },
      ],
      carteira: { carteiraAtual: [] },
    };

    applyAuthoritativeSaveToLegacyStores(save, {
      updateCentralStore: (updater) => updater(centralDraft),
      setEconomiaSetores: (updater) => {
        ecoState = updater(ecoState);
      },
    });

    expect(centralDraft.licençasStatus.agricultura[sectorLicenseIdx]?.status).toBe(true);
    expect(centralDraft.edificiosFinais.agricultura.edificios[5]?.quantidade).toBe(2);
    expect(
      (ecoState.carteira as { carteiraAtual: Array<Array<{ nome: string; quantidade: number }>> })
        .carteiraAtual[0]
    ).toEqual([{ nome: "Silo", quantidade: 2 }]);

    const contracts = ecoState.contratosBancos as Array<Record<string, unknown>>;
    expect(contracts).toHaveLength(1);
    expect(contracts[0]?.design).toBe("custom-gold");
    expect(contracts[0]?.cor1).toBe("#111111");
    expect(contracts[0]?.limiteEmprestimo).toBe(12000);
    expect((ecoState.availableLoans as Record<number, number>)[0]).toBe(8000);
    expect((ecoState.activeLoans as Record<number, { serverLoanId: string }>)[0]?.serverLoanId).toBe(
      "loan-1"
    );
    expect((ecoState.activeInvestments as Array<{ serverInvestmentId: string }>)[0]?.serverInvestmentId).toBe(
      "inv-1"
    );
  });

  it("maps production jobs, sales contracts, and sales jobs to legacy shapes", () => {
    const recipe = PRODUCTION_RECIPES_CATALOG[0]!;
    const formula = SALES_FORMULAS_CATALOG[0]!;
    const product = PRODUCTS_CATALOG.find((p) => p.id === formula.productId)!;

    const save = makeSampleSave();
    save.state.productionJobs = [
      {
        id: "pj-1",
        buildingId: recipe.buildingId,
        recipeId: recipe.id,
        batches: 2,
        remainingDays: 3,
        outputs: { [product.id]: 10 },
      },
    ];
    save.state.salesContracts = [
      {
        id: "sc-1",
        buildingId: formula.buildingId,
        formulaId: formula.id,
        productId: product.id,
        quantity: 4,
        totalCents: "300000",
        durationDays: 12,
        expiresAtDay: 45,
      },
    ];
    save.state.salesJobs = [
      {
        id: "sj-1",
        contractId: "sc-1",
        buildingId: formula.buildingId,
        formulaId: formula.id,
        productId: product.id,
        quantity: 4,
        totalCents: "300000",
        remainingDays: 12,
      },
    ];

    const prodQueue = buildLegacyProductionQueueFromSave(save);
    expect(prodQueue).toEqual([
      {
        id: "pj-1",
        formulaId: recipe.legacyId,
        nome: recipe.name,
        diasRestantes: 3,
        quantidade: 2,
        status: "ativa",
        output: { [product.legacyId]: 10 },
      },
    ]);

    const contractsByBuilding = buildLegacySalesContractsByBuildingFromSave(save);
    const bucket = Object.values(contractsByBuilding)[0]!;
    expect(bucket.validadeAte).toBe(45);
    expect(bucket.contratos[0]).toMatchObject({
      id: "sc-1",
      serverContractId: "sc-1",
      formulaId: formula.legacyId,
      productId: product.legacyId,
      quantidade: 4,
      valorTotal: 3000,
      prazoDias: 12,
    });

    const sellQueue = buildLegacySellQueueFromSave(save);
    expect(sellQueue).toEqual([
      {
        id: "sj-1",
        contractId: "sc-1",
        formulaId: formula.legacyId,
        produto: product.legacyId,
        produtoId: product.legacyId,
        quantidade: 4,
        valorTotal: 3000,
        diasRestantes: 12,
        duracaoInicial: 12,
        tipo: "venda",
      },
    ]);
  });

  it("hydrates global index-0 licenses and resets licenses, buildings, fimGame, and sector patrimonio on fresh save", () => {
    const globalLicense = LICENSES_CATALOG.find(
      (l) => l.kind === "global" && l.sector === "agricultura"
    )!;
    const sectorLicense = LICENSES_CATALOG.find(
      (l) => l.kind === "sector" && l.sector === "agricultura"
    )!;
    const sectorLicenseIdx = sectorLicense.legacySectorIndex ?? 1;

    const advancedSave = makeSampleSave({
      state: {
        ...makeSampleSave().state,
        isBankrupt: true,
        globalEconomy: "declinio",
        buildings: { silo: 2 },
        unlockedLicenses: [globalLicense.id, sectorLicense.id],
      },
    });

    const centralDraft = {
      dia: 1,
      fimGame: false,
      economiaGlobal: "estável",
      edificiosBase: {
        terrenos: { quantidade: 0 },
        lojasP: { quantidade: 0 },
        lojasM: { quantidade: 0 },
        lojasG: { quantidade: 0 },
      },
      edificiosFinais: {
        agricultura: {
          edificios: Array.from({ length: 10 }, () => ({
            quantidade: 0,
            licençaLiberado: { liberado: false },
          })),
        },
      },
      licençasStatus: {
        agricultura: Array.from({ length: sectorLicenseIdx + 1 }, () => ({ status: false })),
      },
      despesas: { despesasPagas: true },
    };

    let ecoState: Record<string, unknown> = {
      carteira: { carteiraAtual: [] },
      centralEdificios: {},
    };

    // 1. Hydrate advanced save
    applyAuthoritativeSaveToLegacyStores(advancedSave, {
      updateCentralStore: (updater) => updater(centralDraft),
      setEconomiaSetores: (updater) => {
        ecoState = updater(ecoState);
      },
    });

    const expectedSiloPat =
      Number(calculateSectorPatrimonioCents({ buildings: { silo: 2 } }, "agricultura")) / 100;

    expect(centralDraft.fimGame).toBe(true);
    expect(ecoState.stage2Converted).toBe(false);
    expect(centralDraft.economiaGlobal).toBe("declínio");
    expect(centralDraft.licençasStatus.agricultura[0]?.status).toBe(true);
    expect(centralDraft.licençasStatus.agricultura[sectorLicenseIdx]?.status).toBe(true);
    expect(centralDraft.edificiosFinais.agricultura.edificios[0]?.licençaLiberado.liberado).toBe(
      true
    );
    expect(centralDraft.edificiosFinais.agricultura.edificios[5]?.quantidade).toBe(2);

    const ecoCentralEd = ecoState.centralEdificios as Record<string, number>;
    expect(ecoCentralEd.quantidadeEdificiosAtual).toBe(2);
    expect(ecoCentralEd.quantidadeDiversosEdificiosAtual).toBe(1);
    expect(ecoCentralEd.QuantidadeEdifíciosAtual).toBeUndefined();
    expect(ecoCentralEd.QuantidadeDiversosEdificiosAtual).toBeUndefined();

    const ecoAgri = ecoState.agricultura as { economiaSetor: { patrimonio: number } };
    const ecoTech = ecoState.tecnologia as { economiaSetor: { patrimonio: number } };
    expect(ecoAgri.economiaSetor.patrimonio).toBe(expectedSiloPat);
    expect(ecoAgri.economiaSetor.patrimonio).toBeGreaterThan(0);
    expect(ecoTech.economiaSetor.patrimonio).toBe(0);

    // 2. Switch to fresh save (Novo Jogo) — no leaked licenses, buildings, fimGame, or patrimonio
    const freshSave = makeSampleSave({
      id: "save-fresh",
      version: 1,
      patrimonioCents: "0",
      state: {
        ...makeSampleSave().state,
        day: 270,
        stage2Converted: true,
        isBankrupt: false,
        globalEconomy: "estavel",
        buildings: {},
        unlockedLicenses: [],
      },
    });

    applyAuthoritativeSaveToLegacyStores(freshSave, {
      updateCentralStore: (updater) => updater(centralDraft),
      setEconomiaSetores: (updater) => {
        ecoState = updater(ecoState);
      },
    });

    expect(centralDraft.fimGame).toBe(false);
    expect(ecoState.stage2Converted).toBe(true);
    expect(centralDraft.economiaGlobal).toBe("estável");
    expect(centralDraft.licençasStatus.agricultura.every((s) => s.status === false)).toBe(true);
    expect(
      centralDraft.edificiosFinais.agricultura.edificios.every(
        (e) => e.quantidade === 0 && e.licençaLiberado.liberado === false
      )
    ).toBe(true);

    const freshCentralEd = ecoState.centralEdificios as Record<string, number>;
    expect(freshCentralEd.quantidadeEdificiosAtual).toBe(0);
    expect(freshCentralEd.quantidadeDiversosEdificiosAtual).toBe(0);
    expect(
      (ecoState.agricultura as { economiaSetor: { patrimonio: number } }).economiaSetor.patrimonio
    ).toBe(0);
  });
});
