import { SECTOR_CODES, type BaseBuildingId, type EconomyState, type SectorCode } from "@domo/contracts";
import type { GameSaveDto } from "../services/gameApi";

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

export interface CentralStorePatch {
  dia: number;
  baseBuildingQuantities: Record<BaseBuildingId, number>;
  monthlyExpensesDue: number;
  monthlyExpensesPaid: boolean;
}

export function buildCentralStorePatchFromSave(save: GameSaveDto): CentralStorePatch {
  return {
    dia: save.state.day,
    baseBuildingQuantities: {
      terrenos: save.state.baseBuildings.terrenos,
      lojasP: save.state.baseBuildings.lojasP,
      lojasM: save.state.baseBuildings.lojasM,
      lojasG: save.state.baseBuildings.lojasG,
    },
    monthlyExpensesDue: centsStringToReais(save.state.monthlyExpensesDueCents),
    monthlyExpensesPaid: save.state.monthlyExpensesPaid,
  };
}

export interface EconomyContextPatch {
  saldo: number;
  fimGame: boolean;
  economiaGlobal: string;
  patrimonio: number;
  patrimonioGlobal: number;
  companyTierKey: string;
  annualTaxDue: number;
  annualTaxPaid: boolean;
  sectors: Record<
    SectorCode,
    {
      estadoAtual: string;
      valorImpostoAnualAtual: number;
    }
  >;
}

export function buildEconomyContextPatchFromSave(save: GameSaveDto): EconomyContextPatch {
  const patrimonio = centsStringToReais(save.patrimonioCents);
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
    annualTaxDue: centsStringToReais(save.state.annualTaxDueCents),
    annualTaxPaid: save.state.annualTaxPaid,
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
  despesasImpostoAnual?: {
    diaPagarImpostoAnual?: boolean;
    impostoAnualPago?: boolean;
    proximoPagamento?: string;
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
  edificiosBase: Record<BaseBuildingId, { quantidade: number }>;
  despesas: {
    despesasPagas: boolean;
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
  deps: LegacyHydrationDeps
): void {
  const centralPatch = buildCentralStorePatchFromSave(save);
  const economyPatch = buildEconomyContextPatchFromSave(save);

  deps.updateCentralStore((draft) => {
    draft.dia = centralPatch.dia;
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
      draft.despesas.valorDespesasMensais = centralPatch.monthlyExpensesDue;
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
      despesasImpostoAnual: {
        ...prev.despesasImpostoAnual,
        impostoAnualPago: economyPatch.annualTaxPaid,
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
