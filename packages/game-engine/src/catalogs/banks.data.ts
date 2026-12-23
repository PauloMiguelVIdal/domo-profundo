import type { Bank } from "@domo/contracts";

export const BANKS_CATALOG: readonly Bank[] = [
  {
    "id": "agro_bank",
    "legacyId": 1,
    "name": "Agro Bank",
    "icon": "🌱",
    "description": "Especialista no setor agrícola",
    "cards": [
      {
        "id": "agro_bank__agro_classic",
        "legacyId": 111,
        "name": "Agro Classic",
        "creditTier": "medio",
        "interestTier": "alto",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": "agricultura"
      },
      {
        "id": "agro_bank__agro_top",
        "legacyId": 112,
        "name": "Agro Top",
        "creditTier": "alto",
        "interestTier": "medio",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      },
      {
        "id": "agro_bank__agro_ultra",
        "legacyId": 113,
        "name": "Agro Ultra",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "baixa",
        "cashbackType": "nenhum",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "mega_credit",
    "legacyId": 2,
    "name": "Mega Credit",
    "icon": "🏛️",
    "description": "Oferece muito crédito, mas cobra juros altíssimos.",
    "cards": [
      {
        "id": "mega_credit__basic_mega",
        "legacyId": 211,
        "name": "Basic Mega",
        "creditTier": "alto",
        "interestTier": "alto",
        "investmentTier": "baixa",
        "cashbackType": "nenhum",
        "cashbackSector": null
      },
      {
        "id": "mega_credit__mega_gold",
        "legacyId": 212,
        "name": "Mega Gold",
        "creditTier": "alto",
        "interestTier": "alto",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": "crédito"
      },
      {
        "id": "mega_credit__mega_platinum",
        "legacyId": 213,
        "name": "Mega Platinum",
        "creditTier": "alto",
        "interestTier": "alto",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "tech_bank",
    "legacyId": 3,
    "name": "Tech Bank",
    "icon": "💻",
    "description": "Banco digital focado em tecnologia e inovação.",
    "cards": [
      {
        "id": "tech_bank__tech_standard",
        "legacyId": 311,
        "name": "Tech Standard",
        "creditTier": "baixo",
        "interestTier": "medio",
        "investmentTier": "alta",
        "cashbackType": "especifico",
        "cashbackSector": "tecnologia"
      },
      {
        "id": "tech_bank__tech_premium",
        "legacyId": 312,
        "name": "Tech Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      },
      {
        "id": "tech_bank__tech_ultra",
        "legacyId": 313,
        "name": "Tech Ultra",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "especifico",
        "cashbackSector": "startups"
      }
    ]
  },
  {
    "id": "steel_bank",
    "legacyId": 4,
    "name": "Steel Bank",
    "icon": "⚙️",
    "description": "Especializado em financiar o setor industrial.",
    "cards": [
      {
        "id": "steel_bank__steel_classic",
        "legacyId": 401,
        "name": "Steel Classic",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "baixa",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "steel_bank__steel_premium",
        "legacyId": 402,
        "name": "Steel Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "steel_bank__steel_ultra",
        "legacyId": 403,
        "name": "Steel Ultra",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "energy_plus",
    "legacyId": 5,
    "name": "Energy Plus",
    "icon": "⚡",
    "description": "Banco sustentável com foco em energia renovável.",
    "cards": [
      {
        "id": "energy_plus__energy_basic",
        "legacyId": 501,
        "name": "Energy Basic",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "energy_plus__energy_premium",
        "legacyId": 502,
        "name": "Energy Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "energy_plus__energy_ultra",
        "legacyId": 503,
        "name": "Energy Ultra",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "especifico",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "prime_capital",
    "legacyId": 6,
    "name": "Prime Capital",
    "icon": "💎",
    "description": "Banco premium com serviços exclusivos para grandes investidores.",
    "cards": [
      {
        "id": "prime_capital__prime_basic",
        "legacyId": 601,
        "name": "Prime Basic",
        "creditTier": "alto",
        "interestTier": "alto",
        "investmentTier": "media",
        "cashbackType": "nenhum",
        "cashbackSector": null
      },
      {
        "id": "prime_capital__prime_gold",
        "legacyId": 602,
        "name": "Prime Gold",
        "creditTier": "alto",
        "interestTier": "alto",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "prime_capital__prime_ultra",
        "legacyId": 603,
        "name": "Prime Ultra",
        "creditTier": "alto",
        "interestTier": "alto",
        "investmentTier": "alta",
        "cashbackType": "especifico",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "imob_bank",
    "legacyId": 7,
    "name": "Imob Bank",
    "icon": "🏠",
    "description": "Especialista em financiamento imobiliário e terrenos.",
    "cards": [
      {
        "id": "imob_bank__imob_classic",
        "legacyId": 701,
        "name": "Imob Classic",
        "creditTier": "medio",
        "interestTier": "medio",
        "investmentTier": "baixa",
        "cashbackType": "nenhum",
        "cashbackSector": null
      },
      {
        "id": "imob_bank__imob_premium",
        "legacyId": 702,
        "name": "Imob Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "imob_bank__imob_ultra",
        "legacyId": 703,
        "name": "Imob Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "green_energy",
    "legacyId": 8,
    "name": "Green Energy",
    "icon": "🌿",
    "description": "Foco em investimentos sustentáveis e energia verde.",
    "cards": [
      {
        "id": "green_energy__green_basic",
        "legacyId": 801,
        "name": "Green Basic",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "baixa",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "green_energy__green_premium",
        "legacyId": 802,
        "name": "Green Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "green_energy__green_ultra",
        "legacyId": 803,
        "name": "Green Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "future_tech",
    "legacyId": 10,
    "name": "Future Tech",
    "icon": "🤖",
    "description": "Banco digital futurista focado em inovações tecnológicas.",
    "cards": [
      {
        "id": "future_tech__future_basic",
        "legacyId": 1001,
        "name": "Future Basic",
        "creditTier": "baixo",
        "interestTier": "medio",
        "investmentTier": "baixa",
        "cashbackType": "nenhum",
        "cashbackSector": null
      },
      {
        "id": "future_tech__future_premium",
        "legacyId": 1002,
        "name": "Future Premium",
        "creditTier": "medio",
        "interestTier": "medio",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "future_tech__future_ultra",
        "legacyId": 1003,
        "name": "Future Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "ocean_bank",
    "legacyId": 11,
    "name": "Ocean Bank",
    "icon": "🌊",
    "description": "Banco com foco em sustentabilidade marítima e investimentos em oceanos.",
    "cards": [
      {
        "id": "ocean_bank__ocean_basic",
        "legacyId": 1101,
        "name": "Ocean Basic",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "baixa",
        "cashbackType": "nenhum",
        "cashbackSector": null
      },
      {
        "id": "ocean_bank__ocean_premium",
        "legacyId": 1102,
        "name": "Ocean Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "ocean_bank__ocean_ultra",
        "legacyId": 1103,
        "name": "Ocean Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "solar_bank",
    "legacyId": 12,
    "name": "Solar Bank",
    "icon": "☀️",
    "description": "Banco sustentável com foco em energia solar e limpa.",
    "cards": [
      {
        "id": "solar_bank__solar_bright",
        "legacyId": 1201,
        "name": "Solar Bright",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "solar_bank__solar_premium",
        "legacyId": 1202,
        "name": "Solar Premium",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "solar_bank__solar_ultra",
        "legacyId": 1203,
        "name": "Solar Ultra",
        "creditTier": "medio",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "crypto_bank",
    "legacyId": 13,
    "name": "Crypto Bank",
    "icon": "🪙",
    "description": "Focado em criptoativos e investimentos digitais.",
    "cards": [
      {
        "id": "crypto_bank__crypto_basic",
        "legacyId": 1301,
        "name": "Crypto Basic",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "crypto_bank__crypto_premium",
        "legacyId": 1302,
        "name": "Crypto Premium",
        "creditTier": "medio",
        "interestTier": "medio",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      },
      {
        "id": "crypto_bank__crypto_ultra",
        "legacyId": 1303,
        "name": "Crypto Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "agro_bank_plus",
    "legacyId": 14,
    "name": "Agro Bank Plus",
    "icon": "🌱",
    "description": "Versão avançada do Agro Bank, com mais crédito e benefícios.",
    "cards": [
      {
        "id": "agro_bank_plus__agro_plus_basic",
        "legacyId": 1401,
        "name": "Agro Plus Basic",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "agro_bank_plus__agro_plus_premium",
        "legacyId": 1402,
        "name": "Agro Plus Premium",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "todos",
        "cashbackSector": null
      },
      {
        "id": "agro_bank_plus__agro_plus_ultra",
        "legacyId": 1403,
        "name": "Agro Plus Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  },
  {
    "id": "tech_future",
    "legacyId": 15,
    "name": "Tech Future",
    "icon": "💻",
    "description": "Banco digital focado em tecnologia e inovação futura.",
    "cards": [
      {
        "id": "tech_future__tech_basic",
        "legacyId": 1501,
        "name": "Tech Basic",
        "creditTier": "baixo",
        "interestTier": "baixo",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "tech_future__tech_premium",
        "legacyId": 1502,
        "name": "Tech Premium",
        "creditTier": "medio",
        "interestTier": "medio",
        "investmentTier": "media",
        "cashbackType": "especifico",
        "cashbackSector": null
      },
      {
        "id": "tech_future__tech_ultra",
        "legacyId": 1503,
        "name": "Tech Ultra",
        "creditTier": "alto",
        "interestTier": "baixo",
        "investmentTier": "alta",
        "cashbackType": "todos",
        "cashbackSector": null
      }
    ]
  }
];
