import { z } from "zod";
import {
  CentsStringSchema,
  CreditTierSchema,
  SectorCodeSchema,
  SignedCentsStringSchema,
} from "./common.js";

export const STORAGE_CATEGORIES = [
  "agricolas_secos",
  "biomassa_organicos",
  "produtos_manufaturados",
  "animais",
  "pereciveis",
  "componentes_eletronicos",
  "bens_de_alto_valor",
  "minerios",
  "quimicos",
  "fluidos",
  "componentes_industriais",
  "veiculos",
  "aeronaves",
  "produtos_digitais",
  "materiais_sensiveis",
  "energia",
] as const;

export const StorageCategorySchema = z.enum(STORAGE_CATEGORIES);
export type StorageCategory = z.infer<typeof StorageCategorySchema>;

export const BaseBuildingIdSchema = z.enum(["terrenos", "lojasP", "lojasM", "lojasG"]);
export type BaseBuildingId = z.infer<typeof BaseBuildingIdSchema>;

export const InvestmentTierSchema = z.enum(["baixa", "media", "alta"]);
export type InvestmentTier = z.infer<typeof InvestmentTierSchema>;

export const CashbackTypeSchema = z.enum(["nenhum", "todos", "especifico"]);
export type CashbackType = z.infer<typeof CashbackTypeSchema>;

export const ProductSchema = z.object({
  id: z.string().min(1),
  legacyId: z.string().min(1),
  name: z.string().min(1),
  icon: z.string(),
  unit: z.string().min(1),
  sector: SectorCodeSchema,
  storageCategory: StorageCategorySchema,
  slotSize: z.number().positive(),
  basePriceCents: CentsStringSchema.refine((v) => BigInt(v) > 0n, {
    message: "basePriceCents must be positive",
  }),
});
export type Product = z.infer<typeof ProductSchema>;

export const BaseBuildingSchema = z.object({
  id: BaseBuildingIdSchema,
  name: z.string().min(1),
  requiredTerrains: z.number().int().min(0),
  constructionCostCents: CentsStringSchema,
  dailyUnitRevenueCents: CentsStringSchema,
  monthlyFixedTaxCents: CentsStringSchema,
  revenueTaxBps: z.number().int().min(0),
});
export type BaseBuilding = z.infer<typeof BaseBuildingSchema>;

export const BuildingEfficiencyLevelsSchema = z.object({
  level1: z.number(),
  level2: z.number(),
  level3: z.number(),
});

export const BuildingEfficiencyEffectSchema = z.object({
  targetBuildingId: z.string().min(1),
  costReductionPct: BuildingEfficiencyLevelsSchema,
  revenueBoostPct: BuildingEfficiencyLevelsSchema,
});
export type BuildingEfficiencyEffect = z.infer<typeof BuildingEfficiencyEffectSchema>;

export const BuildingPowerUpLevelsSchema = z.object({
  level1: z.object({ minQuantity: z.number().int().min(0) }),
  level2: z.object({ minQuantity: z.number().int().min(0) }),
  level3: z.object({ minQuantity: z.number().int().min(0) }),
});
export type BuildingPowerUpLevels = z.infer<typeof BuildingPowerUpLevelsSchema>;

export const BuildingSchema = z.object({
  id: z.string().min(1),
  legacyName: z.string().min(1),
  legacySectorIndex: z.number().int().min(0),
  name: z.string().min(1),
  description: z.string(),
  sector: SectorCodeSchema,
  unlockingLicenseId: z.string().min(1),
  constructionCostCents: CentsStringSchema,
  // R&D buildings (e.g. research centers) intentionally have negative daily unit revenue (operating cost)
  dailyUnitRevenueCents: SignedCentsStringSchema,
  monthlyFixedTaxCents: CentsStringSchema,
  revenueTaxBps: z.number().int().min(0),
  requiredBaseBuildings: z.object({
    terrenos: z.number().int().min(0),
    lojasP: z.number().int().min(0),
    lojasM: z.number().int().min(0),
    lojasG: z.number().int().min(0),
  }),
  requiredBuildingIds: z.array(z.string().min(1)),
  constructionResourceBuildingIds: z.array(z.string().min(1)),
  relatedBuildingIds: z.array(z.string().min(1)),
  providesEfficiency: z.array(BuildingEfficiencyEffectSchema),
  receivesEfficiency: z.array(BuildingEfficiencyEffectSchema),
  powerUpLevels: BuildingPowerUpLevelsSchema,
});
export type Building = z.infer<typeof BuildingSchema>;

export const LicenseSchema = z.object({
  id: z.string().min(1),
  legacyName: z.string().min(1),
  legacySectorIndex: z.number().int().min(0).nullable(),
  kind: z.enum(["global", "sector"]),
  sector: SectorCodeSchema,
  name: z.string().min(1),
  description: z.string(),
  costCents: CentsStringSchema,
  unlockedBuildingIds: z.array(z.string().min(1)),
});
export type License = z.infer<typeof LicenseSchema>;

