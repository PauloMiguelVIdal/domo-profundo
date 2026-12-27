import { describe, expect, it, vi } from "vitest";
import {
  computeActiveSupplyLinks,
  computeStarvedBuildings,
  selectNextScheduledEvent,
} from "../lib/spatialChainFeedback";
import { emitVisualEffect, subscribeVisualEffect } from "../lib/visualEffectsBus";
import { SETOR_PALETA } from "../theme/setores";

describe("lib/visualEffectsBus", () => {
  it("delivers typed payloads to multiple subscribers and cleans up on unsubscribe", () => {
    const handlerA = vi.fn();
    const handlerB = vi.fn();
    const unsubA = subscribeVisualEffect("sale:credited", handlerA);
    const unsubB = subscribeVisualEffect("sale:credited", handlerB);

    emitVisualEffect("sale:credited", { amount: 1500 });
    expect(handlerA).toHaveBeenCalledTimes(1);
    expect(handlerA).toHaveBeenCalledWith({ amount: 1500 });
    expect(handlerB).toHaveBeenCalledTimes(1);

    unsubA();
    emitVisualEffect("sale:credited", { amount: 2500 });
    expect(handlerA).toHaveBeenCalledTimes(1);
    expect(handlerB).toHaveBeenCalledTimes(2);
    unsubB();
  });
});

describe("lib/spatialChainFeedback.selectNextScheduledEvent", () => {
  it("prioritizes active events with remaining days", () => {
    const next = selectNextScheduledEvent({
      dia: 12,
      eventoAtual: { eventoAtivo: true, title: "Boom Agrícola", diaFinal: 17 },
      activeLoans: {},
      marketTransactions: [],
    });

    expect(next).toEqual({
      label: "Boom Agrícola",
      daysRemaining: 5,
      tone: "accent",
    });
  });

  it("reports monthly expenses due today on day 30", () => {
    const next = selectNextScheduledEvent({
      dia: 30,
      eventoAtual: { eventoAtivo: false },
    });

    expect(next.label).toBe("Despesas mensais");
    expect(next.daysRemaining).toBe(0);
    expect(next.tone).toBe("warning");
  });

  it("picks the nearest bank loan or market settlement", () => {
    const loanFirst = selectNextScheduledEvent({
      dia: 10,
      activeLoans: { "0": { proximoVencimento: 13 } },
      marketTransactions: [{ diasRestantes: 7 }],
    });
    expect(loanFirst).toEqual({
      label: "Parcela bancária",
      daysRemaining: 3,
      tone: "danger",
    });

    const marketFirst = selectNextScheduledEvent({
      dia: 10,
      activeLoans: { "0": { proximoVencimento: 25 } },
      marketTransactions: [{ diasRestantes: 2 }],
    });
    expect(marketFirst).toEqual({
      label: "Mercado Global",
      daysRemaining: 2,
      tone: "info",
    });
  });
});

describe("lib/spatialChainFeedback supply links & starvation", () => {
  const edificiosAtivos = [
    { id: "ed-farm", nome: "Plantação De Grãos", setor: "agricultura" },
    { id: "ed-feed", nome: "Fábrica De Rações", setor: "industria" },
  ];
  const posicoes = {
    "1,0": "ed-farm",
    "0,1": "ed-feed",
  };

  it("resolves active producer -> consumer links and ignores inactive pipelines and self loops", () => {
    const links = computeActiveSupplyLinks(
      [
        {
          id: "pipe-1",
          ativo: true,
          steps: [
            { id: "s1", buildingName: "Plantacao de Graos" },
            { id: "s2", buildingId: "ed-feed" },
          ],
          edges: [
            { id: "e1", source: "s1", target: "s2" },
            { id: "e-self", source: "s1", target: "s1" },
          ],
        },
        {
          id: "pipe-off",
          ativo: false,
          steps: [
            { id: "a", buildingId: "ed-feed" },
            { id: "b", buildingId: "ed-farm" },
          ],
        },
      ],
      posicoes,
      edificiosAtivos
    );

    expect(links).toHaveLength(1);
    expect(links[0]).toEqual({
      id: "e1",
      fromKey: "1,0",
      toKey: "0,1",
      sector: "agricultura",
      color: SETOR_PALETA.agricultura.cor4,
    });
  });

  it("detects buildings missing inputs and clears them when stock covers the recipe", () => {
    const formulas = [
      {
        nomeEdificio: "Fábrica De Rações",
        setor: "industria",
        formulas: [{ id: "racao_basica", inputs: { grao: 10 } }],
      },
    ];
    const pipelines = [
      {
        id: "pipe-1",
        ativo: true,
        steps: [{ id: "s2", tipo: "producao", buildingName: "Fábrica De Rações", formulaId: "racao_basica" }],
      },
    ];

    const starved = computeStarvedBuildings(pipelines, { grao: 4 }, posicoes, edificiosAtivos, formulas);
    expect(starved.get("0,1")).toEqual({
      missingProductId: "grao",
      needed: 10,
      available: 4,
    });

    const supplied = computeStarvedBuildings(pipelines, { grao: 15 }, posicoes, edificiosAtivos, formulas);
    expect(supplied.size).toBe(0);
  });
});
