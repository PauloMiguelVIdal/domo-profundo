import { SETOR_PALETA, type SetorId } from "../theme/setores";

export type NextEventTone = "info" | "warning" | "danger" | "accent";

export interface NextScheduledEvent {
  label: string;
  daysRemaining: number;
  tone: NextEventTone;
}

export interface ActiveEventInput {
  eventoAtivo?: boolean;
  title?: string;
  julgamento?: string;
  diaFinal?: number;
}

export interface ActiveLoanInput {
  proximoVencimento?: number;
}

export interface MarketTransactionInput {
  diasRestantes?: number;
}

export interface NextEventParams {
  dia: number;
  eventoAtual?: ActiveEventInput | null;
  activeLoans?: Record<string, ActiveLoanInput | null | undefined> | null;
  marketTransactions?: MarketTransactionInput[] | null;
}

export function selectNextScheduledEvent({
  dia,
  eventoAtual,
  activeLoans,
  marketTransactions,
}: NextEventParams): NextScheduledEvent {
  const safeDay = Number.isFinite(dia) && dia > 0 ? Math.floor(dia) : 1;

  if (
    eventoAtual?.eventoAtivo &&
    typeof eventoAtual.diaFinal === "number" &&
    eventoAtual.diaFinal >= safeDay
  ) {
    return {
      label: eventoAtual.title || eventoAtual.julgamento || "Evento ativo",
      daysRemaining: Math.max(0, eventoAtual.diaFinal - safeDay),
      tone: "accent",
    };
  }

  const candidates: NextScheduledEvent[] = [];

  const daysToExpenses = safeDay % 30 === 0 ? 0 : 30 - (safeDay % 30);
  candidates.push({
    label: "Despesas mensais",
    daysRemaining: daysToExpenses,
    tone: daysToExpenses <= 3 ? "warning" : "info",
  });

  const daysToCycle = safeDay % 90 === 0 ? 0 : 90 - (safeDay % 90);
  candidates.push({
    label: "Ciclo econômico",
    daysRemaining: daysToCycle,
    tone: "info",
  });

  if (activeLoans && typeof activeLoans === "object") {
    let minLoanDays: number | null = null;
    for (const loan of Object.values(activeLoans)) {
      if (!loan || typeof loan.proximoVencimento !== "number") continue;
      const diff = Math.max(0, loan.proximoVencimento - safeDay);
      if (minLoanDays === null || diff < minLoanDays) {
        minLoanDays = diff;
      }
    }
    if (minLoanDays !== null) {
      candidates.push({
        label: "Parcela bancária",
        daysRemaining: minLoanDays,
        tone: minLoanDays <= 5 ? "danger" : "warning",
      });
    }
  }

  if (Array.isArray(marketTransactions) && marketTransactions.length > 0) {
    let minMarketDays: number | null = null;
    for (const tx of marketTransactions) {
      if (!tx || typeof tx.diasRestantes !== "number") continue;
      const diff = Math.max(0, tx.diasRestantes);
      if (minMarketDays === null || diff < minMarketDays) {
        minMarketDays = diff;
      }
    }
    if (minMarketDays !== null) {
      candidates.push({
        label: "Mercado Global",
        daysRemaining: minMarketDays,
        tone: "info",
      });
    }
  }

  candidates.sort((a, b) => a.daysRemaining - b.daysRemaining);
  return candidates[0] ?? {
    label: "Despesas mensais",
    daysRemaining: daysToExpenses,
    tone: daysToExpenses <= 3 ? "warning" : "info",
  };
}

export interface BuildingMapEntry {
  id: string;
  nome: string;
  setor: string;
}

export interface PipelineStepLike {
  id?: string;
  tipo?: string;
  buildingId?: string;
  buildingName?: string;
  formulaId?: string;
  setor?: string;
}

export interface PipelineEdgeLike {
  id?: string;
  source?: string;
  target?: string;
}

export interface PipelineLike {
  id?: string;
  ativo?: boolean;
  steps?: PipelineStepLike[];
  edges?: PipelineEdgeLike[];
}

export interface ActiveSupplyLink {
  id: string;
  fromKey: string;
  toKey: string;
  sector: string;
  color: string;
}

export interface StarvedBuildingInfo {
  missingProductId: string;
  needed: number;
  available: number;
}

export interface FormulaGroupLike {
  nomeEdificio?: string;
  setor?: string;
  formulas?: Array<{
    id?: string;
    inputs?: Record<string, number>;
  }>;
}

