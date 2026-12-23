import { describe, expect, it } from "vitest";
import {
  BankSchema,
  BaseBuildingSchema,
  BuildingSchema,
  CompanyTierSchema,
  LicenseSchema,
  ProductSchema,
  ProductionBuildingConfigSchema,
  ProductionRecipeSchema,
  SalesBuildingConfigSchema,
  SalesFormulaSchema,
  StorageProfileSchema,
} from "@domo/contracts";
import {
  BANKS_CATALOG,
  BASE_BUILDINGS_CATALOG,
  BUILDINGS_BY_ID,
  BUILDINGS_CATALOG,
  COMPANY_TIERS_CATALOG,
  getCatalogSummary,
  LICENSES_BY_ID,
  LICENSES_CATALOG,
  PRODUCTS_BY_ID,
  PRODUCTS_CATALOG,
  PRODUCTION_BUILDINGS_CATALOG,
  PRODUCTION_RECIPES_BY_ID,
  PRODUCTION_RECIPES_CATALOG,
  SALES_BUILDINGS_CATALOG,
  SALES_FORMULAS_BY_ID,
  SALES_FORMULAS_CATALOG,
  STORAGE_CATEGORY_COSTS_CENTS,
  STORAGE_PROFILES_CATALOG,
} from "../index.js";

