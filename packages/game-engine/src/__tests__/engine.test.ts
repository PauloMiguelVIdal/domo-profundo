import { describe, expect, it } from "vitest";
import {
  calculateCreditLimitCents,
  calculateMarketUnitPriceCents,
  centsToReais,
  createSeededRng,
  DEFAULT_NEW_GAME_OPTIONS,
  getCreditLimitMultiplier,
  multiplyBps,
  normalizeEconomyState,
  reaisToCents,
  resolveNewGameOptions,
} from "../index.js";

describe("@domo/game-engine", () => {
  it("produces deterministic sequences for the same PRNG seed", () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    const seqA = [a(), a(), a(), a()];
    const seqB = [b(), b(), b(), b()];
    expect(seqA).toEqual(seqB);
    expect(seqA.every((n) => n >= 0 && n < 1)).toBe(true);
  });

  it("handles BigInt cents conversion and half-up basis-point rounding", () => {
    expect(reaisToCents(100000)).toBe(10_000_000n);
    expect(centsToReais(10_000_000n)).toBe(100000);
    // 105 cents * 0.9000 = 94.5 -> rounds half-up to 95 cents
    expect(multiplyBps(105n, 9_000)).toBe(95n);
    // -105 cents * 0.9000 = -94.5 -> rounds away from zero to -95 cents
    expect(multiplyBps(-105n, 9_000)).toBe(-95n);
  });

  it("applies official New Game defaults and allows valid overrides", () => {
    expect(DEFAULT_NEW_GAME_OPTIONS).toEqual({
      initialDay: 1,
      initialBalanceCents: 10_000_000n,
      initialCompanyTierKey: "empreendimento_individual",
    });
    expect(resolveNewGameOptions({ initialDay: 0, initialBalanceCents: -1n })).toEqual(
      DEFAULT_NEW_GAME_OPTIONS
    );
    expect(
      resolveNewGameOptions({ initialDay: 5, initialBalanceCents: 25_000_000n })
    ).toEqual({
      initialDay: 5,
      initialBalanceCents: 25_000_000n,
      initialCompanyTierKey: "empreendimento_individual",
    });
  });

  it("normalizes accented and unaccented economy states identically", () => {
    expect(normalizeEconomyState("declínio")).toBe("declinio");
    expect(normalizeEconomyState("declinio")).toBe("declinio");
    expect(normalizeEconomyState("estável")).toBe("estavel");
    expect(normalizeEconomyState("recessão")).toBe("recessao");

    const baseCents = reaisToCents(8000);
    expect(calculateMarketUnitPriceCents(baseCents, "declinio", "estável")).toBe(reaisToCents(7200));
    expect(calculateMarketUnitPriceCents(baseCents, "declínio", "estavel")).toBe(reaisToCents(7200));
    expect(calculateMarketUnitPriceCents(baseCents, "aquecida", "progressiva")).toBe(
      reaisToCents(10560)
    );
    expect(calculateMarketUnitPriceCents(0n, "aquecida", "aquecida")).toBe(0n);
  });

  it("calculates official 0.1x / 0.2x / 0.3x credit limits in integer cents", () => {
    const patrimonio = reaisToCents(1_000_000);
    expect(getCreditLimitMultiplier("baixo")).toBe(0.1);
    expect(getCreditLimitMultiplier("medio")).toBe(0.2);
    expect(getCreditLimitMultiplier("alto")).toBe(0.3);

    expect(calculateCreditLimitCents(patrimonio, "baixo")).toBe(reaisToCents(100_000));
    expect(calculateCreditLimitCents(patrimonio, "medio")).toBe(reaisToCents(200_000));
    expect(calculateCreditLimitCents(patrimonio, "alto")).toBe(reaisToCents(300_000));
    expect(calculateCreditLimitCents(0n, "alto")).toBe(0n);
  });
});
