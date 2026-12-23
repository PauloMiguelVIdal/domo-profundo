import type { Bank, BankCard, SectorCode } from "@domo/contracts";
import {
  BANKS_BY_ID,
  BANKS_CATALOG,
  BUILDINGS_BY_ID,
  BUILDINGS_BY_LEGACY_NAME,
  LICENSES_BY_ID,
  LICENSES_CATALOG,
  PRODUCTION_RECIPES_BY_ID,
  PRODUCTION_RECIPES_CATALOG,
  PRODUCTS_BY_ID,
  PRODUCTS_BY_LEGACY_ID,
  SALES_FORMULAS_BY_ID,
} from "@domo/game-engine";

const SECTOR_LICENSES_BY_KEY = new Map(
  LICENSES_CATALOG.filter((l) => l.kind === "sector" && l.legacySectorIndex !== null).map((l) => [
    `${l.sector}:${l.legacySectorIndex}`,
    l,
  ])
);

const SECTOR_LICENSES_BY_NAME = new Map(
  LICENSES_CATALOG.filter((l) => l.kind === "sector").map((l) => [
    `${l.sector}:${l.legacyName}`,
    l,
  ])
);

const BANKS_BY_LEGACY_ID = new Map(BANKS_CATALOG.map((b) => [b.legacyId, b]));

export function toCanonicalProductId(idOrLegacyId: string): string | null {
  if (PRODUCTS_BY_ID.has(idOrLegacyId)) return idOrLegacyId;
  return PRODUCTS_BY_LEGACY_ID.get(idOrLegacyId)?.id ?? null;
}

export function toLegacyProductId(canonicalId: string): string {
  return PRODUCTS_BY_ID.get(canonicalId)?.legacyId ?? canonicalId;
}

export function toCanonicalBuildingId(nameOrId: string): string | null {
  if (BUILDINGS_BY_ID.has(nameOrId)) return nameOrId;
  return BUILDINGS_BY_LEGACY_NAME.get(nameOrId)?.id ?? null;
}

export interface BuildingLegacyLocation {
  sector: SectorCode;
  legacySectorIndex: number;
  legacyName: string;
}

export function getBuildingLegacyLocation(
  canonicalBuildingId: string
): BuildingLegacyLocation | null {
  const def = BUILDINGS_BY_ID.get(canonicalBuildingId);
  if (!def) return null;
  return {
    sector: def.sector,
    legacySectorIndex: def.legacySectorIndex,
    legacyName: def.legacyName,
  };
}

export function toCanonicalSectorLicenseId(
  sector: SectorCode,
  legacySectorIndex: number,
  legacyName?: string
): string | null {
  if (legacyName) {
    const byName = SECTOR_LICENSES_BY_NAME.get(`${sector}:${legacyName}`);
    if (byName) return byName.id;
  }
  return SECTOR_LICENSES_BY_KEY.get(`${sector}:${legacySectorIndex}`)?.id ?? null;
}

export function getLicenseByCanonicalId(licenseId: string) {
  return LICENSES_BY_ID.get(licenseId) ?? null;
}

export function toCanonicalBankAndCard(
  legacyBankIdOrId: number | string,
  legacyCardIdOrId: number | string
): { bankId: string; cardId: string } | null {
  const bank: Bank | undefined =
    typeof legacyBankIdOrId === "number"
      ? BANKS_BY_LEGACY_ID.get(legacyBankIdOrId)
      : BANKS_BY_ID.get(legacyBankIdOrId) ??
        BANKS_BY_LEGACY_ID.get(Number(legacyBankIdOrId));

  if (!bank) return null;

  const card: BankCard | undefined =
    typeof legacyCardIdOrId === "number"
      ? bank.cards.find((c) => c.legacyId === legacyCardIdOrId)
      : bank.cards.find((c) => c.id === legacyCardIdOrId) ??
        bank.cards.find((c) => c.legacyId === Number(legacyCardIdOrId));

  if (!card) return null;

  return { bankId: bank.id, cardId: card.id };
}

export function findBankAndCardByCanonical(
  bankId: string,
  cardId: string
): { bank: Bank; card: BankCard } | null {
  const bank = BANKS_BY_ID.get(bankId);
  if (!bank) return null;
  const card = bank.cards.find((c) => c.id === cardId);
  if (!card) return null;
  return { bank, card };
}

export function reaisNumberToCentsString(reais: number): string {
  if (!Number.isFinite(reais) || reais <= 0) {
    throw new Error("O valor monetário deve ser um número positivo válido.");
  }
  const cents = Math.round(reais * 100);
  if (cents <= 0) {
    throw new Error("O valor monetário deve ser maior que zero.");
  }
  return BigInt(cents).toString();
}

const RECIPES_BY_BUILDING_AND_LEGACY_ID = new Map(
  PRODUCTION_RECIPES_CATALOG.map((r) => [`${r.buildingId}:${r.legacyId}`, r])
);

const UNIQUE_RECIPES_BY_LEGACY_ID = new Map<string, string>();
const legacyRecipeCounts = new Map<string, number>();
for (const r of PRODUCTION_RECIPES_CATALOG) {
  legacyRecipeCounts.set(r.legacyId, (legacyRecipeCounts.get(r.legacyId) ?? 0) + 1);
}
for (const r of PRODUCTION_RECIPES_CATALOG) {
  if (legacyRecipeCounts.get(r.legacyId) === 1) {
    UNIQUE_RECIPES_BY_LEGACY_ID.set(r.legacyId, r.id);
  }
}

export function toLegacyBuildingName(canonicalBuildingId: string): string {
  return BUILDINGS_BY_ID.get(canonicalBuildingId)?.legacyName ?? canonicalBuildingId;
}

/**
 * Resolves a legacy or canonical recipe ID to its canonical ID.
 * When `buildingLegacyNameOrId` is provided, disambiguates duplicate legacy recipe IDs.
 */
export function toCanonicalRecipeId(
  legacyOrCanonicalId: string,
  buildingLegacyNameOrId?: string
): string | null {
  if (buildingLegacyNameOrId) {
    const canonicalBuildingId = toCanonicalBuildingId(buildingLegacyNameOrId);
    if (canonicalBuildingId) {
      const byBuilding = RECIPES_BY_BUILDING_AND_LEGACY_ID.get(
        `${canonicalBuildingId}:${legacyOrCanonicalId}`
      );
      if (byBuilding) return byBuilding.id;
    }
  }
  if (PRODUCTION_RECIPES_BY_ID.has(legacyOrCanonicalId)) {
    return legacyOrCanonicalId;
  }
  return UNIQUE_RECIPES_BY_LEGACY_ID.get(legacyOrCanonicalId) ?? null;
}

export function toLegacyRecipeId(canonicalRecipeId: string): string {
  return PRODUCTION_RECIPES_BY_ID.get(canonicalRecipeId)?.legacyId ?? canonicalRecipeId;
}

export function getProductionRecipeByCanonicalId(canonicalRecipeId: string) {
  return PRODUCTION_RECIPES_BY_ID.get(canonicalRecipeId) ?? null;
}

export function toLegacySalesFormulaId(canonicalFormulaId: string): string {
  return SALES_FORMULAS_BY_ID.get(canonicalFormulaId)?.legacyId ?? canonicalFormulaId;
}

export function getSalesFormulaByCanonicalId(canonicalFormulaId: string) {
  return SALES_FORMULAS_BY_ID.get(canonicalFormulaId) ?? null;
}
