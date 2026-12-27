import { SECTOR_CODES, type BaseBuildingId, type EconomyState, type SectorCode } from "@domo/contracts";
import { calculateSectorPatrimonioCents } from "@domo/game-engine";
import type { AdvanceDayEventsDto, GameSaveDto } from "../services/gameApi";
import {
  findBankAndCardByCanonical,
  getBuildingLegacyLocation,
  getLicenseByCanonicalId,
  getProductionRecipeByCanonicalId,
  getSalesFormulaByCanonicalId,
  toLegacyBuildingName,
  toLegacyProductId,
  toLegacyRecipeId,
  toLegacySalesFormulaId,
} from "./catalogBridge";

// Legacy carteira.carteiraAtual order (comercio is index 2, industria is index 3)
export const LEGACY_CARTEIRA_SECTOR_ORDER: readonly SectorCode[] = Object.freeze([
  "agricultura",
  "tecnologia",
  "comercio",
  "industria",
  "imobiliario",
  "energia",
]);

const LEGACY_ECONOMY_LABELS: Readonly<Record<EconomyState, string>> = Object.freeze({
  recessao: "recessão",
  declinio: "declínio",
  estavel: "estável",
  progressiva: "progressiva",
  aquecida: "aquecida",
});

export function centsStringToReais(cents: string): number {
  return Number(BigInt(cents)) / 100;
}

export function mapEconomyStateToLegacyLabel(state: EconomyState): string {
  return LEGACY_ECONOMY_LABELS[state] ?? "estável";
}

export interface BlockedReasonFeedback {
  head: string;
  content: string;
  openMonthlyModal?: boolean;
  markBankrupt?: boolean;
}

export function getBlockedReasonFeedback(
  blockedReason: string | null
): BlockedReasonFeedback | null {
  if (!blockedReason) return null;
  switch (blockedReason) {
    case "BANKRUPT":
      return {
        head: "Falência",
        content: "Seu saldo está negativo. Declare falência para reiniciar.",
        markBankrupt: true,
      };
    case "UNPAID_MONTHLY_EXPENSES":
      return {
        head: "Despesas mensais pendentes",
        content: "Pague as despesas mensais antes de avançar para o próximo dia.",
        openMonthlyModal: true,
      };
    case "OVERDUE_LOAN_INSTALLMENT":
      return {
        head: "Empréstimo em atraso",
        content: "Quite a parcela vencida do empréstimo no banco antes de avançar.",
      };
    case "UNPAID_ANNUAL_TAX":
      return {
        head: "Imposto anual pendente",
        content: "Pague o imposto anual sobre patrimônio antes de avançar.",
      };
    default:
      return {
        head: "Avanço bloqueado",
        content: `Não foi possível avançar o dia (${blockedReason}).`,
      };
  }
}

export interface LegacyMarketTransaction {
  id: string;
  tipo: "buy" | "sell";
  produtoId: string;
  quantidade: number;
  valorTotal: number;
  diasRestantes: number;
}

export function buildLegacyInventoryFromSave(save: GameSaveDto): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [canonicalId, qty] of Object.entries(save.state.inventory)) {
    if (qty <= 0) continue;
    out[toLegacyProductId(canonicalId)] = qty;
  }
  return out;
}

export function buildLegacyMarketTransactionsFromSave(
  save: GameSaveDto
): LegacyMarketTransaction[] {
  return save.state.marketOrders.map((o) => ({
    id: o.id,
    tipo: o.side,
    produtoId: toLegacyProductId(o.productId),
    quantidade: o.quantity,
    valorTotal: centsStringToReais(o.totalCents),
    diasRestantes: o.remainingDays,
  }));
}

export interface LegacyProductionJob {
  id: string;
  formulaId: string;
  nome: string;
  diasRestantes: number;
  quantidade: number;
  status: "ativa";
  output: Record<string, number>;
}

