import { describe, expect, it } from "vitest";
import {
  CreateMarketOrderSchema,
  CreditLimitRequestSchema,
  MARKET_SETTLEMENT_DAYS,
  NewGameConfigSchema,
} from "../index.js";

describe("@domo/contracts", () => {
  it("applies official defaults to NewGameConfigSchema", () => {
    const parsed = NewGameConfigSchema.parse({});
    expect(parsed).toEqual({
      initialDay: 1,
      initialBalanceCents: "10000000",
      initialCompanyTierKey: "empreendimento_individual",
    });
  });

  it("enforces official 10-day market settlement constant", () => {
    expect(MARKET_SETTLEMENT_DAYS).toBe(10);
  });

  it("rejects fractional, zero, and negative market order quantities", () => {
    expect(
      CreateMarketOrderSchema.safeParse({ productId: "diesel", side: "buy", quantity: 10 }).success
    ).toBe(true);
    expect(
      CreateMarketOrderSchema.safeParse({ productId: "diesel", side: "buy", quantity: 1.5 }).success
    ).toBe(false);
    expect(
      CreateMarketOrderSchema.safeParse({ productId: "diesel", side: "sell", quantity: 0 }).success
    ).toBe(false);
    expect(
      CreateMarketOrderSchema.safeParse({ productId: "diesel", side: "sell", quantity: -5 }).success
    ).toBe(false);
  });

  it("validates CreditLimitRequestSchema cents string and tier", () => {
    expect(
      CreditLimitRequestSchema.safeParse({ patrimonioCents: "100000000", tier: "medio" }).success
    ).toBe(true);
    expect(
      CreditLimitRequestSchema.safeParse({ patrimonioCents: "-100", tier: "baixo" }).success
    ).toBe(false);
    expect(
      CreditLimitRequestSchema.safeParse({ patrimonioCents: "1000", tier: "ultra" }).success
    ).toBe(false);
  });
});
