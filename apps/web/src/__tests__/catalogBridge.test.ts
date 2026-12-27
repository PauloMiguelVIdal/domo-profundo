import { describe, expect, it } from "vitest";
import {
  BANKS_CATALOG,
  BUILDINGS_CATALOG,
  LICENSES_CATALOG,
  PRODUCTION_RECIPES_CATALOG,
  PRODUCTS_CATALOG,
  SALES_FORMULAS_CATALOG,
} from "@domo/game-engine";
import {
  findBankAndCardByCanonical,
  getBuildingLegacyLocation,
  getProductionRecipeByCanonicalId,
  getSalesFormulaByCanonicalId,
  reaisNumberToCentsString,
  toCanonicalBankAndCard,
  toCanonicalBuildingId,
  toCanonicalProductId,
  toCanonicalRecipeId,
  toCanonicalSectorLicenseId,
  toLegacyBuildingName,
  toLegacyProductId,
  toLegacyRecipeId,
  toLegacySalesFormulaId,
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

  it("maps all 53 licenses (6 global index-0 + 47 sector) by sector + legacy index/name", () => {
    const globalLicenses = LICENSES_CATALOG.filter((l) => l.kind === "global");
    const sectorLicenses = LICENSES_CATALOG.filter((l) => l.kind === "sector");
    expect(globalLicenses).toHaveLength(6);
    expect(sectorLicenses).toHaveLength(47);
    expect(LICENSES_CATALOG).toHaveLength(53);

    for (const lic of LICENSES_CATALOG) {
      expect(
        toCanonicalSectorLicenseId(lic.sector, lic.legacySectorIndex ?? -1, lic.legacyName)
      ).toBe(lic.id);
      expect(toCanonicalSectorLicenseId(lic.sector, lic.legacySectorIndex ?? -1)).toBe(lic.id);
    }

    for (const lic of globalLicenses) {
      expect(lic.legacySectorIndex).toBe(0);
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

  it("maps all 176 production recipes (disambiguating duplicate legacy IDs) and 38 sales formulas", () => {
    expect(PRODUCTION_RECIPES_CATALOG).toHaveLength(176);
    for (const recipe of PRODUCTION_RECIPES_CATALOG) {
      const legacyBuildingName = toLegacyBuildingName(recipe.buildingId);
      expect(toCanonicalRecipeId(recipe.legacyId, legacyBuildingName)).toBe(recipe.id);
      expect(toCanonicalRecipeId(recipe.id)).toBe(recipe.id);
      expect(toLegacyRecipeId(recipe.id)).toBe(recipe.legacyId);
      expect(getProductionRecipeByCanonicalId(recipe.id)?.id).toBe(recipe.id);
    }

    expect(SALES_FORMULAS_CATALOG).toHaveLength(38);
    for (const formula of SALES_FORMULAS_CATALOG) {
      expect(toLegacySalesFormulaId(formula.id)).toBe(formula.legacyId);
      expect(getSalesFormulaByCanonicalId(formula.id)?.id).toBe(formula.id);
    }
  });
});