export function buildLegacyProductionQueueFromSave(save: GameSaveDto): LegacyProductionJob[] {
  return save.state.productionJobs.map((j) => {
    const recipe = getProductionRecipeByCanonicalId(j.recipeId);
    const output: Record<string, number> = {};
    for (const [canonicalProductId, qty] of Object.entries(j.outputs)) {
      output[toLegacyProductId(canonicalProductId)] = qty;
    }
    return {
      id: j.id,
      formulaId: toLegacyRecipeId(j.recipeId),
      nome: recipe?.name ?? j.recipeId,
      diasRestantes: j.remainingDays,
      quantidade: j.batches,
      status: "ativa",
      output,
    };
  });
}

export interface LegacySalesContract {
  id: string;
  serverContractId: string;
  formulaId: string;
  productId: string;
  quantidade: number;
  valorTotal: number;
  prazoDias: number;
  margemAplicada: number;
}

export function buildLegacySalesContractsByBuildingFromSave(
  save: GameSaveDto
): Record<string, { contratos: LegacySalesContract[]; validadeAte: number }> {
  const grouped: Record<string, { contratos: LegacySalesContract[]; validadeAte: number }> = {};

  for (const c of save.state.salesContracts) {
    const legacyBuildingName = toLegacyBuildingName(c.buildingId);
    const formula = getSalesFormulaByCanonicalId(c.formulaId);
    if (!grouped[legacyBuildingName]) {
      grouped[legacyBuildingName] = { contratos: [], validadeAte: c.expiresAtDay };
    }
    const bucket = grouped[legacyBuildingName]!;
    bucket.contratos.push({
      id: c.id,
      serverContractId: c.id,
      formulaId: toLegacySalesFormulaId(c.formulaId),
      productId: toLegacyProductId(c.productId),
      quantidade: c.quantity,
      valorTotal: centsStringToReais(c.totalCents),
      prazoDias: c.durationDays,
      margemAplicada: formula?.baseMarginPct ?? 0,
    });
    if (c.expiresAtDay > bucket.validadeAte) {
      bucket.validadeAte = c.expiresAtDay;
    }
  }

  return grouped;
}

export interface LegacySellJob {
  id: string;
  contractId: string;
  formulaId: string;
  produto: string;
  produtoId: string;
  quantidade: number;
  valorTotal: number;
  diasRestantes: number;
  duracaoInicial: number;
  tipo: "venda";
}

export function buildLegacySellQueueFromSave(save: GameSaveDto): LegacySellJob[] {
  return save.state.salesJobs.map((j) => {
    const legacyProductId = toLegacyProductId(j.productId);
    return {
      id: j.id,
      contractId: j.contractId,
      formulaId: toLegacySalesFormulaId(j.formulaId),
      produto: legacyProductId,
      produtoId: legacyProductId,
      quantidade: j.quantity,
      valorTotal: centsStringToReais(j.totalCents),
      diasRestantes: j.remainingDays,
      duracaoInicial: j.remainingDays,
      tipo: "venda",
    };
  });
}

export interface CentralStorePatch {
  dia: number;
  companyName: string;
  baseBuildingQuantities: Record<BaseBuildingId, number>;
  monthlyExpensesDue: number;
  monthlyExpensesPaid: boolean;
  diaPagarDespesas: boolean;
  proximoPagamentoMensal: number;
  proximaEconomia: number;
}

export function buildCentralStorePatchFromSave(save: GameSaveDto): CentralStorePatch {
  const day = save.state.day;
  const monthlyDueBig = BigInt(save.state.monthlyExpensesDueCents);
  return {
    dia: day,
    companyName: save.state.companyName,
    baseBuildingQuantities: {
      terrenos: save.state.baseBuildings.terrenos,
      lojasP: save.state.baseBuildings.lojasP,
      lojasM: save.state.baseBuildings.lojasM,
      lojasG: save.state.baseBuildings.lojasG,
    },
    monthlyExpensesDue: centsStringToReais(save.state.monthlyExpensesDueCents),
    monthlyExpensesPaid: save.state.monthlyExpensesPaid,
    diaPagarDespesas: day % 30 === 0 && !save.state.monthlyExpensesPaid && monthlyDueBig > 0n,
    proximoPagamentoMensal: day % 30 === 0 ? 0 : 30 - (day % 30),
    proximaEconomia: day % 90 === 0 ? 0 : 90 - (day % 90),
  };
}