function normalizeName(value?: string | null): string {
  if (!value) return "";
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function buildHexLookups(
  posicoes: Record<string, string>,
  edificiosAtivos: BuildingMapEntry[]
) {
  const hexByBuildingId = new Map<string, string>();
  for (const [hexKey, edId] of Object.entries(posicoes || {})) {
    if (edId) hexByBuildingId.set(edId, hexKey);
  }

  const hexByName = new Map<string, { hexKey: string; setor: string }>();
  for (const ed of edificiosAtivos || []) {
    const hexKey = hexByBuildingId.get(ed.id);
    if (!hexKey) continue;
    hexByName.set(normalizeName(ed.nome), { hexKey, setor: ed.setor });
  }

  return { hexByBuildingId, hexByName };
}

function resolveStepHex(
  step: PipelineStepLike | undefined,
  hexByBuildingId: Map<string, string>,
  hexByName: Map<string, { hexKey: string; setor: string }>,
  buildingSectorById: Map<string, string>
): { hexKey: string; setor: string } | null {
  if (!step) return null;

  if (step.buildingId && hexByBuildingId.has(step.buildingId)) {
    return {
      hexKey: hexByBuildingId.get(step.buildingId)!,
      setor: step.setor || buildingSectorById.get(step.buildingId) || "industria",
    };
  }

  const normName = normalizeName(step.buildingName);
  if (normName && hexByName.has(normName)) {
    return hexByName.get(normName)!;
  }

  return null;
}

export function computeActiveSupplyLinks(
  pipelines: PipelineLike[] | null | undefined,
  posicoes: Record<string, string>,
  edificiosAtivos: BuildingMapEntry[]
): ActiveSupplyLink[] {
  if (!Array.isArray(pipelines) || pipelines.length === 0) return [];

  const { hexByBuildingId, hexByName } = buildHexLookups(posicoes, edificiosAtivos);
  const buildingSectorById = new Map<string, string>();
  for (const ed of edificiosAtivos || []) {
    buildingSectorById.set(ed.id, ed.setor);
  }

  const links: ActiveSupplyLink[] = [];
  const seenPairs = new Set<string>();

  for (const pipeline of pipelines) {
    if (!pipeline || pipeline.ativo === false) continue;
    const steps = Array.isArray(pipeline.steps) ? pipeline.steps : [];
    const edges = Array.isArray(pipeline.edges) ? pipeline.edges : [];
    if (steps.length < 2) continue;

    const stepById = new Map<string, PipelineStepLike>();
    steps.forEach((step, idx) => {
      if (step?.id) stepById.set(step.id, step);
      stepById.set(String(idx), step);
    });

    const pairsToProcess: Array<{ from?: PipelineStepLike; to?: PipelineStepLike; edgeId?: string }> =
      edges.length > 0
        ? edges.map((edge) => ({
            from: edge.source ? stepById.get(edge.source) : undefined,
            to: edge.target ? stepById.get(edge.target) : undefined,
            edgeId: edge.id,
          }))
        : steps.slice(0, -1).map((step, idx) => ({
            from: step,
            to: steps[idx + 1],
            edgeId: `${pipeline.id ?? "pipe"}-${idx}`,
          }));

    for (const pair of pairsToProcess) {
      const fromResolved = resolveStepHex(pair.from, hexByBuildingId, hexByName, buildingSectorById);
      const toResolved = resolveStepHex(pair.to, hexByBuildingId, hexByName, buildingSectorById);
      if (!fromResolved || !toResolved) continue;
      if (fromResolved.hexKey === toResolved.hexKey) continue;

      const pairKey = `${fromResolved.hexKey}->${toResolved.hexKey}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      const sector = fromResolved.setor;
      const palette = SETOR_PALETA[sector as SetorId];
      links.push({
        id: pair.edgeId || pairKey,
        fromKey: fromResolved.hexKey,
        toKey: toResolved.hexKey,
        sector,
        color: palette ? palette.cor4 : "#C79FFF",
      });
    }
  }

  return links;
}

export function computeStarvedBuildings(
  pipelines: PipelineLike[] | null | undefined,
  stock: Record<string, number> | null | undefined,
  posicoes: Record<string, string>,
  edificiosAtivos: BuildingMapEntry[],
  formulasEdificios: FormulaGroupLike[] | null | undefined
): Map<string, StarvedBuildingInfo> {
  const result = new Map<string, StarvedBuildingInfo>();
  if (
    !Array.isArray(pipelines) ||
    pipelines.length === 0 ||
    !Array.isArray(formulasEdificios) ||
    formulasEdificios.length === 0
  ) {
    return result;
  }

  const { hexByBuildingId, hexByName } = buildHexLookups(posicoes, edificiosAtivos);
  const buildingSectorById = new Map<string, string>();
  for (const ed of edificiosAtivos || []) {
    buildingSectorById.set(ed.id, ed.setor);
  }

  const formulaInputsById = new Map<string, Record<string, number>>();
  for (const group of formulasEdificios) {
    for (const formula of group?.formulas || []) {
      if (formula?.id && formula.inputs) {
        formulaInputsById.set(formula.id, formula.inputs);
      }
    }
  }

  for (const pipeline of pipelines) {
    if (!pipeline || pipeline.ativo === false) continue;
    const steps = Array.isArray(pipeline.steps) ? pipeline.steps : [];

    for (const step of steps) {
      if (step?.tipo !== "producao" || !step.formulaId) continue;
      const inputs = formulaInputsById.get(step.formulaId);
      if (!inputs) continue;

      const resolved = resolveStepHex(step, hexByBuildingId, hexByName, buildingSectorById);
      if (!resolved || result.has(resolved.hexKey)) continue;

      for (const [productId, rawNeeded] of Object.entries(inputs)) {
        const needed = Number(rawNeeded) || 0;
        if (needed <= 0) continue;
        const available = Number(stock?.[productId] ?? 0);
        if (available < needed) {
          result.set(resolved.hexKey, {
            missingProductId: productId,
            needed,
            available,
          });
          break;
        }
      }
    }
  }

  return result;
}
