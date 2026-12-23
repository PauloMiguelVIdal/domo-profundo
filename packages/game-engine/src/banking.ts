import type { CreditTier } from "@domo/contracts";
import { multiplyBps } from "./money.js";

/**
 * Official credit limit basis points (ADR-002):
 * baixo = 0.1x (1000 bps), medio = 0.2x (2000 bps), alto = 0.3x (3000 bps)
 */
export const CREDIT_LIMIT_BPS: Readonly<Record<CreditTier, number>> = Object.freeze({
  baixo: 1_000,
  medio: 2_000,
  alto: 3_000,
});

export function getCreditLimitMultiplier(tier: CreditTier): number {
  return CREDIT_LIMIT_BPS[tier] / 10_000;
}

export function calculateCreditLimitCents(patrimonioCents: bigint, tier: CreditTier): bigint {
  if (patrimonioCents <= 0n) return 0n;
  return multiplyBps(patrimonioCents, CREDIT_LIMIT_BPS[tier]);
}