export interface EconomyContextPatch {
  saldo: number;
  fimGame: boolean;
  stage2Converted: boolean;
  economiaGlobal: string;
  patrimonio: number;
  patrimonioGlobal: number;
  companyTierKey: string;
  monthlyExpensesDue: number;
  annualTaxDue: number;
  annualTaxPaid: boolean;
  diaPagarImpostoAnual: boolean;
  proximoPagamentoAnual: number;
  hasOverdueLoan: boolean;
  sectors: Record<
    SectorCode,
    {
      estadoAtual: string;
      valorImpostoAnualAtual: number;
      patrimonio: number;
    }
  >;
}

export function buildEconomyContextPatchFromSave(save: GameSaveDto): EconomyContextPatch {
  const day = save.state.day;
  const patrimonio = centsStringToReais(save.patrimonioCents);
  const annualDueBig = BigInt(save.state.annualTaxDueCents);
  const sectors = {} as EconomyContextPatch["sectors"];
  for (const sector of SECTOR_CODES) {
    const s = save.state.sectors[sector];
    const sectorPatrimonioCents = calculateSectorPatrimonioCents(
      { buildings: save.state.buildings },
      sector
    );
    sectors[sector] = {
      estadoAtual: mapEconomyStateToLegacyLabel(s.economyState),
      valorImpostoAnualAtual: centsStringToReais(s.accruedAnnualTaxCents),
      patrimonio: centsStringToReais(sectorPatrimonioCents.toString()),
    };
  }

  return {
    saldo: centsStringToReais(save.state.balanceCents),
    fimGame: save.state.isBankrupt,
    stage2Converted: save.state.stage2Converted,
    economiaGlobal: mapEconomyStateToLegacyLabel(save.state.globalEconomy),
    patrimonio,
    patrimonioGlobal: patrimonio,
    companyTierKey: save.state.companyTierKey,
    monthlyExpensesDue: centsStringToReais(save.state.monthlyExpensesDueCents),
    annualTaxDue: centsStringToReais(save.state.annualTaxDueCents),
    annualTaxPaid: save.state.annualTaxPaid,
    diaPagarImpostoAnual:
      day >= 270 && day % 360 === 0 && !save.state.annualTaxPaid && annualDueBig > 0n,
    proximoPagamentoAnual: day % 360 === 0 ? 0 : 360 - (day % 360),
    hasOverdueLoan: save.state.loans.some((l) => !l.isPaid && day >= l.nextDueDay),
    sectors,
  };
}

interface LegacyTierEntry {
  chave?: string;
  nome?: string;
  qtdMaxSetores?: number;
  edificiosUnicosMax?: number;
  qtdMaxDiversificar?: number;
  totalMaxEdificios?: number;
  status?: boolean;
}

interface LegacyBankContract {
  serverContractId?: string;
  bancoId?: number | string;
  bancoNome?: string;
  bancoCor?: string;
  design?: string;
  cor1?: string;
  cor2?: string;
  cor3?: string;
  cor4?: string;
  cartaoId?: number | string;
  cartaoNome?: string;
  numeroCard?: string;
  relacionamento?: number;
  juros?: string;
  emprestimo?: string;
  investimento?: string;
  limiteEmprestimo?: number;
  cashback?: { tipo: string; setor: string | null };
  dataInicio?: number;
  dataFim?: number;
}

