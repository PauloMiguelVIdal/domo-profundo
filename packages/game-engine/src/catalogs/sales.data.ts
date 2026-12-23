import type { SalesBuildingConfig, SalesFormula } from "@domo/contracts";

export const SALES_BUILDINGS_CATALOG: readonly SalesBuildingConfig[] = [
  {
    "buildingId": "acougue",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "acougue__carne_bovina",
      "acougue__frango",
      "acougue__carne_suina",
      "acougue__carne_ovino"
    ]
  },
  {
    "buildingId": "petshop",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "petshop__racao_de_vacas",
      "petshop__racao_de_aves",
      "petshop__racao_de_ovinos",
      "petshop__racao_de_porco"
    ]
  },
  {
    "buildingId": "livraria",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "livraria__livro_comum",
      "livraria__livro_premium"
    ]
  },
  {
    "buildingId": "mercado",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "mercado__racao_de_vacas",
      "mercado__racao_de_aves",
      "mercado__racao_de_ovinos",
      "mercado__racao_de_porco"
    ]
  },
  {
    "buildingId": "posto_de_combustiveis",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "posto_de_combustiveis__diesel"
    ]
  },
  {
    "buildingId": "loja_de_calcados",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_calcados__tenis_corrida",
      "loja_de_calcados__sapato_luxo"
    ]
  },
  {
    "buildingId": "loja_de_vestuario",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_vestuario__camiseta_algodao",
      "loja_de_vestuario__casaco_la",
      "loja_de_vestuario__roupas_dry_fit"
    ]
  },
  {
    "buildingId": "farmacia",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "farmacia__comprimidos_genericos",
      "farmacia__frasco_vitamina",
      "farmacia__bisnaga_tratamento",
      "farmacia__teste_laboratorial"
    ]
  },
  {
    "buildingId": "loja_de_games",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_games__console_jogos"
    ]
  },
  {
    "buildingId": "loja_de_celulares",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_celulares__smartphone_basico",
      "loja_de_celulares__smartphone_premium"
    ]
  },
  {
    "buildingId": "loja_de_gadgets_e_wearables",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_gadgets_e_wearables__smartwatch",
      "loja_de_gadgets_e_wearables__fone_ouvido"
    ]
  },
  {
    "buildingId": "loja_de_informatica",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_informatica__computador",
      "loja_de_informatica__unidade_servidor"
    ]
  },
  {
    "buildingId": "loja_de_eletronicos",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "loja_de_eletronicos__computador",
      "loja_de_eletronicos__unidade_servidor"
    ]
  },
  {
    "buildingId": "concessionaria_de_veiculos",
    "sector": "comercio",
    "capacityPerBuilding": 1000,
    "maxAvailableContractsPerLevel": 4,
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "contractRefreshDays": 30,
    "marginVariationPct": {
      "min": -5,
      "max": 10
    },
    "quantityMultiplierRange": {
      "min": 0.5,
      "max": 5
    },
    "durationDaysRange": {
      "min": 20,
      "max": 50
    },
    "levelMultiplier": {
      "level1": 1,
      "level2": 1.5,
      "level3": 2
    },
    "formulaIds": [
      "concessionaria_de_veiculos__carro_popular",
      "concessionaria_de_veiculos__carro_esportivo",
      "concessionaria_de_veiculos__carro_eletrico",
      "concessionaria_de_veiculos__hiper_carro_eletrico",
      "concessionaria_de_veiculos__caminhao_eletrico"
    ]
  }
];

