import type { CompanyTier } from "@domo/contracts";

export const COMPANY_TIERS_CATALOG: readonly CompanyTier[] = [
  {
    "key": "empreendimento_individual",
    "name": "Empreendimento Individual",
    "rank": 0,
    "maxSectors": 2,
    "maxPerBuildingType": 3,
    "maxDistinctBuildingTypes": 3,
    "maxTotalBuildings": 5,
    "upgradeCostCents": "0",
    "bankContractSlots": 1,
    "description": "Uma pequena operação para iniciar seu negócio com recursos limitados."
  },
  {
    "key": "sociedade_limitada",
    "name": "Sociedade Limitada",
    "rank": 1,
    "maxSectors": 3,
    "maxPerBuildingType": 5,
    "maxDistinctBuildingTypes": 5,
    "maxTotalBuildings": 15,
    "upgradeCostCents": "20000000",
    "bankContractSlots": 1,
    "description": "Uma empresa com capacidade maior de investimento e gestão."
  },
  {
    "key": "empresa_regional",
    "name": "Empresa Regional",
    "rank": 2,
    "maxSectors": 3,
    "maxPerBuildingType": 7,
    "maxDistinctBuildingTypes": 7,
    "maxTotalBuildings": 25,
    "upgradeCostCents": "50000000",
    "bankContractSlots": 1,
    "description": "Expansão para atuação em toda a região, com maior diversidade de edificações."
  },
  {
    "key": "companhia_local",
    "name": "Companhia Local",
    "rank": 3,
    "maxSectors": 4,
    "maxPerBuildingType": 10,
    "maxDistinctBuildingTypes": 9,
    "maxTotalBuildings": 40,
    "upgradeCostCents": "100000000",
    "bankContractSlots": 2,
    "description": "Um porte sólido para consolidar presença local e maior faturamento."
  },
  {
    "key": "empresa_estadual",
    "name": "Empresa Estadual",
    "rank": 4,
    "maxSectors": 5,
    "maxPerBuildingType": 12,
    "maxDistinctBuildingTypes": 12,
    "maxTotalBuildings": 60,
    "upgradeCostCents": "250000000",
    "bankContractSlots": 2,
    "description": "Capacidade para expandir em todo o estado, com grande diversidade de negócios."
  },
  {
    "key": "companhia_nacional",
    "name": "Companhia Nacional",
    "rank": 5,
    "maxSectors": 5,
    "maxPerBuildingType": 20,
    "maxDistinctBuildingTypes": 40,
    "maxTotalBuildings": 100,
    "upgradeCostCents": "500000000",
    "bankContractSlots": 2,
    "description": "Empresa com alcance nacional, gerando grande volume de operações."
  },
  {
    "key": "corporacao_multissetorial",
    "name": "Corporação Multissetorial",
    "rank": 6,
    "maxSectors": 6,
    "maxPerBuildingType": 40,
    "maxDistinctBuildingTypes": 50,
    "maxTotalBuildings": 300,
    "upgradeCostCents": "1000000000",
    "bankContractSlots": 3,
    "description": "Corporação de grande porte, com atuação em múltiplos setores e alto faturamento."
  },
  {
    "key": "grupo_empresarial",
    "name": "Grupo Empresarial",
    "rank": 7,
    "maxSectors": 6,
    "maxPerBuildingType": 55,
    "maxDistinctBuildingTypes": 70,
    "maxTotalBuildings": 500,
    "upgradeCostCents": "2000000000",
    "bankContractSlots": 3,
    "description": "Grupo com alcance estratégico nacional e diversificação de negócios."
  },
  {
    "key": "conglomerado_global",
    "name": "Conglomerado Global",
    "rank": 8,
    "maxSectors": 6,
    "maxPerBuildingType": 70,
    "maxDistinctBuildingTypes": 100,
    "maxTotalBuildings": 1000,
    "upgradeCostCents": "4000000000",
    "bankContractSlots": 3,
    "description": "Empresa de alcance internacional, com domínio de múltiplos mercados."
  },
  {
    "key": "mega_holding",
    "name": "Mega Holding",
    "rank": 9,
    "maxSectors": 6,
    "maxPerBuildingType": 100,
    "maxDistinctBuildingTypes": 160,
    "maxTotalBuildings": 1000000,
    "upgradeCostCents": "8000000000",
    "bankContractSlots": 3,
    "description": "Holding máxima, sem limites de operação, capaz de dominar todo o mercado."
  }
];