interface LegacyEconomyState {
  saldo?: number;
  fimGame?: boolean;
  stage2Converted?: boolean;
  economiaGlobal?: string;
  valorImpostoAnual?: number;
  patrimonio?: number;
  patrimonioGlobal?: number;
  idContrato?: number;
  contratosBancos?: Array<LegacyBankContract | null>;
  activeLoans?: Record<string | number, unknown>;
  availableLoans?: Record<string | number, number>;
  activeInvestments?: Array<Record<string, unknown>>;
  carteira?: {
    carteiraAtual?: Array<Array<{ nome: string; quantidade: number }>>;
    [key: string]: unknown;
  };
  imposto?: Record<string, unknown>;
  despesasEmprestimo?: Record<string, unknown>;
  despesasImpostoAnual?: {
    diaPagarImpostoAnual?: boolean;
    impostoAnualPago?: boolean;
    proximoPagamento?: string | number;
  };
  centralEdificios?: {
    classificacaoPorteEmpresa?: string;
    quantidadeUnicoMax?: number;
    quantidadeSetoresMax?: number;
    quantidadeDiversosEdificiosMax?: number;
    quantidadeEdificiosMax?: number;
    quantidadeSetoresAtual?: number;
    quantidadeEdificiosAtual?: number;
    quantidadeDiversosEdificiosAtual?: number;
  };
  porteEmpresa?: LegacyTierEntry[];
  [sector: string]: unknown;
}

interface LegacyCentralDraft {
  dia: number;
  fimGame?: boolean;
  economiaGlobal?: string;
  proximaEconomia?: number;
  inicioGame?: {
    nomeEmpresa?: string;
    [key: string]: unknown;
  };
  faturamento?: {
    faturamentoDiário?: number;
    faturamentoDiario?: number;
    [key: string]: unknown;
  };
  modalEconomiaGlobal?: {
    estadoModal?: boolean;
    [key: string]: unknown;
  };
  edificiosBase: Record<BaseBuildingId, { quantidade: number }>;
  edificiosFinais?: Record<
    string,
    {
      edificios?: Array<{
        quantidade: number;
        licençaLiberado?: { liberado: boolean };
        [key: string]: unknown;
      }>;
    }
  >;
  licençasStatus?: Record<string, Array<{ status: boolean }>>;
  despesas: {
    despesasPagas: boolean;
    diaPagarDespesas?: boolean;
    proximoPagamento?: number | string;
    valorDespesasMensais?: number;
    [key: string]: unknown;
  };
}

export interface LegacyHydrationDeps {
  updateCentralStore: (updater: (draft: LegacyCentralDraft) => void) => void;
  setEconomiaSetores: (updater: (prev: LegacyEconomyState) => LegacyEconomyState) => void;
}

export interface HydrationExtras {
  cardVisuals?: Partial<LegacyBankContract>;
  cardVisualsKey?: { bankId: number; cardId: number };
}

/**
 * Hydrates legacy Zustand/Context stores from an authoritative backend GameSaveDto
 * while keeping existing UI components intact during incremental Phase 5 migration.
 */