describe("Normalized Catalogs Integrity", () => {
  it("matches exact expected catalog counts", () => {
    expect(getCatalogSummary()).toEqual({
      products: 240,
      baseBuildings: 4,
      buildings: 161,
      licenses: 53,
      globalLicenses: 6,
      sectorLicenses: 47,
      companyTiers: 10,
      productionBuildings: 48,
      productionRecipes: 176,
      salesBuildings: 14,
      salesFormulas: 38,
      storageCategories: 16,
      storageProfiles: 88,
      banks: 14,
      bankCards: 42,
    });
  });

  it("validates every entry against its Zod contract schema", () => {
    for (const item of PRODUCTS_CATALOG) ProductSchema.parse(item);
    for (const item of BASE_BUILDINGS_CATALOG) BaseBuildingSchema.parse(item);
    for (const item of BUILDINGS_CATALOG) BuildingSchema.parse(item);
    for (const item of LICENSES_CATALOG) LicenseSchema.parse(item);
    for (const item of COMPANY_TIERS_CATALOG) CompanyTierSchema.parse(item);
    for (const item of PRODUCTION_BUILDINGS_CATALOG) ProductionBuildingConfigSchema.parse(item);
    for (const item of PRODUCTION_RECIPES_CATALOG) ProductionRecipeSchema.parse(item);
    for (const item of SALES_BUILDINGS_CATALOG) SalesBuildingConfigSchema.parse(item);
    for (const item of SALES_FORMULAS_CATALOG) SalesFormulaSchema.parse(item);
    for (const item of STORAGE_PROFILES_CATALOG) StorageProfileSchema.parse(item);
    for (const item of BANKS_CATALOG) BankSchema.parse(item);
  });

  it("has zero duplicate IDs across all catalogs", () => {
    const assertUnique = (values: readonly string[], label: string) => {
      const set = new Set(values);
      expect(set.size, `Duplicate ID found in ${label}`).toBe(values.length);
    };

    assertUnique(PRODUCTS_CATALOG.map((p) => p.id), "products.id");
    assertUnique(PRODUCTS_CATALOG.map((p) => p.legacyId), "products.legacyId");
    assertUnique(BASE_BUILDINGS_CATALOG.map((b) => b.id), "baseBuildings.id");
    assertUnique(BUILDINGS_CATALOG.map((b) => b.id), "buildings.id");
    assertUnique(BUILDINGS_CATALOG.map((b) => b.legacyName), "buildings.legacyName");
    assertUnique(LICENSES_CATALOG.map((l) => l.id), "licenses.id");
    assertUnique(COMPANY_TIERS_CATALOG.map((t) => t.key), "companyTiers.key");
    assertUnique(PRODUCTION_BUILDINGS_CATALOG.map((p) => p.buildingId), "productionBuildings.buildingId");
    assertUnique(PRODUCTION_RECIPES_CATALOG.map((r) => r.id), "productionRecipes.id");
    assertUnique(SALES_BUILDINGS_CATALOG.map((s) => s.buildingId), "salesBuildings.buildingId");
    assertUnique(SALES_FORMULAS_CATALOG.map((f) => f.id), "salesFormulas.id");
    assertUnique(STORAGE_PROFILES_CATALOG.map((s) => s.id), "storageProfiles.id");
    assertUnique(STORAGE_PROFILES_CATALOG.map((s) => s.buildingId), "storageProfiles.buildingId");
    assertUnique(BANKS_CATALOG.map((b) => b.id), "banks.id");
    assertUnique(BANKS_CATALOG.flatMap((b) => b.cards.map((c) => c.id)), "bankCards.id");
  });

  it("resolves all building and license cross-references", () => {
    for (const b of BUILDINGS_CATALOG) {
      expect(LICENSES_BY_ID.has(b.unlockingLicenseId), `Missing license ${b.unlockingLicenseId} for ${b.id}`).toBe(true);
      for (const req of b.requiredBuildingIds) {
        expect(BUILDINGS_BY_ID.has(req), `Missing requiredBuildingId ${req} for ${b.id}`).toBe(true);
      }
      for (const res of b.constructionResourceBuildingIds) {
        expect(BUILDINGS_BY_ID.has(res), `Missing constructionResourceBuildingId ${res} for ${b.id}`).toBe(true);
      }
      for (const rel of b.relatedBuildingIds) {
        expect(BUILDINGS_BY_ID.has(rel), `Missing relatedBuildingId ${rel} for ${b.id}`).toBe(true);
      }
      for (const eff of [...b.providesEfficiency, ...b.receivesEfficiency]) {
        expect(BUILDINGS_BY_ID.has(eff.targetBuildingId), `Missing efficiency target ${eff.targetBuildingId} for ${b.id}`).toBe(true);
      }
    }

    for (const l of LICENSES_CATALOG) {
      for (const bid of l.unlockedBuildingIds) {
        expect(BUILDINGS_BY_ID.has(bid), `License ${l.id} references missing building ${bid}`).toBe(true);
      }
    }
  });

  it("resolves all production and sales references cleanly", () => {
    for (const pb of PRODUCTION_BUILDINGS_CATALOG) {
      expect(BUILDINGS_BY_ID.has(pb.buildingId)).toBe(true);
      for (const rid of pb.recipeIds) {
        expect(PRODUCTION_RECIPES_BY_ID.has(rid)).toBe(true);
      }
    }

    for (const r of PRODUCTION_RECIPES_CATALOG) {
      expect(BUILDINGS_BY_ID.has(r.buildingId)).toBe(true);
      for (const pid of [...Object.keys(r.inputs), ...Object.keys(r.outputs)]) {
        expect(PRODUCTS_BY_ID.has(pid), `Recipe ${r.id} references missing product ${pid}`).toBe(true);
      }
    }

    for (const sb of SALES_BUILDINGS_CATALOG) {
      expect(BUILDINGS_BY_ID.has(sb.buildingId)).toBe(true);
      for (const fid of sb.formulaIds) {
        expect(SALES_FORMULAS_BY_ID.has(fid)).toBe(true);
      }
    }

    for (const sf of SALES_FORMULAS_CATALOG) {
      expect(BUILDINGS_BY_ID.has(sf.buildingId)).toBe(true);
      expect(PRODUCTS_BY_ID.has(sf.productId)).toBe(true);
    }
  });

  it("ensures every storage profile maps to a valid building and materiais_sensiveis has capacity", () => {
    for (const sp of STORAGE_PROFILES_CATALOG) {
      expect(BUILDINGS_BY_ID.has(sp.buildingId), `Storage ${sp.id} missing building ${sp.buildingId}`).toBe(true);
      for (const cat of sp.allowedCategories) {
        expect(cat in STORAGE_CATEGORY_COSTS_CENTS).toBe(true);
      }
    }

    const sensitiveCapacity = STORAGE_PROFILES_CATALOG.filter((sp) =>
      sp.allowedCategories.includes("materiais_sensiveis")
    ).reduce((acc, sp) => acc + sp.capacityPerBuilding, 0);
    expect(sensitiveCapacity).toBeGreaterThan(0);
  });

  it("ensures every product has a positive base price in cents and valid storage category", () => {
    for (const p of PRODUCTS_CATALOG) {
      expect(BigInt(p.basePriceCents)).toBeGreaterThan(0n);
      expect(p.storageCategory in STORAGE_CATEGORY_COSTS_CENTS).toBe(true);
    }
  });
});
