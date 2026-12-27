export type StockMap = Record<string, number>;

export interface SaleContractInput {
  id: string;
  formulaId: string;
  productId: string;
  quantidade: number;
  valorTotal: number;
  prazoDias: number;
}

export interface QueuedSaleItem {
  id: string;
  formulaId: string;
  produto?: string;
  produtoId?: string;
  quantidade: number;
  valorTotal: number;
  diasRestantes: number;
  duracaoInicial?: number;
  tipo?: string;
}

export interface QueuedProductionItem {
  id?: string;
  formulaId?: string;
  nome?: string;
  tipo?: string;
  valorTotal?: number;
  diasRestantes: number;
  quantidade?: number;
  status?: string;
  output?: Record<string, number>;
}

export interface LegacySalesContractEntry {
  productId: string;
  quantidade: number;
  valorTotal: number;
  diasTotais: number;
  diasRestantes?: number;
  status?: string;
}

export interface LegacySalesContractBucket {
  active: LegacySalesContractEntry | null;
  available: LegacySalesContractEntry[];
}

export type LegacySalesContractsMap = Record<string, LegacySalesContractBucket>;

export type StartSaleRejectReason = "invalid" | "duplicate" | "insufficient_stock";

export function applyStockOutputs(
  stock: StockMap,
  outputsToAdd: Record<string, number>
): StockMap {
  const entries = Object.entries(outputsToAdd);
  if (entries.length === 0) return stock;

  const nextStock: StockMap = { ...stock };
  for (const [productId, qty] of entries) {
    if (!Number.isFinite(qty) || qty === 0) continue;
    nextStock[productId] = (nextStock[productId] || 0) + qty;
  }
  return nextStock;
}

export function tryStartSaleTransition(
  sellQueue: readonly QueuedSaleItem[],
  stock: StockMap,
  contrato: SaleContractInput | null | undefined
): {
  accepted: boolean;
  reason: StartSaleRejectReason | null;
  nextSellQueue: QueuedSaleItem[];
  nextStock: StockMap;
} {
  if (
    !contrato ||
    !contrato.id ||
    !contrato.productId ||
    !Number.isFinite(contrato.quantidade) ||
    contrato.quantidade <= 0
  ) {
    return {
      accepted: false,
      reason: "invalid",
      nextSellQueue: [...sellQueue],
      nextStock: stock,
    };
  }

  if (sellQueue.some((v) => v.id === contrato.id)) {
    return {
      accepted: false,
      reason: "duplicate",
      nextSellQueue: [...sellQueue],
      nextStock: stock,
    };
  }

  const atual = stock[contrato.productId] || 0;
  if (atual < contrato.quantidade) {
    return {
      accepted: false,
      reason: "insufficient_stock",
      nextSellQueue: [...sellQueue],
      nextStock: stock,
    };
  }

  const novaVenda: QueuedSaleItem = {
    id: contrato.id,
    formulaId: contrato.formulaId,
    produto: contrato.productId,
    produtoId: contrato.productId,
    quantidade: contrato.quantidade,
    valorTotal: contrato.valorTotal,
    diasRestantes: contrato.prazoDias,
    duracaoInicial: contrato.prazoDias,
    tipo: "venda",
  };

  return {
    accepted: true,
    reason: null,
    nextSellQueue: [...sellQueue, novaVenda],
    nextStock: {
      ...stock,
      [contrato.productId]: atual - contrato.quantidade,
    },
  };
}

export function stepSellQueueTransition(sellQueue: readonly QueuedSaleItem[]): {
  nextSellQueue: QueuedSaleItem[];
  totalCredit: number;
} {
  let totalCredit = 0;
  const nextSellQueue: QueuedSaleItem[] = [];

  for (const venda of sellQueue) {
    if (venda.diasRestantes > 1) {
      nextSellQueue.push({ ...venda, diasRestantes: venda.diasRestantes - 1 });
    } else {
      totalCredit += Number(venda.valorTotal) || 0;
    }
  }

  return { nextSellQueue, totalCredit };
}

export function stepProductionQueueTransition(
  productionQueue: readonly QueuedProductionItem[]
): {
  nextProductionQueue: QueuedProductionItem[];
  totalCredit: number;
  outputsToAdd: Record<string, number>;
} {
  const nextProductionQueue: QueuedProductionItem[] = [];
  let totalCredit = 0;
  const outputsToAdd: Record<string, number> = {};

  for (const item of productionQueue) {
    if (item.diasRestantes > 1) {
      nextProductionQueue.push({ ...item, diasRestantes: item.diasRestantes - 1 });
    } else if (item.tipo === "venda") {
      totalCredit += Number(item.valorTotal) || 0;
    } else if (item.output) {
      for (const [productId, qty] of Object.entries(item.output)) {
        outputsToAdd[productId] = (outputsToAdd[productId] || 0) + qty;
      }
    }
  }

  return { nextProductionQueue, totalCredit, outputsToAdd };
}

export function tryAcceptSalesContractTransition(
  salesContracts: LegacySalesContractsMap,
  stock: StockMap,
  type: string,
  contract: LegacySalesContractEntry
): {
  accepted: boolean;
  nextSalesContracts: LegacySalesContractsMap;
  nextStock: StockMap;
} {
  const current = salesContracts[type];
  if (!current || current.active) {
    return { accepted: false, nextSalesContracts: salesContracts, nextStock: stock };
  }

  const available = stock[contract.productId] || 0;
  if (!Number.isFinite(contract.quantidade) || contract.quantidade <= 0 || available < contract.quantidade) {
    return { accepted: false, nextSalesContracts: salesContracts, nextStock: stock };
  }

  const nextSalesContracts: LegacySalesContractsMap = {
    ...salesContracts,
    [type]: {
      active: {
        ...contract,
        diasRestantes: contract.diasTotais,
        status: "em_andamento",
      },
      available: [],
    },
  };

  const nextStock: StockMap = {
    ...stock,
    [contract.productId]: available - contract.quantidade,
  };

  return { accepted: true, nextSalesContracts, nextStock };
}

export function stepSalesContractsTransition(
  salesContracts: LegacySalesContractsMap
): {
  nextSalesContracts: LegacySalesContractsMap;
  settlements: number[];
} {
  const nextSalesContracts: LegacySalesContractsMap = {};
  const settlements: number[] = [];

  for (const [type, data] of Object.entries(salesContracts)) {
    const contract = data.active;
    if (!contract) {
      nextSalesContracts[type] = data;
      continue;
    }

    if ((contract.diasRestantes ?? 0) > 1) {
      nextSalesContracts[type] = {
        ...data,
        active: {
          ...contract,
          diasRestantes: (contract.diasRestantes ?? 0) - 1,
        },
      };
    } else {
      settlements.push(contract.valorTotal);
      nextSalesContracts[type] = {
        ...data,
        active: null,
      };
    }
  }

  return { nextSalesContracts, settlements };
}
