import { SECTOR_CODES, type BaseBuildingId, type EconomyState, type SectorCode } from "@domo/contracts";
import type { AdvanceDayEventsDto, GameSaveDto } from "../services/gameApi";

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
    sectors[sector] = {
      estadoAtual: mapEconomyStateToLegacyLabel(s.economyState),
      valorImpostoAnualAtual: centsStringToReais(s.accruedAnnualTaxCents),
    };
  }

  return {
    saldo: centsStringToReais(save.state.balanceCents),
    fimGame: save.state.isBankrupt,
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

interface LegacyEconomyState {
  saldo?: number;
  fimGame?: boolean;
  economiaGlobal?: string;
  valorImpostoAnual?: number;
  patrimonio?: number;
  patrimonioGlobal?: number;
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
  };
  porteEmpresa?: LegacyTierEntry[];
  [sector: string]: unknown;
}

interface LegacyCentralDraft {
  dia: number;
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

/**
 * Hydrates legacy Zustand/Context stores from an authoritative backend GameSaveDto
 * while keeping existing UI components intact during incremental Phase 5 migration.
 */
export function applyAuthoritativeSaveToLegacyStores(
  save: GameSaveDto,
  deps: LegacyHydrationDeps,
  tickEvents?: AdvanceDayEventsDto
): void {
  const centralPatch = buildCentralStorePatchFromSave(save);
  const economyPatch = buildEconomyContextPatchFromSave(save);

  deps.updateCentralStore((draft) => {
    draft.dia = centralPatch.dia;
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
    const next: LegacyEconomyState = {
      ...prev,
      saldo: economyPatch.saldo,
      fimGame: economyPatch.fimGame,
      economiaGlobal: economyPatch.economiaGlobal,
      patrimonio: economyPatch.patrimonio,
      patrimonioGlobal: economyPatch.patrimonioGlobal,
      valorImpostoAnual: economyPatch.annualTaxDue,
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
            ...prev.centralEdificios,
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
        },
      };
    }

    return next;
  });
}
