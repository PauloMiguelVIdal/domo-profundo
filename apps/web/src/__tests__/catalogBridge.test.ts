import { describe, expect, it } from "vitest";
import {
  BANKS_CATALOG,
  BUILDINGS_CATALOG,
  LICENSES_CATALOG,
  PRODUCTS_CATALOG,
} from "@domo/game-engine";
import {
  findBankAndCardByCanonical,
  getBuildingLegacyLocation,
  reaisNumberToCentsString,
  toCanonicalBankAndCard,
  toCanonicalBuildingId,
  toCanonicalProductId,
  toCanonicalSectorLicenseId,
  toLegacyProductId,
} from "../lib/catalogBridge";

describe("catalogBridge", () => {
  it("round-trips all 240 canonical and legacy product IDs", () => {
    expect(PRODUCTS_CATALOG).toHaveLength(240);
    for (const product of PRODUCTS_CATALOG) {
      expect(toCanonicalProductId(product.id)).toBe(product.id);
      expect(toCanonicalProductId(product.legacyId)).toBe(product.id);
      expect(toLegacyProductId(product.id)).toBe(product.legacyId);
    }
    expect(toCanonicalProductId("produto_inexistente")).toBeNull();
  });

  it("maps all 161 buildings by canonical ID and legacy name", () => {
    expect(BUILDINGS_CATALOG).toHaveLength(161);
    for (const b of BUILDINGS_CATALOG) {
      expect(toCanonicalBuildingId(b.id)).toBe(b.id);
      expect(toCanonicalBuildingId(b.legacyName)).toBe(b.id);
      expect(getBuildingLegacyLocation(b.id)).toEqual({
        sector: b.sector,
        legacySectorIndex: b.legacySectorIndex,
        legacyName: b.legacyName,
      });
    }
    expect(toCanonicalBuildingId("Edifício Inexistente")).toBeNull();
  });

  it("maps all 47 sector licenses by sector + legacy index/name", () => {
    const sectorLicenses = LICENSES_CATALOG.filter((l) => l.kind === "sector");
    expect(sectorLicenses).toHaveLength(47);
    for (const lic of sectorLicenses) {
      expect(
        toCanonicalSectorLicenseId(lic.sector, lic.legacySectorIndex ?? -1, lic.legacyName)
      ).toBe(lic.id);
    }
  });

  it("maps all 14 banks and 42 cards bidirectionally", () => {
    expect(BANKS_CATALOG).toHaveLength(14);
    let cardsCount = 0;
    for (const bank of BANKS_CATALOG) {
      for (const card of bank.cards) {
        cardsCount += 1;
        expect(toCanonicalBankAndCard(bank.legacyId, card.legacyId)).toEqual({
          bankId: bank.id,
          cardId: card.id,
        });
        expect(findBankAndCardByCanonical(bank.id, card.id)).toEqual({ bank, card });
      }
    }
    expect(cardsCount).toBe(42);
  });

  it("converts positive reais amounts to integer cents strings", () => {
    expect(reaisNumberToCentsString(100)).toBe("10000");
    expect(reaisNumberToCentsString(1234.56)).toBe("123456");
    expect(() => reaisNumberToCentsString(0)).toThrow();
    expect(() => reaisNumberToCentsString(-10)).toThrow();
    expect(() => reaisNumberToCentsString(Number.NaN)).toThrow();
  });
});
