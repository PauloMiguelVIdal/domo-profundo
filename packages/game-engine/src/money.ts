const BPS_DENOMINATOR = 10_000n;

export function reaisToCents(reais: number): bigint {
  if (!Number.isFinite(reais)) {
    throw new RangeError("Expected finite monetary amount in reais");
  }
  return BigInt(Math.round(reais * 100));
}

export function centsToReais(cents: bigint): number {
  return Number(cents) / 100;
}

/**
 * Multiplies an integer cents amount by basis points (10_000 = 1.0x)
 * using exact half-up rounding away from zero.
 */
export function multiplyBps(amountCents: bigint, bps: number): bigint {
  if (!Number.isInteger(bps)) {
    throw new RangeError("Basis points must be an integer");
  }
  const factor = BigInt(bps);
  const numerator = amountCents * factor;
  const isNegative = numerator < 0n;
  const absNum = isNegative ? -numerator : numerator;
  const rounded = (absNum + BPS_DENOMINATOR / 2n) / BPS_DENOMINATOR;
  return isNegative ? -rounded : rounded;
}

export function formatCentsKey(cents: bigint): string {
  return cents.toString();
}
