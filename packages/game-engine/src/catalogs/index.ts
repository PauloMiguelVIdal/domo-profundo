import type {
  Bank,
  BaseBuilding,
  Building,
  CatalogSummary,
  CompanyTier,
  License,
  Product,
  ProductionBuildingConfig,
  ProductionRecipe,
  SalesBuildingConfig,
  SalesFormula,
  StorageProfile,
} from "@domo/contracts";
import { STORAGE_CATEGORY_COSTS_CENTS } from "./storageCategories.js";
import { PRODUCTS_CATALOG } from "./products.data.js";
import { BASE_BUILDINGS_CATALOG } from "./baseBuildings.data.js";
import { BUILDINGS_CATALOG } from "./buildings.data.js";
import { LICENSES_CATALOG } from "./licenses.data.js";
import { COMPANY_TIERS_CATALOG } from "./companyTiers.data.js";
import { PRODUCTION_BUILDINGS_CATALOG, PRODUCTION_RECIPES_CATALOG } from "./production.data.js";
import { SALES_BUILDINGS_CATALOG, SALES_FORMULAS_CATALOG } from "./sales.data.js";
import { STORAGE_PROFILES_CATALOG } from "./storage.data.js";
import { BANKS_CATALOG } from "./banks.data.js";

export {
  STORAGE_CATEGORY_COSTS_CENTS,
  PRODUCTS_CATALOG,
  BASE_BUILDINGS_CATALOG,
  BUILDINGS_CATALOG,
  LICENSES_CATALOG,
  COMPANY_TIERS_CATALOG,
  PRODUCTION_BUILDINGS_CATALOG,
  PRODUCTION_RECIPES_CATALOG,
  SALES_BUILDINGS_CATALOG,
  SALES_FORMULAS_CATALOG,
  STORAGE_PROFILES_CATALOG,
  BANKS_CATALOG,
};

export const PRODUCTS_BY_ID: ReadonlyMap<string, Product> = new Map(
  PRODUCTS_CATALOG.map((p) => [p.id, p])
);

export const PRODUCTS_BY_LEGACY_ID: ReadonlyMap<string, Product> = new Map(
  PRODUCTS_CATALOG.map((p) => [p.legacyId, p])
);

export const BASE_BUILDINGS_BY_ID: ReadonlyMap<string, BaseBuilding> = new Map(
  BASE_BUILDINGS_CATALOG.map((b) => [b.id, b])
);

export const BUILDINGS_BY_ID: ReadonlyMap<string, Building> = new Map(
  BUILDINGS_CATALOG.map((b) => [b.id, b])
);

export const BUILDINGS_BY_LEGACY_NAME: ReadonlyMap<string, Building> = new Map(
  BUILDINGS_CATALOG.map((b) => [b.legacyName, b])
);

export const LICENSES_BY_ID: ReadonlyMap<string, License> = new Map(
  LICENSES_CATALOG.map((l) => [l.id, l])
);

export const COMPANY_TIERS_BY_KEY: ReadonlyMap<string, CompanyTier> = new Map(
  COMPANY_TIERS_CATALOG.map((t) => [t.key, t])
);

export const PRODUCTION_BUILDINGS_BY_ID: ReadonlyMap<string, ProductionBuildingConfig> = new Map(
  PRODUCTION_BUILDINGS_CATALOG.map((p) => [p.buildingId, p])
);

export const PRODUCTION_RECIPES_BY_ID: ReadonlyMap<string, ProductionRecipe> = new Map(
  PRODUCTION_RECIPES_CATALOG.map((r) => [r.id, r])
);

export const SALES_BUILDINGS_BY_ID: ReadonlyMap<string, SalesBuildingConfig> = new Map(
  SALES_BUILDINGS_CATALOG.map((s) => [s.buildingId, s])
);

export const SALES_FORMULAS_BY_ID: ReadonlyMap<string, SalesFormula> = new Map(
  SALES_FORMULAS_CATALOG.map((f) => [f.id, f])
);

export const STORAGE_PROFILES_BY_BUILDING_ID: ReadonlyMap<string, StorageProfile> = new Map(
  STORAGE_PROFILES_CATALOG.map((s) => [s.buildingId, s])
);

export const BANKS_BY_ID: ReadonlyMap<string, Bank> = new Map(
  BANKS_CATALOG.map((b) => [b.id, b])
);

export function getCatalogSummary(): CatalogSummary {
  const globalLicenses = LICENSES_CATALOG.filter((l) => l.kind === "global").length;
  const sectorLicenses = LICENSES_CATALOG.filter((l) => l.kind === "sector").length;
  return {
    products: PRODUCTS_CATALOG.length,
    baseBuildings: BASE_BUILDINGS_CATALOG.length,
    buildings: BUILDINGS_CATALOG.length,
    licenses: LICENSES_CATALOG.length,
    globalLicenses,
    sectorLicenses,
    companyTiers: COMPANY_TIERS_CATALOG.length,
    productionBuildings: PRODUCTION_BUILDINGS_CATALOG.length,
    productionRecipes: PRODUCTION_RECIPES_CATALOG.length,
    salesBuildings: SALES_BUILDINGS_CATALOG.length,
    salesFormulas: SALES_FORMULAS_CATALOG.length,
    storageCategories: Object.keys(STORAGE_CATEGORY_COSTS_CENTS).length,
    storageProfiles: STORAGE_PROFILES_CATALOG.length,
    banks: BANKS_CATALOG.length,
    bankCards: BANKS_CATALOG.reduce((acc, b) => acc + b.cards.length, 0),
  };
}
