import type { BaseBuilding } from "@domo/contracts";

export const BASE_BUILDINGS_CATALOG: readonly BaseBuilding[] = [
  {
    "id": "terrenos",
    "name": "Terreno",
    "requiredTerrains": 0,
    "constructionCostCents": "4000000",
    "dailyUnitRevenueCents": "13000",
    "monthlyFixedTaxCents": "150000",
    "revenueTaxBps": 200
  },
  {
    "id": "lojasP",
    "name": "Imóvel Pequeno",
    "requiredTerrains": 1,
    "constructionCostCents": "5000000",
    "dailyUnitRevenueCents": "85000",
    "monthlyFixedTaxCents": "600000",
    "revenueTaxBps": 500
  },
  {
    "id": "lojasM",
    "name": "Imóvel Médio",
    "requiredTerrains": 2,
    "constructionCostCents": "10000000",
    "dailyUnitRevenueCents": "200000",
    "monthlyFixedTaxCents": "1000000",
    "revenueTaxBps": 700
  },
  {
    "id": "lojasG",
    "name": "Imóvel Grande",
    "requiredTerrains": 3,
    "constructionCostCents": "24000000",
    "dailyUnitRevenueCents": "500000",
    "monthlyFixedTaxCents": "1500000",
    "revenueTaxBps": 1000
  }
];
