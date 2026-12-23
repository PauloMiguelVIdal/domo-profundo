import { ECONOMY_STATES, SECTOR_CODES, type EconomyState, type SectorCode } from "@domo/contracts";
import { multiplyBps } from "./money.js";
import type { RngFn } from "./rng.js";
import type { GameState, SectorRuntimeState } from "./state.js";

const ECONOMY_PRICE_MULTIPLIER_BPS: Readonly<Record<EconomyState, number>> = Object.freeze({
  recessao: 8_000,
  declinio: 9_000,
  estavel: 10_000,
  progressiva: 11_000,
  aquecida: 12_000,
});

export const BUILDING_REVENUE_ECONOMY_BPS: Readonly<Record<EconomyState, number>> = Object.freeze({
  recessao: 4_000,
  declinio: 8_000,
  estavel: 10_000,
  progressiva: 11_000,
  aquecida: 12_500,
});

const ECONOMY_SCORE: Readonly<Record<EconomyState, number>> = Object.freeze({
  recessao: -2,
  declinio: -1,
  estavel: 0,
  progressiva: 1,
  aquecida: 2,
});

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

export function getBuildingRevenueMultiplierBps(state: string): number {
  return BUILDING_REVENUE_ECONOMY_BPS[normalizeEconomyState(state)];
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

function pickEconomyState(rng: RngFn): EconomyState {
  const idx = Math.floor(rng() * ECONOMY_STATES.length);
  return ECONOMY_STATES[Math.min(Math.max(idx, 0), ECONOMY_STATES.length - 1)] ?? "estavel";
}

function deriveGlobalEconomyFromScore(scoreSum: number): EconomyState {
  if (scoreSum < -5) return "recessao";
  if (scoreSum < -2) return "declinio";
  if (scoreSum < 2) return "estavel";
  if (scoreSum < 5) return "progressiva";
  return "aquecida";
}

/**
 * Updates global (and post-day-270 sector) macroeconomic states every 90 days.
 */
export function advanceMacroEconomy(
  state: GameState,
  rng: RngFn
): { nextState: GameState; changed: boolean } {
  if (state.day <= 0 || state.day % 90 !== 0) {
    return { nextState: state, changed: false };
  }

  if (state.day < 270) {
    const nextGlobal = pickEconomyState(rng);
    return {
      nextState: { ...state, globalEconomy: nextGlobal },
      changed: true,
    };
  }

  let scoreSum = 0;
  const nextSectors = {} as Record<SectorCode, SectorRuntimeState>;
  for (const sector of SECTOR_CODES) {
    const nextEconomy = pickEconomyState(rng);
    scoreSum += ECONOMY_SCORE[nextEconomy];
    nextSectors[sector] = {
      ...state.sectors[sector],
      economyState: nextEconomy,
    };
  }

  return {
    nextState: {
      ...state,
      globalEconomy: deriveGlobalEconomyFromScore(scoreSum),
      sectors: nextSectors,
    },
    changed: true,
  };
}
