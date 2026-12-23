import { describe, expect, it } from "vitest";
import {
  advanceDay,
  buyBaseBuilding,
  createInitialGameState,
  createSeededRng,
  reaisToCents,
} from "../index.js";

describe("advanceDay unified simulator", () => {
  it("is 100% deterministic for the same PRNG seed", () => {
    const run = (seed: number) => {
      let state = createInitialGameState({
        initialBalanceCents: reaisToCents(200_000),
      });
      state = buyBaseBuilding(state, "terrenos", 1);
      const rng = createSeededRng(seed);
      for (let i = 0; i < 20; i++) {
        state = advanceDay(state, rng).nextState;
      }
      return state;
    };

    expect(run(2026)).toEqual(run(2026));
  });

  it("blocks progression on bankruptcy and unpaid day-30 monthly expenses", () => {
    const bankrupt = createInitialGameState({ initialBalanceCents: 0n });
    const bankruptResult = advanceDay({ ...bankrupt, balanceCents: -1n }, createSeededRng(1));
    expect(bankruptResult.blockedReason).toBe("BANKRUPT");
    expect(bankruptResult.nextState.isBankrupt).toBe(true);

    const unpaidMonth = {
      ...createInitialGameState({ initialDay: 30 }),
      monthlyExpensesDueCents: reaisToCents(1_500),
      monthlyExpensesPaid: false,
    };
    const unpaidResult = advanceDay(unpaidMonth, createSeededRng(1));
    expect(unpaidResult.blockedReason).toBe("UNPAID_MONTHLY_EXPENSES");
  });

  it("triggers Stage 2 transition refund on day 270 and updates macro economy every 90 days", () => {
    let state = createInitialGameState({
      initialDay: 269,
      initialBalanceCents: reaisToCents(50_000),
    });
    state = { ...state, baseBuildings: { terrenos: 1, lojasP: 1, lojasM: 0, lojasG: 0 } };

    const res = advanceDay(state, createSeededRng(99));
    expect(res.blockedReason).toBeNull();
    expect(res.nextState.day).toBe(270);
    expect(res.nextState.stage2Converted).toBe(true);
    expect(res.events.stage2RefundCents).toBeGreaterThan(0n);
    expect(res.events.macroEconomyChanged).toBe(true);
  });
});