export function applyAuthoritativeSaveToLegacyStores(
  save: GameSaveDto,
  deps: LegacyHydrationDeps,
  tickEvents?: AdvanceDayEventsDto,
  extras?: HydrationExtras
): void {
  const centralPatch = buildCentralStorePatchFromSave(save);
  const economyPatch = buildEconomyContextPatchFromSave(save);

  deps.updateCentralStore((draft) => {
    draft.dia = centralPatch.dia;
    draft.fimGame = economyPatch.fimGame;
    draft.economiaGlobal = economyPatch.economiaGlobal;
    draft.proximaEconomia = centralPatch.proximaEconomia;
    if (draft.inicioGame) {
      draft.inicioGame.nomeEmpresa = centralPatch.companyName;
    }
    if (draft.edificiosBase?.terrenos) {
      draft.edificiosBase.terrenos.quantidade = centralPatch.baseBuildingQuantities.terrenos;
    }
    if (draft.edificiosBase?.lojasP) {
      draft.edificiosBase.lojasP.quantidade = centralPatch.baseBuildingQuantities.lojasP;
    }
    if (draft.edificiosBase?.lojasM) {
      draft.edificiosBase.lojasM.quantidade = centralPatch.baseBuildingQuantities.lojasM;
    }
    if (draft.edificiosBase?.lojasG) {
      draft.edificiosBase.lojasG.quantidade = centralPatch.baseBuildingQuantities.lojasG;
    }

    // Reset and hydrate final building quantities and license unlock flags
    if (draft.edificiosFinais) {
      for (const sector of SECTOR_CODES) {
        const list = draft.edificiosFinais[sector]?.edificios;
        if (!Array.isArray(list)) continue;
        for (const entry of list) {
          if (!entry) continue;
          entry.quantidade = 0;
          if (entry.licençaLiberado) entry.licençaLiberado.liberado = false;
        }
      }

      for (const [buildingId, qty] of Object.entries(save.state.buildings)) {
        if (qty <= 0) continue;
        const loc = getBuildingLegacyLocation(buildingId);
        if (!loc) continue;
        const entry = draft.edificiosFinais[loc.sector]?.edificios?.[loc.legacySectorIndex];
        if (entry) entry.quantidade = qty;
      }
    }

    if (draft.licençasStatus) {
      for (const sector of SECTOR_CODES) {
        const statusList = draft.licençasStatus[sector];
        if (!Array.isArray(statusList)) continue;
        for (const statusEntry of statusList) {
          if (statusEntry) statusEntry.status = false;
        }
      }
    }

    for (const licenseId of save.state.unlockedLicenses) {
      const lic = getLicenseByCanonicalId(licenseId);
      if (!lic) continue;
      if (lic.legacySectorIndex !== null) {
        const statusEntry = draft.licençasStatus?.[lic.sector]?.[lic.legacySectorIndex];
        if (statusEntry) statusEntry.status = true;
      }
      if (draft.edificiosFinais) {
        for (const buildingId of lic.unlockedBuildingIds) {
          const loc = getBuildingLegacyLocation(buildingId);
          if (!loc) continue;
          const entry = draft.edificiosFinais[loc.sector]?.edificios?.[loc.legacySectorIndex];
          if (entry?.licençaLiberado) entry.licençaLiberado.liberado = true;
        }
      }
    }

    if (draft.despesas) {
      draft.despesas.despesasPagas = centralPatch.monthlyExpensesPaid;
      draft.despesas.diaPagarDespesas = centralPatch.diaPagarDespesas;
      draft.despesas.proximoPagamento = centralPatch.proximoPagamentoMensal;
      draft.despesas.valorDespesasMensais = centralPatch.monthlyExpensesDue;
    }
    if (tickEvents) {
      const dailyRev = centsStringToReais(tickEvents.dailyRevenueCents);
      if (draft.faturamento) {
        draft.faturamento.faturamentoDiário = dailyRev;
        draft.faturamento.faturamentoDiario = dailyRev;
      }
      if (tickEvents.macroEconomyChanged && draft.modalEconomiaGlobal) {
        draft.modalEconomiaGlobal.estadoModal = true;
      }
    }
  });

  deps.setEconomiaSetores((prev) => {
    // Rebuild carteira.carteiraAtual in legacy sector order
    const carteiraAtual: Array<Array<{ nome: string; quantidade: number }>> =
      LEGACY_CARTEIRA_SECTOR_ORDER.map(() => []);
    let totalBuildings = 0;
    const distinctNames = new Set<string>();
    for (const [buildingId, qty] of Object.entries(save.state.buildings)) {
      if (qty <= 0) continue;
      const loc = getBuildingLegacyLocation(buildingId);
      if (!loc) continue;
      const sectorIdx = LEGACY_CARTEIRA_SECTOR_ORDER.indexOf(loc.sector);
      if (sectorIdx >= 0 && carteiraAtual[sectorIdx]) {
        carteiraAtual[sectorIdx].push({ nome: loc.legacyName, quantidade: qty });
        totalBuildings += qty;
        distinctNames.add(loc.legacyName);
      }
    }
    const activeSectorsCount = carteiraAtual.reduce((acc, arr) => acc + (arr.length > 0 ? 1 : 0), 0);

    // Rebuild banking contracts preserving existing card visual styles
    const prevContracts = Array.isArray(prev.contratosBancos)
      ? prev.contratosBancos.filter((c): c is LegacyBankContract => Boolean(c))
      : [];

    const nextContracts: LegacyBankContract[] = [];
    const nextAvailableLoans: Record<number, number> = {};
    const contractIndexByServerId = new Map<string, number>();

    save.state.bankContracts.forEach((c, idx) => {
      const resolved = findBankAndCardByCanonical(c.bankId, c.cardId);
      const legacyBankId = resolved?.bank.legacyId ?? c.bankId;
      const legacyCardId = resolved?.card.legacyId ?? c.cardId;

      const existingStyle = prevContracts.find(
        (pc) =>
          pc.serverContractId === c.id ||
          (pc.bancoId === legacyBankId && pc.cartaoId === legacyCardId)
      );
      const extraStyle =
        extras?.cardVisuals &&
        extras.cardVisualsKey?.bankId === legacyBankId &&
        extras.cardVisualsKey?.cardId === legacyCardId
          ? extras.cardVisuals
          : undefined;

      contractIndexByServerId.set(c.id, idx);
      nextAvailableLoans[idx] = centsStringToReais(c.availableLimitCents);

      nextContracts.push({
        design: "classic",
        cor1: "#2d1470",
        cor2: "#4C14A9",
        cor3: "#7B2FFF",
        cor4: "#934CFF",
        bancoCor: "#6411D9",
        numeroCard: "0000 0000 0000 0000",
        ...existingStyle,
        ...extraStyle,
        serverContractId: c.id,
        bancoId: legacyBankId,
        bancoNome: resolved?.bank.name ?? existingStyle?.bancoNome ?? c.bankId,
        cartaoId: legacyCardId,
        cartaoNome: resolved?.card.name ?? existingStyle?.cartaoNome ?? c.cardId,
        relacionamento: Math.max(0, c.endDay - c.startDay),
        juros: c.interestTier,
        emprestimo: c.creditTier,
        investimento: c.investmentTier,
        limiteEmprestimo: centsStringToReais(c.creditLimitCents),
        cashback: resolved?.card
          ? { tipo: resolved.card.cashbackType, setor: resolved.card.cashbackSector }
          : existingStyle?.cashback ?? { tipo: "nenhum", setor: null },
        dataInicio: c.startDay,
        dataFim: c.endDay,
      });
    });

    const nextActiveLoans: Record<number, Record<string, unknown>> = {};
    for (const loan of save.state.loans) {
      if (loan.isPaid) continue;
      const idx = contractIndexByServerId.get(loan.contractId);
      if (idx === undefined) continue;
      const principal = centsStringToReais(loan.principalCents);
      const totalWithInterest = centsStringToReais(loan.totalWithInterestCents);
      nextActiveLoans[idx] = {
        serverLoanId: loan.id,
        idBanco: idx,
        valorOriginal: principal,
        totalComJuros: totalWithInterest,
        jurosTotal: totalWithInterest - principal,
        parcelas: loan.totalInstallments,
        valorParcela: centsStringToReais(loan.installmentCents),
        parcelaAtual: loan.currentInstallment,
        saldoDevedor: centsStringToReais(loan.remainingCents),
        diaInicio: loan.startDay,
        proximoVencimento: loan.nextDueDay,
        dataFinal: loan.startDay + 30 * loan.totalInstallments,
      };
    }

    const nextActiveInvestments = save.state.investments
      .filter((inv) => !inv.isRedeemed)
      .map((inv) => ({
        id: inv.id,
        serverInvestmentId: inv.id,
        contractId: inv.contractId,
        type: inv.type,
        amount: centsStringToReais(inv.amountCents),
        days: inv.maturityDay !== null ? inv.maturityDay - inv.startDay : null,
        diaInicio: inv.startDay,
        diaVencimento: inv.maturityDay,
        periodosProcessados: 0,
      }));

    const prevIdContrato = prev.idContrato ?? 0;
    const nextIdContrato =
      prevIdContrato >= 0 && prevIdContrato < nextContracts.length ? prevIdContrato : 0;

    const next: LegacyEconomyState = {
      ...prev,
      saldo: economyPatch.saldo,
      fimGame: economyPatch.fimGame,
      stage2Converted: economyPatch.stage2Converted,
      economiaGlobal: economyPatch.economiaGlobal,
      patrimonio: economyPatch.patrimonio,
      patrimonioGlobal: economyPatch.patrimonioGlobal,
      valorImpostoAnual: economyPatch.annualTaxDue,
      idContrato: nextIdContrato,
      contratosBancos: nextContracts,
      activeLoans: nextActiveLoans,
      availableLoans: nextAvailableLoans,
      activeInvestments: nextActiveInvestments,
      carteira: {
        ...prev.carteira,
        carteiraAtual,
      },
      imposto: {
        ...prev.imposto,
        impostoMensal: economyPatch.monthlyExpensesDue,
      },
      despesasEmprestimo: {
        ...prev.despesasEmprestimo,
        despesasPagas: !economyPatch.hasOverdueLoan,
      },
      despesasImpostoAnual: {
        ...prev.despesasImpostoAnual,
        diaPagarImpostoAnual: economyPatch.diaPagarImpostoAnual,
        impostoAnualPago: economyPatch.annualTaxPaid,
        proximoPagamento: economyPatch.proximoPagamentoAnual,
      },
      centralEdificios: {
        ...prev.centralEdificios,
        quantidadeSetoresAtual: activeSectorsCount,
        quantidadeEdificiosAtual: totalBuildings,
        quantidadeDiversosEdificiosAtual: distinctNames.size,
      },
    };

    if (Array.isArray(prev.porteEmpresa)) {
      const targetIdx = prev.porteEmpresa.findIndex(
        (t) => t.chave === economyPatch.companyTierKey
      );
      if (targetIdx >= 0) {
        const nextPorte = prev.porteEmpresa.map((t, idx) => ({
          ...t,
          status: idx <= targetIdx,
        }));
        const activeTier = nextPorte[targetIdx];
        next.porteEmpresa = nextPorte;
        if (activeTier) {
          next.centralEdificios = {
            ...next.centralEdificios,
            classificacaoPorteEmpresa:
              activeTier.nome ?? prev.centralEdificios?.classificacaoPorteEmpresa,
            quantidadeUnicoMax:
              activeTier.edificiosUnicosMax ?? prev.centralEdificios?.quantidadeUnicoMax,
            quantidadeSetoresMax:
              activeTier.qtdMaxSetores ?? prev.centralEdificios?.quantidadeSetoresMax,
            quantidadeDiversosEdificiosMax:
              activeTier.qtdMaxDiversificar ??
              prev.centralEdificios?.quantidadeDiversosEdificiosMax,
            quantidadeEdificiosMax:
              activeTier.totalMaxEdificios ?? prev.centralEdificios?.quantidadeEdificiosMax,
          };
        }
      }
    }

    for (const sector of SECTOR_CODES) {
      const existingSector = (prev[sector] ?? {}) as {
        economiaSetor?: Record<string, unknown>;
      };
      next[sector] = {
        ...existingSector,
        economiaSetor: {
          ...existingSector.economiaSetor,
          estadoAtual: economyPatch.sectors[sector].estadoAtual,
          valorImpostoAnualAtual: economyPatch.sectors[sector].valorImpostoAnualAtual,
          patrimonio: economyPatch.sectors[sector].patrimonio,
        },
      };
    }

    return next;
  });
}