export const CompanyTierSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  rank: z.number().int().min(0),
  maxSectors: z.number().int().positive(),
  maxPerBuildingType: z.number().int().positive(),
  maxDistinctBuildingTypes: z.number().int().positive(),
  maxTotalBuildings: z.number().int().positive(),
  upgradeCostCents: CentsStringSchema,
  bankContractSlots: z.number().int().min(1).max(3),
  description: z.string(),
});
export type CompanyTier = z.infer<typeof CompanyTierSchema>;

export const SimultaneousActionsByLevelSchema = z.object({
  level1: z.number().int().positive(),
  level2: z.number().int().positive(),
  level3: z.number().int().positive(),
});

export const ProductionRecipeSchema = z.object({
  id: z.string().min(1),
  legacyId: z.string().min(1),
  buildingId: z.string().min(1),
  sector: SectorCodeSchema,
  name: z.string().min(1),
  capacityPerBuilding: z.number().positive(),
  durationDays: z.number().int().min(1),
  inputs: z.record(z.string().min(1), z.number().positive()),
  outputs: z.record(z.string().min(1), z.number().positive()),
});
export type ProductionRecipe = z.infer<typeof ProductionRecipeSchema>;

export const ProductionBuildingConfigSchema = z.object({
  buildingId: z.string().min(1),
  sector: SectorCodeSchema,
  maxSimultaneousActionsByLevel: SimultaneousActionsByLevelSchema,
  recipeIds: z.array(z.string().min(1)).min(1),
});
export type ProductionBuildingConfig = z.infer<typeof ProductionBuildingConfigSchema>;

export const SalesFormulaSchema = z.object({
  id: z.string().min(1),
  legacyId: z.string().min(1),
  buildingId: z.string().min(1),
  productId: z.string().min(1),
  name: z.string().min(1).optional(),
  baseMarginPct: z.number(),
});
export type SalesFormula = z.infer<typeof SalesFormulaSchema>;

export const SalesBuildingConfigSchema = z.object({
  buildingId: z.string().min(1),
  sector: SectorCodeSchema,
  capacityPerBuilding: z.number().positive(),
  maxAvailableContractsPerLevel: z.number().int().positive(),
  maxSimultaneousActionsByLevel: SimultaneousActionsByLevelSchema,
  contractRefreshDays: z.number().int().positive(),
  marginVariationPct: z.object({ min: z.number(), max: z.number() }),
  quantityMultiplierRange: z.object({ min: z.number().positive(), max: z.number().positive() }),
  durationDaysRange: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }),
  levelMultiplier: z.object({
    level1: z.number().positive(),
    level2: z.number().positive(),
    level3: z.number().positive(),
  }),
  formulaIds: z.array(z.string().min(1)).min(1),
});
export type SalesBuildingConfig = z.infer<typeof SalesBuildingConfigSchema>;

export const StorageProfileSchema = z.object({
  id: z.string().min(1),
  buildingId: z.string().min(1),
  type: z.enum(["dedicated", "variable"]),
  capacityPerBuilding: z.number().positive(),
  allowedCategories: z.array(StorageCategorySchema).min(1),
});
export type StorageProfile = z.infer<typeof StorageProfileSchema>;

export const BankCardSchema = z.object({
  id: z.string().min(1),
  legacyId: z.number().int(),
  name: z.string().min(1),
  creditTier: CreditTierSchema,
  interestTier: CreditTierSchema,
  investmentTier: InvestmentTierSchema,
  cashbackType: CashbackTypeSchema,
  // Legacy cards include non-sector labels ("crédito", "startups") preserved as-is pending product decision
  cashbackSector: z.string().min(1).nullable(),
});
export type BankCard = z.infer<typeof BankCardSchema>;

export const BankSchema = z.object({
  id: z.string().min(1),
  legacyId: z.number().int(),
  name: z.string().min(1),
  icon: z.string(),
  description: z.string(),
  cards: z.array(BankCardSchema).min(1),
});
export type Bank = z.infer<typeof BankSchema>;

export const CatalogSummarySchema = z.object({
  products: z.number().int().nonnegative(),
  baseBuildings: z.number().int().nonnegative(),
  buildings: z.number().int().nonnegative(),
  licenses: z.number().int().nonnegative(),
  globalLicenses: z.number().int().nonnegative(),
  sectorLicenses: z.number().int().nonnegative(),
  companyTiers: z.number().int().nonnegative(),
  productionBuildings: z.number().int().nonnegative(),
  productionRecipes: z.number().int().nonnegative(),
  salesBuildings: z.number().int().nonnegative(),
  salesFormulas: z.number().int().nonnegative(),
  storageCategories: z.number().int().nonnegative(),
  storageProfiles: z.number().int().nonnegative(),
  banks: z.number().int().nonnegative(),
  bankCards: z.number().int().nonnegative(),
});
export type CatalogSummary = z.infer<typeof CatalogSummarySchema>;
