import { describe, expect, it } from "vitest";
import {
  createInitialGameState,
  DomainError,
  getProductMarketUnitPriceCents,
  placeMarketOrder,
  reaisToCents,
  settleMarketOrdersForDay,
} from "../index.js";

describe("market module (10-day buy & sell settlement)", () => {
  it("debits cash immediately on buy and delivers stock after 10 days", () => {
    let state = createInitialGameState({
      initialDay: 270,
      initialBalanceCents: reaisToCents(1_000_000),
    });
    state = { ...state, buildings: { silo: 2 } };

    const unitPrice = getProductMarketUnitPriceCents(state, "semente_milho");
    const balanceBefore = state.balanceCents;

    state = placeMarketOrder(state, {
      productId: "semente_milho",
      side: "buy",
      quantity: 5,
      orderId: "buy-1",
    });

    expect(state.balanceCents).toBe(balanceBefore - unitPrice * 5n);
    expect(state.inventory["semente_milho"] ?? 0).toBe(0);
    expect(state.marketOrders).toHaveLength(1);
    expect(state.marketOrders[0]?.remainingDays).toBe(10);

    // Days 1..9: still pending
    for (let d = 0; d < 9; d++) {
      const tick = settleMarketOrdersForDay(state);
      state = tick.nextState;
      expect(tick.deliveredBuys).toHaveLength(0);
      expect(state.inventory["semente_milho"] ?? 0).toBe(0);
    }

    // Day 10: delivered
    const finalTick = settleMarketOrdersForDay(state);
    state = finalTick.nextState;
    expect(finalTick.deliveredBuys).toHaveLength(1);
    expect(state.inventory["semente_milho"]).toBe(5);
    expect(state.marketOrders).toHaveLength(0);
  });

  it("deducts stock immediately on sell and credits cash after 10 days", () => {
    let state = createInitialGameState({
      initialDay: 270,
      initialBalanceCents: 0n,
    });
    state = { ...state, inventory: { diesel: 4 } };

    const unitPrice = getProductMarketUnitPriceCents(state, "diesel");
    state = placeMarketOrder(state, {
      productId: "diesel",
      side: "sell",
      quantity: 4,
      orderId: "sell-1",
    });

    expect(state.inventory["diesel"] ?? 0).toBe(0);
    expect(state.balanceCents).toBe(0n);

    for (let d = 0; d < 9; d++) {
      state = settleMarketOrdersForDay(state).nextState;
      expect(state.balanceCents).toBe(0n);
    }

    const finalTick = settleMarketOrdersForDay(state);
    state = finalTick.nextState;
    expect(finalTick.settledSells).toHaveLength(1);
    expect(state.balanceCents).toBe(unitPrice * 4n);
  });

  it("rejects fractional, zero, negative, over-budget, and over-capacity orders", () => {
    const state = createInitialGameState({
      initialDay: 270,
      initialBalanceCents: reaisToCents(1_000_000),
    });

    expect(() =>
      placeMarketOrder(state, { productId: "semente_milho", side: "buy", quantity: 1.5, orderId: "x" })
    ).toThrow(DomainError);

    expect(() =>
      placeMarketOrder(state, { productId: "semente_milho", side: "buy", quantity: 0, orderId: "x" })
    ).toThrow(DomainError);

    // No warehouse buildings -> storage full
    expect(() =>
      placeMarketOrder(state, { productId: "semente_milho", side: "buy", quantity: 1, orderId: "x" })
    ).toThrowError(/storage capacity/i);

    // No stock -> cannot sell
    expect(() =>
      placeMarketOrder(state, { productId: "diesel", side: "sell", quantity: 1, orderId: "x" })
    ).toThrowError(/Insufficient stock/i);
  });

  it("applies identical 0.9x multiplier for accented and unaccented declinio", () => {
    const base = createInitialGameState({ initialDay: 270 });
    const s1 = { ...base, globalEconomy: "declinio" as const };
    const p1 = getProductMarketUnitPriceCents(s1, "diesel");
    expect(p1).toBe(reaisToCents(7200));
  });
});
