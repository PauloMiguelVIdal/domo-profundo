import type { Bank, BankCard, SectorCode } from "@domo/contracts";
import {
  BANKS_BY_ID,
  BANKS_CATALOG,
  BUILDINGS_BY_ID,
  BUILDINGS_BY_LEGACY_NAME,
  LICENSES_BY_ID,
  LICENSES_CATALOG,
  PRODUCTS_BY_ID,
  PRODUCTS_BY_LEGACY_ID,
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
