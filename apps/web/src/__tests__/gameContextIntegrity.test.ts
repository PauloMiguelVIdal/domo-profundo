import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  applyStockOutputs,
  stepProductionQueueTransition,
  stepSalesContractsTransition,
  stepSellQueueTransition,
  tryAcceptSalesContractTransition,
  tryStartSaleTransition,
  type QueuedProductionItem,
} from "../lib/gameContextTransitions";
import { resolveFormulaBuildingConfig } from "../components/useBuildingFromFormula";
import { FORMULAS_EDIFICIOS } from "../components/productionFormulasConfig";
import ProductionQueueCard from "../components/ProductionQueueCard";

describe("gameContextTransitions (StrictMode & exploit regression)", () => {
  it("blocks startSale when stock is insufficient (closes free-money exploit)", () => {
    const stock = { milho: 3 };
    const queue: Parameters<typeof tryStartSaleTransition>[0] = [];
    const result = tryStartSaleTransition(queue, stock, {
      id: "contract-1",
      formulaId: "sellMilho",
      productId: "milho",
      quantidade: 5,
      valorTotal: 1000,
      prazoDias: 10,
    });

    expect(result.accepted).toBe(false);
    expect(result.reason).toBe("insufficient_stock");
    expect(result.nextSellQueue).toHaveLength(0);
    expect(result.nextStock.milho).toBe(3);
  });

  it("rejects duplicate contract IDs and invalid quantities", () => {
    const stock = { milho: 20 };
    const existing = [
      {
        id: "dup-1",
        formulaId: "sellMilho",
        produto: "milho",
        produtoId: "milho",
        quantidade: 5,
        valorTotal: 500,
        diasRestantes: 5,
      },
    ];

    expect(
      tryStartSaleTransition(existing, stock, {
        id: "dup-1",
        formulaId: "sellMilho",
        productId: "milho",
        quantidade: 5,
        valorTotal: 500,
        prazoDias: 5,
      }).reason
    ).toBe("duplicate");

    expect(
      tryStartSaleTransition([], stock, {
        id: "bad-qty",
        formulaId: "sellMilho",
        productId: "milho",
        quantidade: 0,
        valorTotal: 500,
        prazoDias: 5,
      }).reason
    ).toBe("invalid");
  });

  it("executes sibling updates cleanly under simulated StrictMode double-invoke without double deduction or double credit", () => {
    let stock: Record<string, number> = { milho: 10 };
    let sellQueue: ReturnType<typeof tryStartSaleTransition>["nextSellQueue"] = [];
    let balance = 100;
    let inUpdater = false;

    const strictSet = <T,>(current: T, nextOrUpdater: T | ((prev: T) => T)): T => {
      if (inUpdater) {
        throw new Error("Nested setState inside updater detected!");
      }
      if (typeof nextOrUpdater === "function") {
        inUpdater = true;
        try {
          const fn = nextOrUpdater as (prev: T) => T;
          // Invoke twice like React.StrictMode
          fn(current);
          return fn(current);
        } finally {
          inUpdater = false;
        }
      }
      return nextOrUpdater;
    };

    const started = tryStartSaleTransition(sellQueue, stock, {
      id: "sale-1",
      formulaId: "sellMilho",
      productId: "milho",
      quantidade: 4,
      valorTotal: 250,
      prazoDias: 1,
    });
    expect(started.accepted).toBe(true);
    stock = strictSet(stock, started.nextStock);
    sellQueue = strictSet(sellQueue, started.nextSellQueue);
    expect(stock.milho).toBe(6);
    expect(sellQueue).toHaveLength(1);

    const stepped = stepSellQueueTransition(sellQueue);
    sellQueue = strictSet(sellQueue, stepped.nextSellQueue);
    balance = strictSet(balance, (prev) => prev + stepped.totalCredit);
    expect(sellQueue).toHaveLength(0);
    expect(balance).toBe(350);
  });

  it("steps production queue, outputs, and sales contracts purely without mutating inputs", () => {
    const prodQueue: QueuedProductionItem[] = [
      { id: "p1", diasRestantes: 1, output: { milho: 20, sementeMilho: 5 } },
      { id: "p2", diasRestantes: 3, output: { trigo: 10 } },
    ];
    const prodStep = stepProductionQueueTransition(prodQueue);
    expect(prodQueue[1]?.diasRestantes).toBe(3); // not mutated
    expect(prodStep.nextProductionQueue).toHaveLength(1);
    expect(prodStep.nextProductionQueue[0]?.diasRestantes).toBe(2);
    expect(prodStep.outputsToAdd).toEqual({ milho: 20, sementeMilho: 5 });

    const nextStock = applyStockOutputs({ milho: 5 }, prodStep.outputsToAdd);
    expect(nextStock).toEqual({ milho: 25, sementeMilho: 5 });

    const contracts = { loja: { active: null, available: [] } };
    const accepted = tryAcceptSalesContractTransition(contracts, nextStock, "loja", {
      productId: "milho",
      quantidade: 10,
      valorTotal: 800,
      diasTotais: 1,
    });
    expect(accepted.accepted).toBe(true);
    expect(accepted.nextStock.milho).toBe(15);

    const contractStep = stepSalesContractsTransition(accepted.nextSalesContracts);
    expect(contractStep.settlements).toEqual([800]);
    expect(contractStep.nextSalesContracts.loja?.active).toBeNull();
  });
});

describe("useBuildingFromFormula resolution & ProductionQueueCard hooks", () => {
  it("resolves building config from an individual formula and honors explicit override", () => {
    const buildingA = FORMULAS_EDIFICIOS[0]!;
    const formulaA = buildingA.formulas[0]!;
    const resolved = resolveFormulaBuildingConfig(formulaA);
    expect(resolved?.nomeEdificio).toBe(buildingA.nomeEdificio);
    expect(resolved?.maxAcoesSimultaneasPorNivel?.[1]).toBe(
      buildingA.maxAcoesSimultaneasPorNivel?.[1]
    );

    const buildingB = FORMULAS_EDIFICIOS[1]!;
    const overridden = resolveFormulaBuildingConfig(formulaA, buildingB);
    expect(overridden?.nomeEdificio).toBe(buildingB.nomeEdificio);
  });

  it("renders ProductionQueueCard under React.StrictMode for both null and valid production without Rules of Hooks errors", () => {
    const sampleBuilding = FORMULAS_EDIFICIOS[0]!;
    const sampleFormula = sampleBuilding.formulas[0]!;

    const emptyHtml = renderToStaticMarkup(
      React.createElement(
        React.StrictMode,
        null,
        React.createElement(ProductionQueueCard, {
          production: null,
          formula: sampleFormula,
        })
      )
    );
    expect(emptyHtml).toBe("");

    const validHtml = renderToStaticMarkup(
      React.createElement(
        React.StrictMode,
        null,
        React.createElement(ProductionQueueCard, {
          production: { diasRestantes: 4, output: { milho: 20 } },
          formula: sampleFormula,
        })
      )
    );
    expect(validHtml).toContain("4d restantes");
  });
});
