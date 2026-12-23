import type { EconomyState } from "@domo/contracts";
import { multiplyBps } from "./money.js";

const ECONOMY_PRICE_MULTIPLIER_BPS: Readonly<Record<EconomyState, number>> = {
  recessao: 8_000,
  declinio: 9_000,
  estavel: 10_000,
  progressiva: 11_000,
  aquecida: 12_000,
};

/**
 * Normalizes accented and unaccented legacy economy labels to canonical EconomyState.
 */
export function normalizeEconomyState(raw: string): EconomyState {
  const normalized = raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  switch (normalized) {
    case "recessao":
      return "recessao";
    case "declinio":
      return "declinio";
    case "estavel":
      return "estavel";
    case "progressiva":
      return "progressiva";
    case "aquecida":
      return "aquecida";
    default:
      return "estavel";
  }
}

export function getMarketPriceMultiplierBps(state: EconomyState): number {
  return ECONOMY_PRICE_MULTIPLIER_BPS[state];
}

export function calculateMarketUnitPriceCents(
  basePriceCents: bigint,
  globalState: string,
  sectorState: string
): bigint {
  if (basePriceCents <= 0n) return 0n;
  const globalBps = getMarketPriceMultiplierBps(normalizeEconomyState(globalState));
  const sectorBps = getMarketPriceMultiplierBps(normalizeEconomyState(sectorState));
  const afterGlobal = multiplyBps(basePriceCents, globalBps);
  return multiplyBps(afterGlobal, sectorBps);
}