export const SALES_FORMULAS_CATALOG: readonly SalesFormula[] = [
  {
    "id": "acougue__carne_bovina",
    "legacyId": "sellCarneBovina",
    "buildingId": "acougue",
    "productId": "carne_bovina",
    "baseMarginPct": 20
  },
  {
    "id": "acougue__frango",
    "legacyId": "sellFrango",
    "buildingId": "acougue",
    "productId": "frango",
    "baseMarginPct": 20
  },
  {
    "id": "acougue__carne_suina",
    "legacyId": "sellCarneSuina",
    "buildingId": "acougue",
    "productId": "carne_suina",
    "baseMarginPct": 20
  },
  {
    "id": "acougue__carne_ovino",
    "legacyId": "sellCarneOvino",
    "buildingId": "acougue",
    "productId": "carne_ovino",
    "baseMarginPct": 20
  },
  {
    "id": "petshop__racao_de_vacas",
    "legacyId": "sellRacaoDeVacas",
    "buildingId": "petshop",
    "productId": "racao_de_vacas",
    "baseMarginPct": 20
  },
  {
    "id": "petshop__racao_de_aves",
    "legacyId": "sellRacaoDePorco",
    "buildingId": "petshop",
    "productId": "racao_de_aves",
    "baseMarginPct": 20
  },
  {
    "id": "petshop__racao_de_ovinos",
    "legacyId": "sellRacaoDePorco",
    "buildingId": "petshop",
    "productId": "racao_de_ovinos",
    "baseMarginPct": 20
  },
  {
    "id": "petshop__racao_de_porco",
    "legacyId": "sellRacaoDePorco",
    "buildingId": "petshop",
    "productId": "racao_de_porco",
    "baseMarginPct": 20
  },
  {
    "id": "livraria__livro_comum",
    "legacyId": "sellLivroComum",
    "buildingId": "livraria",
    "productId": "livro_comum",
    "baseMarginPct": 20
  },
  {
    "id": "livraria__livro_premium",
    "legacyId": "sellLivroPremium",
    "buildingId": "livraria",
    "productId": "livro_premium",
    "baseMarginPct": 20
  },
  {
    "id": "mercado__racao_de_vacas",
    "legacyId": "sellracaoDeVacas",
    "buildingId": "mercado",
    "productId": "racao_de_vacas",
    "baseMarginPct": 20
  },
  {
    "id": "mercado__racao_de_aves",
    "legacyId": "sellFrango",
    "buildingId": "mercado",
    "productId": "racao_de_aves",
    "baseMarginPct": 20
  },
  {
    "id": "mercado__racao_de_ovinos",
    "legacyId": "sellCarneSuina",
    "buildingId": "mercado",
    "productId": "racao_de_ovinos",
    "baseMarginPct": 20
  },
  {
    "id": "mercado__racao_de_porco",
    "legacyId": "sellCarneOvino",
    "buildingId": "mercado",
    "productId": "racao_de_porco",
    "baseMarginPct": 20
  },
  {
    "id": "posto_de_combustiveis__diesel",
    "legacyId": "sellDiesel",
    "buildingId": "posto_de_combustiveis",
    "productId": "diesel",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_calcados__tenis_corrida",
    "legacyId": "sellTenisCorrida",
    "buildingId": "loja_de_calcados",
    "productId": "tenis_corrida",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_calcados__sapato_luxo",
    "legacyId": "sellSapatoLuxo",
    "buildingId": "loja_de_calcados",
    "productId": "sapato_luxo",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_vestuario__camiseta_algodao",
    "legacyId": "sellCamisetaAlgodão",
    "buildingId": "loja_de_vestuario",
    "productId": "camiseta_algodao",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_vestuario__casaco_la",
    "legacyId": "sellCasacoLã",
    "buildingId": "loja_de_vestuario",
    "productId": "casaco_la",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_vestuario__roupas_dry_fit",
    "legacyId": "sellRoupasDryFit",
    "buildingId": "loja_de_vestuario",
    "productId": "roupas_dry_fit",
    "baseMarginPct": 20
  },
  {
    "id": "farmacia__comprimidos_genericos",
    "legacyId": "sellComprimidosGenéricos",
    "buildingId": "farmacia",
    "productId": "comprimidos_genericos",
    "baseMarginPct": 20
  },
  {
    "id": "farmacia__frasco_vitamina",
    "legacyId": "sellFrascoVitamina",
    "buildingId": "farmacia",
    "productId": "frasco_vitamina",
    "baseMarginPct": 20
  },
  {
    "id": "farmacia__bisnaga_tratamento",
    "legacyId": "sellBisnagaTratamento",
    "buildingId": "farmacia",
    "productId": "bisnaga_tratamento",
    "baseMarginPct": 20
  },
  {
    "id": "farmacia__teste_laboratorial",
    "legacyId": "sellTesteLaboratorial",
    "buildingId": "farmacia",
    "productId": "teste_laboratorial",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_games__console_jogos",
    "legacyId": "sellConsoleJogos",
    "buildingId": "loja_de_games",
    "productId": "console_jogos",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_celulares__smartphone_basico",
    "legacyId": "sellSmartphoneBasico",
    "buildingId": "loja_de_celulares",
    "productId": "smartphone_basico",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_celulares__smartphone_premium",
    "legacyId": "sellSmartphonePremium",
    "buildingId": "loja_de_celulares",
    "productId": "smartphone_premium",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_gadgets_e_wearables__smartwatch",
    "legacyId": "sellSmartwatch",
    "buildingId": "loja_de_gadgets_e_wearables",
    "productId": "smartwatch",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_gadgets_e_wearables__fone_ouvido",
    "legacyId": "sellFoneOuvido",
    "buildingId": "loja_de_gadgets_e_wearables",
    "productId": "fone_ouvido",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_informatica__computador",
    "legacyId": "sellComputador",
    "buildingId": "loja_de_informatica",
    "productId": "computador",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_informatica__unidade_servidor",
    "legacyId": "sellUnidadeServidor",
    "buildingId": "loja_de_informatica",
    "productId": "unidade_servidor",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_eletronicos__computador",
    "legacyId": "sellComputador",
    "buildingId": "loja_de_eletronicos",
    "productId": "computador",
    "baseMarginPct": 20
  },
  {
    "id": "loja_de_eletronicos__unidade_servidor",
    "legacyId": "sellUnidadeServidor",
    "buildingId": "loja_de_eletronicos",
    "productId": "unidade_servidor",
    "baseMarginPct": 20
  },
  {
    "id": "concessionaria_de_veiculos__carro_popular",
    "legacyId": "sellCarroPopular",
    "buildingId": "concessionaria_de_veiculos",
    "productId": "carro_popular",
    "baseMarginPct": 20
  },
  {
    "id": "concessionaria_de_veiculos__carro_esportivo",
    "legacyId": "sellCarroEsportivo",
    "buildingId": "concessionaria_de_veiculos",
    "productId": "carro_esportivo",
    "baseMarginPct": 20
  },
  {
    "id": "concessionaria_de_veiculos__carro_eletrico",
    "legacyId": "sellCarroElétrico",
    "buildingId": "concessionaria_de_veiculos",
    "productId": "carro_eletrico",
    "baseMarginPct": 20
  },
  {
    "id": "concessionaria_de_veiculos__hiper_carro_eletrico",
    "legacyId": "sellHiperCarroElétrico",
    "buildingId": "concessionaria_de_veiculos",
    "productId": "hiper_carro_eletrico",
    "baseMarginPct": 20
  },
  {
    "id": "concessionaria_de_veiculos__caminhao_eletrico",
    "legacyId": "sellCaminhãoElétrico",
    "buildingId": "concessionaria_de_veiculos",
    "productId": "caminhao_eletrico",
    "baseMarginPct": 20
  }
];
