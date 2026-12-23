import type { ProductionBuildingConfig, ProductionRecipe } from "@domo/contracts";

export const PRODUCTION_BUILDINGS_CATALOG: readonly ProductionBuildingConfig[] = [
  {
    "buildingId": "plantacao_de_graos",
    "sector": "agricultura",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "plantacao_milho",
      "plantacao_trigo",
      "plantacao_soja",
      "plantacao_algodao"
    ]
  },
  {
    "buildingId": "fazenda_de_vacas",
    "sector": "agricultura",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "reproducao_vacas",
      "abate_vacas"
    ]
  },
  {
    "buildingId": "granja_de_aves",
    "sector": "agricultura",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "reproducao_aves",
      "abate_aves"
    ]
  },
  {
    "buildingId": "criacao_de_ovinos",
    "sector": "agricultura",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "reproducao_ovinos",
      "abate_ovinos",
      "la_ovinos"
    ]
  },
  {
    "buildingId": "plantacao_de_eucalipto",
    "sector": "agricultura",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "reproducao_eucalipto",
      "derrubar_eucalipto"
    ]
  },
  {
    "buildingId": "serraria",
    "sector": "agricultura",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "cortar_eucalipto",
      "cortar_nativo",
      "descascar_eucalipto",
      "descascar_nativo"
    ]
  },
  {
    "buildingId": "fabrica_de_racoes",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "racao_ovinos",
      "racao_porco",
      "racao_vacas",
      "racao_aves"
    ]
  },
  {
    "buildingId": "fabrica_de_fertilizantes",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "fertilizante_plantacao",
      "fertilizante_florestal"
    ]
  },
  {
    "buildingId": "fabrica_de_celulose",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "celulose_eucalipto",
      "celulose_nativa"
    ]
  },
  {
    "buildingId": "fabrica_de_papel",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "papel_kraft",
      "papel_branco"
    ]
  },
  {
    "buildingId": "fabrica_de_livros",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "livro_comum",
      "livro_premium"
    ]
  },
  {
    "buildingId": "fabrica_textil",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "fiacao_algodao",
      "fiacao_la",
      "tecido_tecnico",
      "tratamento_couro"
    ]
  },
  {
    "buildingId": "fabrica_de_calcados",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "tenis_corrida",
      "sapato_casual",
      "sapato_luxo"
    ]
  },
  {
    "buildingId": "fabrica_de_roupas",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "confeccao_casual",
      "casaco_de_grife",
      "roupas_dryfit"
    ]
  },
  {
    "buildingId": "fabrica_de_embalagens",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "caixa_papelao_kraft",
      "sacola_papelao",
      "caixa_pequena_papelao",
      "sacas_industriais"
    ]
  },
  {
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "sintese_acidos",
      "eletrolise_sal",
      "aditivos_nylon",
      "linha_pigmentacao",
      "linha_adesivos",
      "silicio_puro",
      "carbono_ativado",
      "purificacao_arsenio",
      "purificacao_litio",
      "sintetizacao_grafite"
    ]
  },
  {
    "buildingId": "refinaria",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "destilacao_leve",
      "destilacao_media",
      "cracker_gas",
      "tratamento_enxofre",
      "destilacao_oleos"
    ]
  },
  {
    "buildingId": "fabrica_de_plasticos",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "plasticos_engenharia",
      "resina_epoxi",
      "moldagem_abs",
      "sopro_pet",
      "extrusao_pvc"
    ]
  },
  {
    "buildingId": "laboratorio_farmaceutico",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "extracao_alcaloides",
      "destilacao_terpenos",
      "sintese_p_a",
      "processamento_amido"
    ]
  },
  {
    "buildingId": "fabrica_de_medicamentos",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "remedios_genericos",
      "suplementos_vitaminicos",
      "producao_pomadas_medicinais",
      "teste_laboratorial"
    ]
  },
  {
    "buildingId": "biofabrica",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "cultura_fermentacao"
    ]
  },
  {
    "buildingId": "alto_forno",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "prod_coque",
      "fusao_ferro",
      "refino_aco_basico",
      "prod_silicio_metalugico"
    ]
  },
  {
    "buildingId": "usina_siderurgica",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "reciclagem_aco",
      "aco_alta_pureza",
      "refino_cobre",
      "fundicao_chumbo"
    ]
  },
  {
    "buildingId": "fundicao_de_aluminio",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "criando_lingote_a",
      "bronze_industrial_fundicao_de_aluminio"
    ]
  },
  {
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "bronze_industrial_fabrica_de_ligas_metalicas",
      "latao_eletrico",
      "superligas_termicas",
      "contatos_prata",
      "titanio_refinado",
      "solda_eletronica",
      "aco_manganes",
      "imas_neodimio",
      "prod_liga_de_ouro"
    ]
  },
  {
    "buildingId": "industria_de_componentes_mecanicos",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "usinagem_transmissao",
      "valvulas_controle",
      "sistema_rotacao",
      "engrenagens_torque"
    ]
  },
  {
    "buildingId": "fabrica_de_chapas_metalicas",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "laminacao_aco",
      "extrusao_aluminio",
      "painel_aeroespacial",
      "blindagem_balistica"
    ]
  },
  {
    "buildingId": "fabrica_de_estruturas_metalicas",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "vigas_estruturais",
      "kit_hidraulico",
      "estrutura_aero_naval",
      "suporte_paineis"
    ]
  },
  {
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "kit_carroceria",
      "kit_alta_performance",
      "modulo_cabine",
      "conjunto_suspensao",
      "mecanismo_articulacao",
      "prod_secao_casco"
    ]
  },
  {
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "motor_standard",
      "produzir_motor_eletrico",
      "produzir_motor_aviao",
      "propulsor_criogenico",
      "prod_motor_navio",
      "motor_pulso"
    ]
  },
  {
    "buildingId": "fabrica_de_semicondutores",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "prod_wafer_silicio",
      "prod_wafer_potencia",
      "arseneto_galio",
      "celula_fotovoltaica_fabrica_de_semicondutores"
    ]
  },
  {
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "chip_automacao",
      "cpu_alta_performance",
      "unidade_neural_ia",
      "prod_controlador_carga",
      "prod_chip_rf",
      "sensores_bio",
      "prod_unidades_navegacao",
      "chip_geo_mineradores",
      "microcontroladores_fabrica_de_chips",
      "nucleos_nucleares",
      "prod_memoria_flash"
    ]
  },
  {
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "placa_controle_industrial",
      "placa_mae_alta_densidade",
      "prod_placa_gestao_energia",
      "prod_placa_telecom_satelite",
      "prod_computador_voo",
      "prod_placa_industrial",
      "microcontroladores_fabrica_de_placas_eletronicas"
    ]
  },
  {
    "buildingId": "fabrica_de_eletronicos",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "modulos_interface",
      "sistema_visao_digital",
      "sistema_sonda_terreno",
      "dispositivos_diagnostico",
      "kit_perifericos"
    ]
  },
  {
    "buildingId": "fabrica_de_baterias",
    "sector": "energia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "celula_litio",
      "bateria_ev",
      "pack_estacionario",
      "bateria_small"
    ]
  },
  {
    "buildingId": "fabrica_de_turbinas_eolicas",
    "sector": "energia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "gerador_eolico"
    ]
  },
  {
    "buildingId": "fabrica_de_paineis_solares",
    "sector": "energia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "celula_fotovoltaica_fabrica_de_paineis_solares"
    ]
  },
  {
    "buildingId": "centro_de_reciclagem_de_baterias",
    "sector": "energia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "reciclagem_baterias"
    ]
  },
  {
    "buildingId": "fabrica_de_robos",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "braco_robotico_industrial",
      "androide_servico",
      "prod_drone_logistico",
      "sonda_exploratoria"
    ]
  },
  {
    "buildingId": "fabrica_de_automoveis",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "veiculo_popular",
      "prod_carro_esportivo",
      "maquina_pesada"
    ]
  },
  {
    "buildingId": "montadora_de_veiculos_eletricos",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "veiculo_popular_eletrico",
      "carro_esportivo_eletrico",
      "prod_caminhao_eletrico"
    ]
  },
  {
    "buildingId": "fabrica_de_aeronaves",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "producao_jato_comercial",
      "prod_aviao_cargueiro",
      "prod_caca_defesa"
    ]
  },
  {
    "buildingId": "fabrica_de_foguetes",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "producao_satelite_comunicacao",
      "prod_sonda_espacial",
      "prod_foguete_lancamento"
    ]
  },
  {
    "buildingId": "estaleiro",
    "sector": "industria",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "prod_navio_conteineres",
      "prod_navio_tanque",
      "prod_navio_pesquisa"
    ]
  },
  {
    "buildingId": "fabrica_de_smartphones",
    "sector": "tecnologia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "smartphone_standard",
      "prod_smartphone_premium"
    ]
  },
  {
    "buildingId": "fabrica_de_computadores",
    "sector": "tecnologia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "prod_computador",
      "racks_servidor"
    ]
  },
  {
    "buildingId": "fabrica_de_consoles_de_jogos",
    "sector": "tecnologia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "prod_consoles",
      "prod_controle"
    ]
  },
  {
    "buildingId": "fabrica_de_dispositivos_vestiveis",
    "sector": "tecnologia",
    "maxSimultaneousActionsByLevel": {
      "level1": 1,
      "level2": 2,
      "level3": 3
    },
    "recipeIds": [
      "relogios_inteligentes",
      "prod_fones_ouvidos"
    ]
  }
];

export const PRODUCTION_RECIPES_CATALOG: readonly ProductionRecipe[] = [
  {
    "id": "plantacao_milho",
    "legacyId": "plantação_milho",
    "buildingId": "plantacao_de_graos",
    "sector": "agricultura",
    "name": "Plantação De Milho",
    "capacityPerBuilding": 100,
    "durationDays": 90,
    "inputs": {
      "semente_milho": 10,
      "fertilizante_plantacao": 1
    },
    "outputs": {
      "milho": 20,
      "semente_milho": 5
    }
  },
  {
    "id": "plantacao_trigo",
    "legacyId": "plantação_trigo",
    "buildingId": "plantacao_de_graos",
    "sector": "agricultura",
    "name": "Plantação De Trigo",
    "capacityPerBuilding": 100,
    "durationDays": 100,
    "inputs": {
      "semente_trigo": 10,
      "fertilizante_plantacao": 1
    },
    "outputs": {
      "trigo": 20,
      "semente_trigo": 5
    }
  },
  {
    "id": "plantacao_soja",
    "legacyId": "plantação_soja",
    "buildingId": "plantacao_de_graos",
    "sector": "agricultura",
    "name": "Plantação De Soja",
    "capacityPerBuilding": 100,
    "durationDays": 120,
    "inputs": {
      "semente_soja": 10,
      "fertilizante_plantacao": 1
    },
    "outputs": {
      "soja": 20,
      "semente_soja": 5
    }
  },
  {
    "id": "plantacao_algodao",
    "legacyId": "plantação_algodão",
    "buildingId": "plantacao_de_graos",
    "sector": "agricultura",
    "name": "Plantação De Algodão",
    "capacityPerBuilding": 100,
    "durationDays": 150,
    "inputs": {
      "semente_algodao": 10,
      "fertilizante_plantacao": 1
    },
    "outputs": {
      "algodao": 20,
      "semente_algodao": 5
    }
  },
  {
    "id": "reproducao_vacas",
    "legacyId": "reproducao_vacas",
    "buildingId": "fazenda_de_vacas",
    "sector": "agricultura",
    "name": "Reprodução",
    "capacityPerBuilding": 20,
    "durationDays": 270,
    "inputs": {
      "vaca": 2,
      "racao_de_vacas": 5
    },
    "outputs": {
      "vaca": 3,
      "esterco": 10
    }
  },
  {
    "id": "abate_vacas",
    "legacyId": "abate_vacas",
    "buildingId": "fazenda_de_vacas",
    "sector": "agricultura",
    "name": "Abate",
    "capacityPerBuilding": 80,
    "durationDays": 30,
    "inputs": {
      "vaca": 1
    },
    "outputs": {
      "couro": 6,
      "carne_bovina": 10
    }
  },
  {
    "id": "reproducao_aves",
    "legacyId": "reproducao_aves",
    "buildingId": "granja_de_aves",
    "sector": "agricultura",
    "name": "Reprodução",
    "capacityPerBuilding": 50,
    "durationDays": 45,
    "inputs": {
      "galinha": 10,
      "racao_de_aves": 5
    },
    "outputs": {
      "galinha": 30
    }
  },
  {
    "id": "abate_aves",
    "legacyId": "abate_aves",
    "buildingId": "granja_de_aves",
    "sector": "agricultura",
    "name": "Abate",
    "capacityPerBuilding": 500,
    "durationDays": 14,
    "inputs": {
      "galinha": 1
    },
    "outputs": {
      "frango": 8
    }
  },
  {
    "id": "reproducao_ovinos",
    "legacyId": "reproducao_ovinos",
    "buildingId": "criacao_de_ovinos",
    "sector": "agricultura",
    "name": "Reprodução",
    "capacityPerBuilding": 30,
    "durationDays": 150,
    "inputs": {
      "ovelha": 2,
      "racao_de_ovinos": 5
    },
    "outputs": {
      "ovelha": 3,
      "esterco": 10
    }
  },
  {
    "id": "abate_ovinos",
    "legacyId": "abate_ovinos",
    "buildingId": "criacao_de_ovinos",
    "sector": "agricultura",
    "name": "Abate",
    "capacityPerBuilding": 80,
    "durationDays": 21,
    "inputs": {
      "ovelha": 1
    },
    "outputs": {
      "carne_ovino": 15
    }
  },
  {
    "id": "la_ovinos",
    "legacyId": "lã_ovinos",
    "buildingId": "criacao_de_ovinos",
    "sector": "agricultura",
    "name": "Lã",
    "capacityPerBuilding": 150,
    "durationDays": 90,
    "inputs": {
      "ovelha": 1
    },
    "outputs": {
      "ovelha": 1,
      "la": 5
    }
  },
  {
    "id": "reproducao_eucalipto",
    "legacyId": "reproducao_eucalipto",
    "buildingId": "plantacao_de_eucalipto",
    "sector": "agricultura",
    "name": "Crescimento Eucalipto",
    "capacityPerBuilding": 20,
    "durationDays": 365,
    "inputs": {
      "arvore_eucalipto": 4,
      "fertilizante_florestal": 10
    },
    "outputs": {
      "arvore_eucalipto": 20
    }
  },
  {
    "id": "derrubar_eucalipto",
    "legacyId": "derrubar_eucalipto",
    "buildingId": "plantacao_de_eucalipto",
    "sector": "agricultura",
    "name": "Explorar Nativa",
    "capacityPerBuilding": 60,
    "durationDays": 30,
    "inputs": {
      "arvore_nativa": 1
    },
    "outputs": {
      "tora_nativa": 5
    }
  },
  {
    "id": "cortar_eucalipto",
    "legacyId": "cortar_eucalipto",
    "buildingId": "serraria",
    "sector": "agricultura",
    "name": "Serrar Nativa",
    "capacityPerBuilding": 80,
    "durationDays": 20,
    "inputs": {
      "tora_nativa": 4
    },
    "outputs": {
      "cavaco_madeira_nativa": 20,
      "serragem": 10
    }
  },
  {
    "id": "cortar_nativo",
    "legacyId": "cortar_nativo",
    "buildingId": "serraria",
    "sector": "agricultura",
    "name": "Cortar Eucalipto em Toras",
    "capacityPerBuilding": 80,
    "durationDays": 15,
    "inputs": {
      "arvore_eucalipto": 1
    },
    "outputs": {
      "tora_eucalipto": 5,
      "serragem": 10
    }
  },
  {
    "id": "descascar_eucalipto",
    "legacyId": "descascar_eucalipto",
    "buildingId": "serraria",
    "sector": "agricultura",
    "name": "Serrar Nativa (Toras)",
    "capacityPerBuilding": 80,
    "durationDays": 20,
    "inputs": {
      "arvore_nativa": 1
    },
    "outputs": {
      "tora_nativa": 4,
      "serragem": 10
    }
  },
  {
    "id": "descascar_nativo",
    "legacyId": "descascar_nativo",
    "buildingId": "serraria",
    "sector": "agricultura",
    "name": "Cavaco De Eucalipto",
    "capacityPerBuilding": 80,
    "durationDays": 15,
    "inputs": {
      "tora_eucalipto": 4
    },
    "outputs": {
      "cavaco_eucalipto": 20,
      "serragem": 10
    }
  },
  {
    "id": "racao_ovinos",
    "legacyId": "ração_ovinos",
    "buildingId": "fabrica_de_racoes",
    "sector": "industria",
    "name": "Produção Ração Ovinos",
    "capacityPerBuilding": 40,
    "durationDays": 15,
    "inputs": {
      "milho": 25,
      "trigo": 25
    },
    "outputs": {
      "racao_de_ovinos": 100
    }
  },
  {
    "id": "racao_porco",
    "legacyId": "ração_porco",
    "buildingId": "fabrica_de_racoes",
    "sector": "industria",
    "name": "Produção Ração Porco",
    "capacityPerBuilding": 40,
    "durationDays": 15,
    "inputs": {
      "milho": 35,
      "trigo": 15
    },
    "outputs": {
      "racao_de_porco": 100
    }
  },
  {
    "id": "racao_vacas",
    "legacyId": "ração_vacas",
    "buildingId": "fabrica_de_racoes",
    "sector": "industria",
    "name": "Produção Ração Vacas",
    "capacityPerBuilding": 40,
    "durationDays": 15,
    "inputs": {
      "milho": 22,
      "trigo": 28
    },
    "outputs": {
      "racao_de_vacas": 100
    }
  },
  {
    "id": "racao_aves",
    "legacyId": "ração_aves",
    "buildingId": "fabrica_de_racoes",
    "sector": "industria",
    "name": "Produção Ração Aves",
    "capacityPerBuilding": 40,
    "durationDays": 15,
    "inputs": {
      "milho": 30,
      "trigo": 20
    },
    "outputs": {
      "racao_de_aves": 100
    }
  },
  {
    "id": "fertilizante_plantacao",
    "legacyId": "fertilizante_plantação",
    "buildingId": "fabrica_de_fertilizantes",
    "sector": "industria",
    "name": "Produção Fertilizante De Plantação",
    "capacityPerBuilding": 50,
    "durationDays": 20,
    "inputs": {
      "esterco": 20
    },
    "outputs": {
      "fertilizante_plantacao": 2
    }
  },
  {
    "id": "fertilizante_florestal",
    "legacyId": "fertilizante_florestal",
    "buildingId": "fabrica_de_fertilizantes",
    "sector": "industria",
    "name": "Produção Fertilizante Florestal",
    "capacityPerBuilding": 50,
    "durationDays": 20,
    "inputs": {
      "esterco": 20
    },
    "outputs": {
      "fertilizante_florestal": 2
    }
  },
  {
    "id": "celulose_eucalipto",
    "legacyId": "celulose_eucalipto",
    "buildingId": "fabrica_de_celulose",
    "sector": "industria",
    "name": "Produção Celulose Por Eucalipto",
    "capacityPerBuilding": 19,
    "durationDays": 45,
    "inputs": {
      "cavaco_eucalipto": 40,
      "soda_caustica": 5,
      "acido_sulfurico": 2
    },
    "outputs": {
      "fardo_celulose": 25,
      "biomassa_liquida": 5
    }
  },
  {
    "id": "celulose_nativa",
    "legacyId": "celulose_Nativa",
    "buildingId": "fabrica_de_celulose",
    "sector": "industria",
    "name": "Produção Celulose Por Madeira Nativa",
    "capacityPerBuilding": 15,
    "durationDays": 45,
    "inputs": {
      "cavaco_madeira_nativa": 60,
      "soda_caustica": 10,
      "acido_sulfurico": 5
    },
    "outputs": {
      "fardo_celulose": 15,
      "biomassa_liquida": 25
    }
  },
  {
    "id": "papel_kraft",
    "legacyId": "papel_kraft",
    "buildingId": "fabrica_de_papel",
    "sector": "industria",
    "name": "Produção De Papel Kraft",
    "capacityPerBuilding": 7,
    "durationDays": 30,
    "inputs": {
      "fardo_celulose": 20
    },
    "outputs": {
      "bobina_kraft": 60
    }
  },
  {
    "id": "papel_branco",
    "legacyId": "papel_branco",
    "buildingId": "fabrica_de_papel",
    "sector": "industria",
    "name": "Produção De Papel Branco",
    "capacityPerBuilding": 6,
    "durationDays": 30,
    "inputs": {
      "fardo_celulose": 20,
      "cloro": 10
    },
    "outputs": {
      "bobina_branco": 45
    }
  },
  {
    "id": "livro_comum",
    "legacyId": "livro_comum",
    "buildingId": "fabrica_de_livros",
    "sector": "industria",
    "name": "Produção De Livro Comum",
    "capacityPerBuilding": 60,
    "durationDays": 20,
    "inputs": {
      "bobina_branco": 1,
      "tinta_industrial": 1
    },
    "outputs": {
      "livro_comum": 200
    }
  },
  {
    "id": "livro_premium",
    "legacyId": "livro_premium",
    "buildingId": "fabrica_de_livros",
    "sector": "industria",
    "name": "Produção De Livro Premium",
    "capacityPerBuilding": 30,
    "durationDays": 25,
    "inputs": {
      "bobina_branco": 1,
      "tinta_industrial": 1,
      "couro": 1
    },
    "outputs": {
      "livro_premium": 55
    }
  },
  {
    "id": "fiacao_algodao",
    "legacyId": "fiação_algodão",
    "buildingId": "fabrica_textil",
    "sector": "industria",
    "name": "Produção De Fiação De Algodão",
    "capacityPerBuilding": 59,
    "durationDays": 20,
    "inputs": {
      "algodao": 40,
      "soda_caustica": 1
    },
    "outputs": {
      "fio_algodao": 28
    }
  },
  {
    "id": "fiacao_la",
    "legacyId": "fiação_Lã",
    "buildingId": "fabrica_textil",
    "sector": "industria",
    "name": "Produção De Fiação De Lã",
    "capacityPerBuilding": 40,
    "durationDays": 20,
    "inputs": {
      "la": 10,
      "soda_caustica": 1
    },
    "outputs": {
      "fio_la": 9
    }
  },
  {
    "id": "tecido_tecnico",
    "legacyId": "tecido_tecnico",
    "buildingId": "fabrica_textil",
    "sector": "industria",
    "name": "Produção De Tecido Técnico (Dry-Fit)",
    "capacityPerBuilding": 35,
    "durationDays": 25,
    "inputs": {
      "polimero": 5,
      "aditivo_de_nylon": 3
    },
    "outputs": {
      "tecido_tecnico": 11
    }
  },
  {
    "id": "tratamento_couro",
    "legacyId": "tratamento_couro",
    "buildingId": "fabrica_textil",
    "sector": "industria",
    "name": "Produção De Couro Premium",
    "capacityPerBuilding": 25,
    "durationDays": 30,
    "inputs": {
      "couro": 10,
      "tinta_industrial": 2,
      "sais_de_cromo": 2
    },
    "outputs": {
      "couro_premium": 25
    }
  },
  {
    "id": "tenis_corrida",
    "legacyId": "tenis_corrida",
    "buildingId": "fabrica_de_calcados",
    "sector": "industria",
    "name": "Produção De Tênis De Corrida",
    "capacityPerBuilding": 35,
    "durationDays": 25,
    "inputs": {
      "tecido_tecnico": 2,
      "polimero": 4,
      "caixa_pequena_papelao": 10
    },
    "outputs": {
      "tenis_corrida": 50
    }
  },
  {
    "id": "sapato_casual",
    "legacyId": "sapato_casual",
    "buildingId": "fabrica_de_calcados",
    "sector": "industria",
    "name": "Produção De Tênis Casual",
    "capacityPerBuilding": 35,
    "durationDays": 25,
    "inputs": {
      "fio_algodao": 10,
      "polimero": 15,
      "caixa_pequena_papelao": 10
    },
    "outputs": {
      "tenis_corrida": 45
    }
  },
  {
    "id": "sapato_luxo",
    "legacyId": "sapato_luxo",
    "buildingId": "fabrica_de_calcados",
    "sector": "industria",
    "name": "Produção De Sapato De Luxo",
    "capacityPerBuilding": 25,
    "durationDays": 30,
    "inputs": {
      "couro_premium": 5,
      "polimero": 2,
      "caixa_pequena_papelao": 10
    },
    "outputs": {
      "sapato_luxo": 55
    }
  },
  {
    "id": "confeccao_casual",
    "legacyId": "confecção_casual",
    "buildingId": "fabrica_de_roupas",
    "sector": "industria",
    "name": "Produção De Confecção Casual",
    "capacityPerBuilding": 42,
    "durationDays": 20,
    "inputs": {
      "fio_algodao": 3,
      "tinta_industrial": 1,
      "sacola_papelao": 5
    },
    "outputs": {
      "camiseta_algodao": 350
    }
  },
  {
    "id": "casaco_de_grife",
    "legacyId": "casaco_de_grife",
    "buildingId": "fabrica_de_roupas",
    "sector": "industria",
    "name": "Produção De Casaco De Grife",
    "capacityPerBuilding": 26,
    "durationDays": 25,
    "inputs": {
      "fio_la": 4,
      "tinta_industrial": 1,
      "sacola_papelao": 10
    },
    "outputs": {
      "casaco_la": 130
    }
  },
  {
    "id": "roupas_dryfit",
    "legacyId": "roupas_dryfit",
    "buildingId": "fabrica_de_roupas",
    "sector": "industria",
    "name": "Produção De Roupas DryFit",
    "capacityPerBuilding": 22,
    "durationDays": 25,
    "inputs": {
      "tecido_tecnico": 3,
      "tinta_industrial": 1,
      "sacola_papelao": 10
    },
    "outputs": {
      "roupas_dry_fit": 150
    }
  },
  {
    "id": "caixa_papelao_kraft",
    "legacyId": "caixa_papelão_kraft",
    "buildingId": "fabrica_de_embalagens",
    "sector": "industria",
    "name": "Produção De Caixa Papelão",
    "capacityPerBuilding": 41,
    "durationDays": 20,
    "inputs": {
      "bobina_kraft": 1,
      "cola_industrial": 2
    },
    "outputs": {
      "caixa_papelao": 85
    }
  },
  {
    "id": "sacola_papelao",
    "legacyId": "sacola_papelão",
    "buildingId": "fabrica_de_embalagens",
    "sector": "industria",
    "name": "Produção De Sacolas De Varejo",
    "capacityPerBuilding": 30,
    "durationDays": 20,
    "inputs": {
      "bobina_branco": 2,
      "tinta_industrial": 1
    },
    "outputs": {
      "sacola_papelao": 90
    }
  },
  {
    "id": "caixa_pequena_papelao",
    "legacyId": "caixa_pequena_papelão",
    "buildingId": "fabrica_de_embalagens",
    "sector": "industria",
    "name": "Produção De Caixa Pequena De Varejo",
    "capacityPerBuilding": 10,
    "durationDays": 30,
    "inputs": {
      "bobina_branco": 30,
      "tinta_industrial": 15,
      "polimero": 10
    },
    "outputs": {
      "caixa_pequena_papelao": 40
    }
  },
  {
    "id": "sacas_industriais",
    "legacyId": "sacas_industriais",
    "buildingId": "fabrica_de_embalagens",
    "sector": "industria",
    "name": "Produção De Sacas Industriais",
    "capacityPerBuilding": 30,
    "durationDays": 20,
    "inputs": {
      "polimero": 3,
      "fio_industrial": 2
    },
    "outputs": {
      "sacas_industriais": 85
    }
  },
  {
    "id": "sintese_acidos",
    "legacyId": "síntese_acidos",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Síntese De Ácidos",
    "capacityPerBuilding": 30,
    "durationDays": 30,
    "inputs": {
      "enxofre_bruto": 10
    },
    "outputs": {
      "acido_sulfurico": 7
    }
  },
  {
    "id": "eletrolise_sal",
    "legacyId": "eletrólise_sal",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Eletrólise De Sal",
    "capacityPerBuilding": 25,
    "durationDays": 30,
    "inputs": {
      "sal": 10
    },
    "outputs": {
      "soda_caustica": 5,
      "cloro": 4
    }
  },
  {
    "id": "aditivos_nylon",
    "legacyId": "aditivos_Nylon",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Produção De Aditivos De Nylon",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "acido_sulfurico": 2,
      "benzeno": 5
    },
    "outputs": {
      "aditivo_de_nylon": 8
    }
  },
  {
    "id": "linha_pigmentacao",
    "legacyId": "linha_pigmentação",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Produção De Linha De Pigmentação",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "benzeno": 5,
      "pigmento": 5
    },
    "outputs": {
      "tinta_industrial": 6
    }
  },
  {
    "id": "linha_adesivos",
    "legacyId": "linha_adesivos",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Produção De Linha de Adesivos",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "benzeno": 5,
      "polimero": 2
    },
    "outputs": {
      "cola_industrial": 13
    }
  },
  {
    "id": "silicio_puro",
    "legacyId": "silício_puro",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Refino De Silício De Alta Pureza",
    "capacityPerBuilding": 12,
    "durationDays": 45,
    "inputs": {
      "silicio_metalugico": 10,
      "cloro": 5
    },
    "outputs": {
      "silicio_puro": 2
    }
  },
  {
    "id": "carbono_ativado",
    "legacyId": "carbono_ativado",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Produção De Carbono Ativado",
    "capacityPerBuilding": 10,
    "durationDays": 45,
    "inputs": {
      "carvao_refinado": 20,
      "acido_sulfurico": 2
    },
    "outputs": {
      "nanotubo_carbono": 1
    }
  },
  {
    "id": "purificacao_arsenio",
    "legacyId": "purificação_arsênio",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Purificação De Arsênio",
    "capacityPerBuilding": 15,
    "durationDays": 35,
    "inputs": {
      "arsenio_bruto": 8,
      "cloro": 2
    },
    "outputs": {
      "arsenio_puro": 1
    }
  },
  {
    "id": "purificacao_litio",
    "legacyId": "purificaçãoLítio",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Purificação De Lítio",
    "capacityPerBuilding": 10,
    "durationDays": 40,
    "inputs": {
      "minerio_de_litio": 5,
      "acido_sulfurico": 2
    },
    "outputs": {
      "litio_puro": 2
    }
  },
  {
    "id": "sintetizacao_grafite",
    "legacyId": "sintetizaçãoGrafite",
    "buildingId": "fabrica_de_quimicos_especializados",
    "sector": "industria",
    "name": "Sintetização De Grafite",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "carvao_refinado": 30
    },
    "outputs": {
      "grafite_industrial": 4
    }
  },
  {
    "id": "destilacao_leve",
    "legacyId": "destilação_leve",
    "buildingId": "refinaria",
    "sector": "industria",
    "name": "Destilação Leve",
    "capacityPerBuilding": 80,
    "durationDays": 20,
    "inputs": {
      "petroleo_bruto": 100
    },
    "outputs": {
      "nafta": 30,
      "benzeno": 15
    }
  },
  {
    "id": "destilacao_media",
    "legacyId": "destilação_média",
    "buildingId": "refinaria",
    "sector": "industria",
    "name": "Destilação Média",
    "capacityPerBuilding": 80,
    "durationDays": 20,
    "inputs": {
      "petroleo_bruto": 100
    },
    "outputs": {
      "diesel": 35,
      "solvente": 10
    }
  },
  {
    "id": "cracker_gas",
    "legacyId": "cracker_gás",
    "buildingId": "refinaria",
    "sector": "industria",
    "name": "Cracker De Nafta (Polímero)",
    "capacityPerBuilding": 50,
    "durationDays": 25,
    "inputs": {
      "nafta": 20
    },
    "outputs": {
      "polimero": 45
    }
  },
  {
    "id": "tratamento_enxofre",
    "legacyId": "tratamento_enxofre",
    "buildingId": "refinaria",
    "sector": "industria",
    "name": "Tratamento De Enxofre",
    "capacityPerBuilding": 60,
    "durationDays": 20,
    "inputs": {
      "petroleo_bruto": 20
    },
    "outputs": {
      "enxofre_bruto": 20
    }
  },
  {
    "id": "destilacao_oleos",
    "legacyId": "destilaçãoÓleos",
    "buildingId": "refinaria",
    "sector": "industria",
    "name": "Destilação De Óleos",
    "capacityPerBuilding": 80,
    "durationDays": 20,
    "inputs": {
      "petroleo_bruto": 10
    },
    "outputs": {
      "oleo_base": 20
    }
  },
  {
    "id": "plasticos_engenharia",
    "legacyId": "plásticos_engenharia",
    "buildingId": "fabrica_de_plasticos",
    "sector": "industria",
    "name": "Plásticos De Engenharia",
    "capacityPerBuilding": 15,
    "durationDays": 35,
    "inputs": {
      "polimero": 20,
      "aditivo_de_nylon": 10
    },
    "outputs": {
      "polimero_reforcado": 10
    }
  },
  {
    "id": "resina_epoxi",
    "legacyId": "resinaEpóxi",
    "buildingId": "fabrica_de_plasticos",
    "sector": "industria",
    "name": "Resina Epóxi",
    "capacityPerBuilding": 30,
    "durationDays": 30,
    "inputs": {
      "nafta": 10,
      "benzeno": 10
    },
    "outputs": {
      "resina_industrial": 30
    }
  },
  {
    "id": "moldagem_abs",
    "legacyId": "moldagemABS",
    "buildingId": "fabrica_de_plasticos",
    "sector": "industria",
    "name": "Moldagem De ABS",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "polimero": 20,
      "aditivo_de_nylon": 15
    },
    "outputs": {
      "termoplastico_rigido": 23
    }
  },
  {
    "id": "sopro_pet",
    "legacyId": "soproPET",
    "buildingId": "fabrica_de_plasticos",
    "sector": "industria",
    "name": "Sopro De PET",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "polimero": 30,
      "solvente": 10
    },
    "outputs": {
      "resina_embalagem": 47
    }
  },
  {
    "id": "extrusao_pvc",
    "legacyId": "extrusãoPVC",
    "buildingId": "fabrica_de_plasticos",
    "sector": "industria",
    "name": "Extrusão De PVC",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "polimero": 30,
      "cloro": 10
    },
    "outputs": {
      "plastico_isolante": 24
    }
  },
  {
    "id": "extracao_alcaloides",
    "legacyId": "extração_alcaloides",
    "buildingId": "laboratorio_farmaceutico",
    "sector": "industria",
    "name": "Extração De Alcaloides",
    "capacityPerBuilding": 10,
    "durationDays": 45,
    "inputs": {
      "erva_analgesica": 20,
      "solvente": 2
    },
    "outputs": {
      "extrato_alivio": 2
    }
  },
  {
    "id": "destilacao_terpenos",
    "legacyId": "destilação_terpenos",
    "buildingId": "laboratorio_farmaceutico",
    "sector": "industria",
    "name": "Destilação De Terpenos",
    "capacityPerBuilding": 10,
    "durationDays": 45,
    "inputs": {
      "planta_antissepticas": 20,
      "solvente": 2
    },
    "outputs": {
      "oleo_antimicrobiano": 3
    }
  },
  {
    "id": "sintese_p_a",
    "legacyId": "síntese_p.a.",
    "buildingId": "laboratorio_farmaceutico",
    "sector": "industria",
    "name": "Síntese De P.A.",
    "capacityPerBuilding": 15,
    "durationDays": 40,
    "inputs": {
      "benzeno": 5,
      "acido_sulfurico": 2
    },
    "outputs": {
      "p_asintetico": 2
    }
  },
  {
    "id": "processamento_amido",
    "legacyId": "processamento_amido",
    "buildingId": "laboratorio_farmaceutico",
    "sector": "industria",
    "name": "Processamento De Amido",
    "capacityPerBuilding": 8,
    "durationDays": 35,
    "inputs": {
      "milho": 40
    },
    "outputs": {
      "excipiente_farmaceutico": 1
    }
  },
  {
    "id": "remedios_genericos",
    "legacyId": "remédios_genéricos",
    "buildingId": "fabrica_de_medicamentos",
    "sector": "industria",
    "name": "Produção De Remédios Genéricos",
    "capacityPerBuilding": 8,
    "durationDays": 30,
    "inputs": {
      "p_asintetico": 15,
      "excipiente_farmaceutico": 20
    },
    "outputs": {
      "comprimidos_genericos": 5000
    }
  },
  {
    "id": "suplementos_vitaminicos",
    "legacyId": "suplementos_vitamínicos",
    "buildingId": "fabrica_de_medicamentos",
    "sector": "industria",
    "name": "Suplementos Vitamínicos",
    "capacityPerBuilding": 8,
    "durationDays": 30,
    "inputs": {
      "extrato_alivio": 20,
      "excipiente_farmaceutico": 10
    },
    "outputs": {
      "frasco_vitamina": 1750
    }
  },
  {
    "id": "producao_pomadas_medicinais",
    "legacyId": "produçãoPomadasMedicinais",
    "buildingId": "fabrica_de_medicamentos",
    "sector": "industria",
    "name": "Produção De Pomadas Medicinais",
    "capacityPerBuilding": 10,
    "durationDays": 30,
    "inputs": {
      "oleo_antimicrobiano": 10,
      "solvente": 5
    },
    "outputs": {
      "bisnaga_tratamento": 600
    }
  },
  {
    "id": "teste_laboratorial",
    "legacyId": "teste_laboratorial",
    "buildingId": "fabrica_de_medicamentos",
    "sector": "industria",
    "name": "Produção De Teste Laboratorial",
    "capacityPerBuilding": 5,
    "durationDays": 45,
    "inputs": {
      "enzima_industrial": 1,
      "cloro": 10
    },
    "outputs": {
      "teste_laboratorial": 2
    }
  },
  {
    "id": "cultura_fermentacao",
    "legacyId": "culturaFermentação",
    "buildingId": "biofabrica",
    "sector": "industria",
    "name": "Produção De Cultura De Fermentação",
    "capacityPerBuilding": 12,
    "durationDays": 60,
    "inputs": {
      "milho": 40
    },
    "outputs": {
      "enzima_industrial": 1
    }
  },
  {
    "id": "prod_coque",
    "legacyId": "prodCoque",
    "buildingId": "alto_forno",
    "sector": "industria",
    "name": "Produção De Coque",
    "capacityPerBuilding": 60,
    "durationDays": 20,
    "inputs": {
      "carvao": 40
    },
    "outputs": {
      "carvao_refinado": 35
    }
  },
  {
    "id": "fusao_ferro",
    "legacyId": "fusãoFerro",
    "buildingId": "alto_forno",
    "sector": "industria",
    "name": "Fusão De Ferro",
    "capacityPerBuilding": 50,
    "durationDays": 30,
    "inputs": {
      "minerio_ferro": 60,
      "carvao_refinado": 25
    },
    "outputs": {
      "ferro_gusa": 120
    }
  },
  {
    "id": "refino_aco_basico",
    "legacyId": "refinoAçoBásico",
    "buildingId": "alto_forno",
    "sector": "industria",
    "name": "Refino De Aço Básico",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "ferro_gusa": 40,
      "acido_sulfurico": 10
    },
    "outputs": {
      "lingote_aco": 75
    }
  },
  {
    "id": "prod_silicio_metalugico",
    "legacyId": "ProdSilícioMetalúgico",
    "buildingId": "alto_forno",
    "sector": "industria",
    "name": "Produção De Silício Metalúrgico",
    "capacityPerBuilding": 30,
    "durationDays": 35,
    "inputs": {
      "minerio_de_quartzo": 40,
      "carvao_refinado": 20
    },
    "outputs": {
      "silicio_metalugico": 25
    }
  },
  {
    "id": "reciclagem_aco",
    "legacyId": "reciclagemAço",
    "buildingId": "usina_siderurgica",
    "sector": "industria",
    "name": "Reciclagem De Aço",
    "capacityPerBuilding": 80,
    "durationDays": 20,
    "inputs": {
      "residuos_metalicos": 40
    },
    "outputs": {
      "lingote_aco": 8
    }
  },
  {
    "id": "aco_alta_pureza",
    "legacyId": "açoAltaPureza",
    "buildingId": "usina_siderurgica",
    "sector": "industria",
    "name": "Produção De Aço De Alta Pureza",
    "capacityPerBuilding": 30,
    "durationDays": 35,
    "inputs": {
      "lingote_aco": 40,
      "cloro": 10
    },
    "outputs": {
      "aco_refinado": 22
    }
  },
  {
    "id": "refino_cobre",
    "legacyId": "refinoCobre",
    "buildingId": "usina_siderurgica",
    "sector": "industria",
    "name": "Refino De Cobre",
    "capacityPerBuilding": 30,
    "durationDays": 35,
    "inputs": {
      "minerio_de_cobre": 40,
      "acido_sulfurico": 10
    },
    "outputs": {
      "lingote_de_cobre": 23,
      "arsenio_bruto": 5
    }
  },
  {
    "id": "fundicao_chumbo",
    "legacyId": "fundiçãoChumbo",
    "buildingId": "usina_siderurgica",
    "sector": "industria",
    "name": "Fundição De Chumbo",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "minerio_de_chumbo": 40,
      "carvao_refinado": 10
    },
    "outputs": {
      "lingote_chumbo": 15
    }
  },
  {
    "id": "criando_lingote_a",
    "legacyId": "criandoLingoteA",
    "buildingId": "fundicao_de_aluminio",
    "sector": "industria",
    "name": "Produção de Alumínio (Bauxita)",
    "capacityPerBuilding": 80,
    "durationDays": 30,
    "inputs": {
      "bauxita": 60
    },
    "outputs": {
      "lingote_aluminio": 10
    }
  },
  {
    "id": "bronze_industrial_fundicao_de_aluminio",
    "legacyId": "bronzeIndustrial",
    "buildingId": "fundicao_de_aluminio",
    "sector": "industria",
    "name": "Produção De Bronze Industrial",
    "capacityPerBuilding": 40,
    "durationDays": 35,
    "inputs": {
      "lingote_de_cobre": 20,
      "minerio_de_estanho": 10
    },
    "outputs": {
      "liga_de_bronze": 18
    }
  },
  {
    "id": "bronze_industrial_fabrica_de_ligas_metalicas",
    "legacyId": "bronzeIndustrial",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Bronze Industrial",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "lingote_de_cobre": 20,
      "minerio_de_estanho": 10
    },
    "outputs": {
      "liga_de_bronze": 25
    }
  },
  {
    "id": "latao_eletrico",
    "legacyId": "latãoElétrico",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Latão Elétrico",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "lingote_de_cobre": 20,
      "minerio_de_zinco": 10
    },
    "outputs": {
      "liga_de_latao": 18
    }
  },
  {
    "id": "superligas_termicas",
    "legacyId": "superligasTérmicas",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Superligas Térmicas",
    "capacityPerBuilding": 10,
    "durationDays": 45,
    "inputs": {
      "minerio_de_cobalto": 15,
      "minerio_de_niquel": 10,
      "aco_refinado": 5
    },
    "outputs": {
      "superliga_termica": 9
    }
  },
  {
    "id": "contatos_prata",
    "legacyId": "contatosPrata",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Contatos De Prata",
    "capacityPerBuilding": 20,
    "durationDays": 35,
    "inputs": {
      "minerio_de_prata": 20,
      "lingote_de_cobre": 10
    },
    "outputs": {
      "contato_de_prata": 31
    }
  },
  {
    "id": "titanio_refinado",
    "legacyId": "titânioRefinado",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Titânio Refinado",
    "capacityPerBuilding": 12,
    "durationDays": 40,
    "inputs": {
      "minerio_de_titanio": 30,
      "cloro": 10
    },
    "outputs": {
      "lingote_titanio": 32
    }
  },
  {
    "id": "solda_eletronica",
    "legacyId": "soldaEletrônica",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Solda Eletrônica",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "minerio_de_estanho": 20,
      "minerio_de_prata": 10
    },
    "outputs": {
      "liga_de_solda": 28
    }
  },
  {
    "id": "aco_manganes",
    "legacyId": "açoManganês",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Aço Manganês",
    "capacityPerBuilding": 8,
    "durationDays": 40,
    "inputs": {
      "lingote_aco": 30,
      "minerio_de_manganes": 10,
      "carvao_refinado": 5
    },
    "outputs": {
      "aco_balistico": 35
    }
  },
  {
    "id": "imas_neodimio",
    "legacyId": "ÍmãsNeodímio",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Bloco Magnético",
    "capacityPerBuilding": 15,
    "durationDays": 35,
    "inputs": {
      "ferro_gusa": 10,
      "minerio_neodimio": 15
    },
    "outputs": {
      "bloco_magnetico": 20
    }
  },
  {
    "id": "prod_liga_de_ouro",
    "legacyId": "prodLigaDeOuro",
    "buildingId": "fabrica_de_ligas_metalicas",
    "sector": "industria",
    "name": "Produção De Liga De Ouro",
    "capacityPerBuilding": 3,
    "durationDays": 60,
    "inputs": {
      "minerio_de_ouro": 10,
      "minerio_de_niquel": 5,
      "minerio_de_cobalto": 5
    },
    "outputs": {
      "liga_de_ouro": 3
    }
  },
  {
    "id": "usinagem_transmissao",
    "legacyId": "usinagemTransmissão",
    "buildingId": "industria_de_componentes_mecanicos",
    "sector": "industria",
    "name": "Usinagem de Transmissão",
    "capacityPerBuilding": 25,
    "durationDays": 30,
    "inputs": {
      "lingote_aco": 15,
      "oleo_base": 5
    },
    "outputs": {
      "engrenagem": 8
    }
  },
  {
    "id": "valvulas_controle",
    "legacyId": "válvulasControle",
    "buildingId": "industria_de_componentes_mecanicos",
    "sector": "industria",
    "name": "Válvulas de Controle",
    "capacityPerBuilding": 25,
    "durationDays": 25,
    "inputs": {
      "lingote_aco": 5,
      "liga_de_latao": 5
    },
    "outputs": {
      "pistao_hidraulico": 55
    }
  },
  {
    "id": "sistema_rotacao",
    "legacyId": "sistemaRotação",
    "buildingId": "industria_de_componentes_mecanicos",
    "sector": "industria",
    "name": "Sistema de Rotação",
    "capacityPerBuilding": 25,
    "durationDays": 30,
    "inputs": {
      "lingote_aco": 10,
      "oleo_base": 5
    },
    "outputs": {
      "rolamento": 6
    }
  },
  {
    "id": "engrenagens_torque",
    "legacyId": "engrenagensTorque",
    "buildingId": "industria_de_componentes_mecanicos",
    "sector": "industria",
    "name": "Engrenagens De Torque",
    "capacityPerBuilding": 15,
    "durationDays": 35,
    "inputs": {
      "lingote_aco": 15,
      "minerio_de_manganes": 5
    },
    "outputs": {
      "redutor_carga": 10
    }
  },
  {
    "id": "laminacao_aco",
    "legacyId": "laminaçãoAço",
    "buildingId": "fabrica_de_chapas_metalicas",
    "sector": "industria",
    "name": "Laminação de Aço",
    "capacityPerBuilding": 50,
    "durationDays": 25,
    "inputs": {
      "lingote_aco": 20
    },
    "outputs": {
      "aco_refinado": 5
    }
  },
  {
    "id": "extrusao_aluminio",
    "legacyId": "extrusãoAlumínio",
    "buildingId": "fabrica_de_chapas_metalicas",
    "sector": "industria",
    "name": "Extrusão De Alumínio",
    "capacityPerBuilding": 50,
    "durationDays": 25,
    "inputs": {
      "lingote_aluminio": 20
    },
    "outputs": {
      "viga_h": 7
    }
  },
  {
    "id": "painel_aeroespacial",
    "legacyId": "painélAeroespacial",
    "buildingId": "fabrica_de_chapas_metalicas",
    "sector": "industria",
    "name": "Painél Aeroespacial",
    "capacityPerBuilding": 8,
    "durationDays": 40,
    "inputs": {
      "superliga_termica": 15,
      "lingote_titanio": 5
    },
    "outputs": {
      "chapa_alta_tensao": 16
    }
  },
  {
    "id": "blindagem_balistica",
    "legacyId": "blindagemBalística",
    "buildingId": "fabrica_de_chapas_metalicas",
    "sector": "industria",
    "name": "Blindagem Balística",
    "capacityPerBuilding": 10,
    "durationDays": 35,
    "inputs": {
      "aco_balistico": 10,
      "lingote_chumbo": 5
    },
    "outputs": {
      "aco_inox": 50
    }
  },
  {
    "id": "vigas_estruturais",
    "legacyId": "vigasEstruturais",
    "buildingId": "fabrica_de_estruturas_metalicas",
    "sector": "industria",
    "name": "Vigas Estruturais",
    "capacityPerBuilding": 30,
    "durationDays": 25,
    "inputs": {
      "aco_refinado": 10
    },
    "outputs": {
      "viga_h": 18
    }
  },
  {
    "id": "kit_hidraulico",
    "legacyId": "kitHidráulico",
    "buildingId": "fabrica_de_estruturas_metalicas",
    "sector": "industria",
    "name": "Kit Hidráulico",
    "capacityPerBuilding": 8,
    "durationDays": 40,
    "inputs": {
      "lingote_aco": 10,
      "polimero_reforcado": 5
    },
    "outputs": {
      "braco_hidraulico": 1
    }
  },
  {
    "id": "estrutura_aero_naval",
    "legacyId": "estruturaAeroNaval",
    "buildingId": "fabrica_de_estruturas_metalicas",
    "sector": "industria",
    "name": "Estrutura Aero/Naval",
    "capacityPerBuilding": 3,
    "durationDays": 60,
    "inputs": {
      "chapa_alta_tensao": 20,
      "resina_industrial": 5
    },
    "outputs": {
      "celula_fuselagem": 1
    }
  },
  {
    "id": "suporte_paineis",
    "legacyId": "suportePainéis",
    "buildingId": "fabrica_de_estruturas_metalicas",
    "sector": "industria",
    "name": "Suportes de Painéis",
    "capacityPerBuilding": 30,
    "durationDays": 25,
    "inputs": {
      "lingote_aluminio": 10,
      "polimero_reforcado": 5
    },
    "outputs": {
      "trelica_leve": 20
    }
  },
  {
    "id": "kit_carroceria",
    "legacyId": "kitCarroceria",
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "name": "Kit de Carroceria",
    "capacityPerBuilding": 30,
    "durationDays": 30,
    "inputs": {
      "chapa_aco": 15,
      "termoplastico_rigido": 5
    },
    "outputs": {
      "chassi_standard": 10
    }
  },
  {
    "id": "kit_alta_performance",
    "legacyId": "kitAltaPerformance",
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "name": "Kit De Alta Performance",
    "capacityPerBuilding": 10,
    "durationDays": 40,
    "inputs": {
      "chapa_aluminio": 15,
      "polimero_reforcado": 5
    },
    "outputs": {
      "chassi_luxo": 5
    }
  },
  {
    "id": "modulo_cabine",
    "legacyId": "móduloCabine",
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "name": "Módulo De Cabine",
    "capacityPerBuilding": 15,
    "durationDays": 30,
    "inputs": {
      "painel_de_controle": 5,
      "plastico_isolante": 5
    },
    "outputs": {
      "cockpit": 12
    }
  },
  {
    "id": "conjunto_suspensao",
    "legacyId": "conjuntoSuspensão",
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "name": "Conjunto de Suspensão",
    "capacityPerBuilding": 40,
    "durationDays": 25,
    "inputs": {
      "chapa_aco": 10,
      "pistao_hidraulico": 5
    },
    "outputs": {
      "amortecedor": 10
    }
  },
  {
    "id": "mecanismo_articulacao",
    "legacyId": "mecanismoArticulação",
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "name": "Mecanismo de Articulação",
    "capacityPerBuilding": 5,
    "durationDays": 45,
    "inputs": {
      "valvula_hidraulica": 5,
      "pistao_hidraulico": 10
    },
    "outputs": {
      "braco_hidraulico": 1
    }
  },
  {
    "id": "prod_secao_casco",
    "legacyId": "prodSeçãoCasco",
    "buildingId": "fabrica_de_pecas_automotivas",
    "sector": "industria",
    "name": "Produção Seção Casco",
    "capacityPerBuilding": 8,
    "durationDays": 45,
    "inputs": {
      "placa_reforcada": 3,
      "liga_de_bronze": 10
    },
    "outputs": {
      "secao_casco": 1
    }
  },
  {
    "id": "motor_standard",
    "legacyId": "motorStandard",
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "name": "Produção De Motor A Combustão",
    "capacityPerBuilding": 25,
    "durationDays": 30,
    "inputs": {
      "lingote_aco": 20,
      "lingote_aluminio": 10,
      "engrenagem": 5
    },
    "outputs": {
      "motor_combustao": 4
    }
  },
  {
    "id": "produzir_motor_eletrico",
    "legacyId": "produzirMotorElétrico",
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "name": "Produção De Motor Elétrico",
    "capacityPerBuilding": 20,
    "durationDays": 35,
    "inputs": {
      "fio_cobre": 20,
      "lingote_aluminio": 10,
      "bloco_magnetico": 10
    },
    "outputs": {
      "motor_eletrico": 11
    }
  },
  {
    "id": "produzir_motor_aviao",
    "legacyId": "produzirMotorAvião",
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "name": "Produção De Motor De Avião",
    "capacityPerBuilding": 2,
    "durationDays": 90,
    "inputs": {
      "superliga_termica": 20,
      "lingote_titanio": 10,
      "aco_balistico": 10
    },
    "outputs": {
      "motor_aviao": 1
    }
  },
  {
    "id": "propulsor_criogenico",
    "legacyId": "propulsorCriogênico",
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "name": "Produção De Motor De Foguete",
    "capacityPerBuilding": 1,
    "durationDays": 180,
    "inputs": {
      "superliga_termica": 15,
      "lingote_titanio": 30,
      "polimero_reforcado": 10
    },
    "outputs": {
      "motor_foguete": 1
    }
  },
  {
    "id": "prod_motor_navio",
    "legacyId": "prodMotorNavio",
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "name": "Produção De Motor Naval",
    "capacityPerBuilding": 2,
    "durationDays": 90,
    "inputs": {
      "lingote_aco": 50,
      "engrenagem": 30,
      "liga_de_bronze": 15
    },
    "outputs": {
      "motor_naval": 1
    }
  },
  {
    "id": "motor_pulso",
    "legacyId": "motorPulso",
    "buildingId": "fabrica_de_motores",
    "sector": "industria",
    "name": "Produção de Motor de Míssil",
    "capacityPerBuilding": 1,
    "durationDays": 120,
    "inputs": {
      "superliga_termica": 20,
      "aco_refinado": 10,
      "lingote_titanio": 5
    },
    "outputs": {
      "motor_missil": 1
    }
  },
  {
    "id": "prod_wafer_silicio",
    "legacyId": "prodWaferSilício",
    "buildingId": "fabrica_de_semicondutores",
    "sector": "industria",
    "name": "Produção de Wafer de Silício",
    "capacityPerBuilding": 80,
    "durationDays": 45,
    "inputs": {
      "silicio_puro": 40,
      "nitrogenio": 10
    },
    "outputs": {
      "wafer_silicio": 32
    }
  },
  {
    "id": "prod_wafer_potencia",
    "legacyId": "prodWaferPotência",
    "buildingId": "fabrica_de_semicondutores",
    "sector": "industria",
    "name": "Produção de Wafer De Potência",
    "capacityPerBuilding": 60,
    "durationDays": 45,
    "inputs": {
      "silicio_puro": 20,
      "carbono_eletronico": 10
    },
    "outputs": {
      "wafer_potencia": 22
    }
  },
  {
    "id": "arseneto_galio",
    "legacyId": "arsenetoGálio",
    "buildingId": "fabrica_de_semicondutores",
    "sector": "industria",
    "name": "Produção de Wafer RF",
    "capacityPerBuilding": 50,
    "durationDays": 50,
    "inputs": {
      "composto_semicondutor": 10,
      "arsenio_puro": 10
    },
    "outputs": {
      "wafer_rf": 12
    }
  },
  {
    "id": "celula_fotovoltaica_fabrica_de_semicondutores",
    "legacyId": "célulaFotovoltaica",
    "buildingId": "fabrica_de_semicondutores",
    "sector": "industria",
    "name": "Produção de Célula Solar",
    "capacityPerBuilding": 60,
    "durationDays": 40,
    "inputs": {
      "silicio_puro": 20,
      "contato_de_prata": 5
    },
    "outputs": {
      "celula_solar": 13
    }
  },
  {
    "id": "chip_automacao",
    "legacyId": "chipAutomação",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Chip De Automação",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "wafer_silicio": 10,
      "liga_de_solda": 5
    },
    "outputs": {
      "controlador_logico": 22
    }
  },
  {
    "id": "cpu_alta_performance",
    "legacyId": "cpuAltaPerformance",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "CPU Alta Performance",
    "capacityPerBuilding": 25,
    "durationDays": 35,
    "inputs": {
      "wafer_silicio": 15,
      "liga_de_solda": 5
    },
    "outputs": {
      "processador_alta_performance": 20
    }
  },
  {
    "id": "unidade_neural_ia",
    "legacyId": "unidadeNeuralIA",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Unidade Neural (IA)",
    "capacityPerBuilding": 20,
    "durationDays": 40,
    "inputs": {
      "wafer_silicio": 15,
      "nanotubo_carbono": 5
    },
    "outputs": {
      "chip_ia": 21
    }
  },
  {
    "id": "prod_controlador_carga",
    "legacyId": "prodControladorCarga",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Controlador De Carga",
    "capacityPerBuilding": 35,
    "durationDays": 30,
    "inputs": {
      "wafer_potencia": 10,
      "liga_de_latao": 5
    },
    "outputs": {
      "controlador_carga": 36
    }
  },
  {
    "id": "prod_chip_rf",
    "legacyId": "prodChipRF",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Chip RF E Sinal",
    "capacityPerBuilding": 30,
    "durationDays": 35,
    "inputs": {
      "wafer_rf": 10,
      "componente_conexao": 10
    },
    "outputs": {
      "modulo5_g": 9
    }
  },
  {
    "id": "sensores_bio",
    "legacyId": "sensoresBio",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Sensores Bio-Químicos",
    "capacityPerBuilding": 2,
    "durationDays": 60,
    "inputs": {
      "wafer_silicio": 10,
      "contato_de_prata": 5
    },
    "outputs": {
      "bio_chip": 1
    }
  },
  {
    "id": "prod_unidades_navegacao",
    "legacyId": "prodUnidadesNavegação",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Unidades De Navegação",
    "capacityPerBuilding": 5,
    "durationDays": 50,
    "inputs": {
      "wafer_rf": 10,
      "liga_de_ouro": 5,
      "minerio_de_prata": 5
    },
    "outputs": {
      "sistema_guia": 7
    }
  },
  {
    "id": "chip_geo_mineradores",
    "legacyId": "chipGeoMineradores",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Chips Geo-Mineradores",
    "capacityPerBuilding": 5,
    "durationDays": 50,
    "inputs": {
      "wafer_silicio": 15,
      "aco_refinado": 10
    },
    "outputs": {
      "processador_sismico": 1
    }
  },
  {
    "id": "microcontroladores_fabrica_de_chips",
    "legacyId": "prodMicroControladores",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Micro-Controladores",
    "capacityPerBuilding": 80,
    "durationDays": 25,
    "inputs": {
      "wafer_silicio": 5,
      "lingote_aluminio": 5
    },
    "outputs": {
      "micro_controlador": 40
    }
  },
  {
    "id": "nucleos_nucleares",
    "legacyId": "núcleosNucleares",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Núcleos Nucleares",
    "capacityPerBuilding": 10,
    "durationDays": 45,
    "inputs": {
      "wafer_potencia": 20,
      "minerio_de_chumbo": 10
    },
    "outputs": {
      "processador_blindado": 12
    }
  },
  {
    "id": "prod_memoria_flash",
    "legacyId": "prodMemoriaFlash",
    "buildingId": "fabrica_de_chips",
    "sector": "industria",
    "name": "Produção De Memória Flash",
    "capacityPerBuilding": 30,
    "durationDays": 30,
    "inputs": {
      "wafer_silicio": 15,
      "minerio_de_estanho": 5
    },
    "outputs": {
      "chip_memoria": 115
    }
  },
  {
    "id": "placa_controle_industrial",
    "legacyId": "placaControleIndustrial",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Placa De Controle Industrial",
    "capacityPerBuilding": 8,
    "durationDays": 40,
    "inputs": {
      "controlador_logico": 10,
      "fio_cobre": 10,
      "resina_industrial": 5
    },
    "outputs": {
      "unidade_comando": 15
    }
  },
  {
    "id": "placa_mae_alta_densidade",
    "legacyId": "placaMãeAltaDensidade",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Placa-Mãe De Alta Densidade",
    "capacityPerBuilding": 3,
    "durationDays": 50,
    "inputs": {
      "processador_alta_performance": 5,
      "carbono_eletronico": 10
    },
    "outputs": {
      "placa_mae": 15
    }
  },
  {
    "id": "prod_placa_gestao_energia",
    "legacyId": "ProdPlacaGestãoEnergia",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Placa De Gestão De Energia",
    "capacityPerBuilding": 12,
    "durationDays": 35,
    "inputs": {
      "processador_alta_performance": 5,
      "controlador_carga": 10,
      "resina_industrial": 5
    },
    "outputs": {
      "placa_gestao_energia": 12
    }
  },
  {
    "id": "prod_placa_telecom_satelite",
    "legacyId": "prodPlacaTelecomSatélite",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Placa De Telecom E Satélite",
    "capacityPerBuilding": 5,
    "durationDays": 45,
    "inputs": {
      "modulo5_g": 10,
      "liga_de_ouro": 5,
      "liga_de_solda": 5
    },
    "outputs": {
      "placa_frequencia": 25
    }
  },
  {
    "id": "prod_computador_voo",
    "legacyId": "prodComputadorVoo",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Produção de Computador de Voo",
    "capacityPerBuilding": 3,
    "durationDays": 60,
    "inputs": {
      "sistema_guia": 5,
      "processador_blindado": 5
    },
    "outputs": {
      "computador_voo": 3
    }
  },
  {
    "id": "prod_placa_industrial",
    "legacyId": "prodPlacaIndustrial",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Produção De Placa Industrial",
    "capacityPerBuilding": 15,
    "durationDays": 30,
    "inputs": {
      "controlador_logico": 10,
      "fio_cobre": 5,
      "resina_industrial": 5,
      "liga_de_solda": 5
    },
    "outputs": {
      "placa_industrial": 120
    }
  },
  {
    "id": "microcontroladores_fabrica_de_placas_eletronicas",
    "legacyId": "prodMicroControladores",
    "buildingId": "fabrica_de_placas_eletronicas",
    "sector": "industria",
    "name": "Micro-Controladores",
    "capacityPerBuilding": 25,
    "durationDays": 25,
    "inputs": {
      "controlador_logico": 5,
      "controlador_carga": 2
    },
    "outputs": {
      "micro_controlador": 55
    }
  },
  {
    "id": "modulos_interface",
    "legacyId": "módulosInterface",
    "buildingId": "fabrica_de_eletronicos",
    "sector": "industria",
    "name": "Módulos de Interface",
    "capacityPerBuilding": 10,
    "durationDays": 35,
    "inputs": {
      "chip_wearables": 10,
      "polimero_reforcado": 10,
      "vidro_tecnico": 5
    },
    "outputs": {
      "painel_de_controle": 50
    }
  },
  {
    "id": "sistema_visao_digital",
    "legacyId": "sistemaVisãoDigital",
    "buildingId": "fabrica_de_eletronicos",
    "sector": "industria",
    "name": "Sistemas De Visão Digital",
    "capacityPerBuilding": 3,
    "durationDays": 50,
    "inputs": {
      "bio_chip": 1,
      "liga_de_ouro": 1,
      "lente_precisao": 5
    },
    "outputs": {
      "camera_precisao": 15
    }
  },
  {
    "id": "sistema_sonda_terreno",
    "legacyId": "sistemaSondaTerreno",
    "buildingId": "fabrica_de_eletronicos",
    "sector": "industria",
    "name": "Sistemas de Sonda de Terreno",
    "capacityPerBuilding": 5,
    "durationDays": 45,
    "inputs": {
      "processador_sismico": 1,
      "polimero_reforcado": 5,
      "lingote_chumbo": 5
    },
    "outputs": {
      "sonda_terreno": 4
    }
  },
  {
    "id": "dispositivos_diagnostico",
    "legacyId": "dispositivosDiagnóstico",
    "buildingId": "fabrica_de_eletronicos",
    "sector": "industria",
    "name": "Dispositivos De Diagnóstico",
    "capacityPerBuilding": 4,
    "durationDays": 45,
    "inputs": {
      "bio_chip": 1,
      "polimero_reforcado": 10,
      "contato_de_prata": 5
    },
    "outputs": {
      "scanner_medico": 3
    }
  },
  {
    "id": "kit_perifericos",
    "legacyId": "kitPeriféricos",
    "buildingId": "fabrica_de_eletronicos",
    "sector": "industria",
    "name": "Kits De Periféricos",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "chip_wearables": 5,
      "polimero_reforcado": 10,
      "fio_cobre": 10
    },
    "outputs": {
      "console_jogos": 200
    }
  },
  {
    "id": "celula_litio",
    "legacyId": "célulaLítio",
    "buildingId": "fabrica_de_baterias",
    "sector": "energia",
    "name": "Célula De Lítio",
    "capacityPerBuilding": 3,
    "durationDays": 45,
    "inputs": {
      "litio_puro": 10,
      "grafite_industrial": 5,
      "minerio_de_cobalto": 5
    },
    "outputs": {
      "unidade_celula": 150
    }
  },
  {
    "id": "bateria_ev",
    "legacyId": "bateriaEV",
    "buildingId": "fabrica_de_baterias",
    "sector": "energia",
    "name": "Pack De Bateria EV",
    "capacityPerBuilding": 5,
    "durationDays": 40,
    "inputs": {
      "unidade_celula": 50,
      "controlador_carga": 2,
      "chapa_aluminio": 10
    },
    "outputs": {
      "bateria_tracionamento": 10
    }
  },
  {
    "id": "pack_estacionario",
    "legacyId": "packEstacionário",
    "buildingId": "fabrica_de_baterias",
    "sector": "energia",
    "name": "Pack Estacionário",
    "capacityPerBuilding": 5,
    "durationDays": 40,
    "inputs": {
      "unidade_celula": 20,
      "controlador_carga": 1,
      "chapa_aco": 5
    },
    "outputs": {
      "armazenamento_fixo": 2
    }
  },
  {
    "id": "bateria_small",
    "legacyId": "bateriaSmall",
    "buildingId": "fabrica_de_baterias",
    "sector": "energia",
    "name": "Bateria Small",
    "capacityPerBuilding": 15,
    "durationDays": 30,
    "inputs": {
      "unidade_celula": 5,
      "plastico_isolante": 5
    },
    "outputs": {
      "bateria_portatil": 15
    }
  },
  {
    "id": "gerador_eolico",
    "legacyId": "geradorEólico",
    "buildingId": "fabrica_de_turbinas_eolicas",
    "sector": "energia",
    "name": "Produção De Gerador Eólico",
    "capacityPerBuilding": 3,
    "durationDays": 60,
    "inputs": {
      "aco_refinado": 10,
      "rolamento": 5,
      "fio_cobre": 5
    },
    "outputs": {
      "turbina_eolica": 1
    }
  },
  {
    "id": "celula_fotovoltaica_fabrica_de_paineis_solares",
    "legacyId": "célulaFotovoltaica",
    "buildingId": "fabrica_de_paineis_solares",
    "sector": "energia",
    "name": "Produção De Célula Fotovoltaica",
    "capacityPerBuilding": 40,
    "durationDays": 30,
    "inputs": {
      "vidro_tecnico": 10,
      "silicio_puro": 5,
      "liga_de_latao": 2
    },
    "outputs": {
      "painel_solar": 80
    }
  },
  {
    "id": "reciclagem_baterias",
    "legacyId": "reciclagemBaterias",
    "buildingId": "centro_de_reciclagem_de_baterias",
    "sector": "energia",
    "name": "Reciclagem De Baterias",
    "capacityPerBuilding": 6,
    "durationDays": 45,
    "inputs": {
      "bateria_usada": 10,
      "acido_sulfurico": 5
    },
    "outputs": {
      "litio_puro": 5,
      "minerio_de_cobalto": 3
    }
  },
  {
    "id": "braco_robotico_industrial",
    "legacyId": "braçoRobóticoIndustrial",
    "buildingId": "fabrica_de_robos",
    "sector": "industria",
    "name": "Braço Robótico Industrial",
    "capacityPerBuilding": 25,
    "durationDays": 45,
    "inputs": {
      "placa_industrial": 2,
      "motor_eletrico": 5,
      "pistao_hidraulico": 5
    },
    "outputs": {
      "unidade_automacao": 5
    }
  },
  {
    "id": "androide_servico",
    "legacyId": "androideServiço",
    "buildingId": "fabrica_de_robos",
    "sector": "industria",
    "name": "Androide De Serviço",
    "capacityPerBuilding": 5,
    "durationDays": 60,
    "inputs": {
      "placa_industrial": 2,
      "motor_eletrico": 5,
      "aco_balistico": 10
    },
    "outputs": {
      "robo_servico": 1
    }
  },
  {
    "id": "prod_drone_logistico",
    "legacyId": "prodDroneLogístico",
    "buildingId": "fabrica_de_robos",
    "sector": "industria",
    "name": "Drone Logístico",
    "capacityPerBuilding": 10,
    "durationDays": 40,
    "inputs": {
      "placa_frequencia": 1,
      "micro_motor": 4,
      "bateria_portatil": 10
    },
    "outputs": {
      "drone_logistico": 6
    }
  },
  {
    "id": "sonda_exploratoria",
    "legacyId": "sondaExploratória",
    "buildingId": "fabrica_de_robos",
    "sector": "industria",
    "name": "Sonda Exploratória",
    "capacityPerBuilding": 3,
    "durationDays": 75,
    "inputs": {
      "placa_frequencia": 1,
      "micro_motor": 4,
      "chapa_aluminio": 5
    },
    "outputs": {
      "robo_mineracao": 1
    }
  },
  {
    "id": "veiculo_popular",
    "legacyId": "veículoPopular",
    "buildingId": "fabrica_de_automoveis",
    "sector": "industria",
    "name": "Veículo Popular",
    "capacityPerBuilding": 10,
    "durationDays": 60,
    "inputs": {
      "chassi_standard": 1,
      "motor_combustao": 1,
      "sistema_transmissao": 1
    },
    "outputs": {
      "carro_popular": 2
    }
  },
  {
    "id": "prod_carro_esportivo",
    "legacyId": "prodCarroEsportivo",
    "buildingId": "fabrica_de_automoveis",
    "sector": "industria",
    "name": "Carro Esportivo",
    "capacityPerBuilding": 5,
    "durationDays": 90,
    "inputs": {
      "chassi_luxo": 1,
      "motor_combustao": 10,
      "sistema_transmissao": 5
    },
    "outputs": {
      "carro_esportivo": 2
    }
  },
  {
    "id": "maquina_pesada",
    "legacyId": "máquinaPesada",
    "buildingId": "fabrica_de_automoveis",
    "sector": "industria",
    "name": "Máquina Pesada",
    "capacityPerBuilding": 4,
    "durationDays": 75,
    "inputs": {
      "placa_reforcada": 2,
      "braco_hidraulico": 1,
      "motor_naval": 1
    },
    "outputs": {
      "escavadeira": 4
    }
  },
  {
    "id": "veiculo_popular_eletrico",
    "legacyId": "veículoPopularElétrico",
    "buildingId": "montadora_de_veiculos_eletricos",
    "sector": "industria",
    "name": "veículo Popular Elétrico",
    "capacityPerBuilding": 8,
    "durationDays": 60,
    "inputs": {
      "chassi_standard": 1,
      "motor_eletrico": 1,
      "bateria_tracionamento": 1
    },
    "outputs": {
      "carro_eletrico": 2
    }
  },
  {
    "id": "carro_esportivo_eletrico",
    "legacyId": "carroEsportivoElétrico",
    "buildingId": "montadora_de_veiculos_eletricos",
    "sector": "industria",
    "name": "Carro Esportivo Elétrico",
    "capacityPerBuilding": 3,
    "durationDays": 90,
    "inputs": {
      "chassi_luxo": 1,
      "motor_eletrico": 2,
      "bateria_tracionamento": 1
    },
    "outputs": {
      "hiper_carro_eletrico": 1
    }
  },
  {
    "id": "prod_caminhao_eletrico",
    "legacyId": "prodCaminhãoElétrico",
    "buildingId": "montadora_de_veiculos_eletricos",
    "sector": "industria",
    "name": "Caminhão Elétrico",
    "capacityPerBuilding": 5,
    "durationDays": 75,
    "inputs": {
      "chassi_standard": 2,
      "motor_eletrico": 2,
      "bateria_tracionamento": 2
    },
    "outputs": {
      "caminhao_eletrico": 4
    }
  },
  {
    "id": "producao_jato_comercial",
    "legacyId": "produçãoJatoComercial",
    "buildingId": "fabrica_de_aeronaves",
    "sector": "industria",
    "name": "Produção De Jato Comercial",
    "capacityPerBuilding": 1,
    "durationDays": 365,
    "inputs": {
      "celula_fuselagem": 4,
      "motor_aviao": 2,
      "placa_mae": 1
    },
    "outputs": {
      "jato_comercial": 1
    }
  },
  {
    "id": "prod_aviao_cargueiro",
    "legacyId": "prodAviãoCargueiro",
    "buildingId": "fabrica_de_aeronaves",
    "sector": "industria",
    "name": "Produção De Avião Cargueiro",
    "capacityPerBuilding": 1,
    "durationDays": 300,
    "inputs": {
      "celula_fuselagem": 6,
      "motor_aviao": 2,
      "chassi_standard": 5
    },
    "outputs": {
      "aviao_cargueiro": 1
    }
  },
  {
    "id": "prod_caca_defesa",
    "legacyId": "prodCaçaDefesa",
    "buildingId": "fabrica_de_aeronaves",
    "sector": "industria",
    "name": "Produção De Caça De Defesa",
    "capacityPerBuilding": 1,
    "durationDays": 365,
    "inputs": {
      "celula_fuselagem": 20,
      "motor_aviao": 5,
      "aco_balistico": 5
    },
    "outputs": {
      "caca_defesa": 1
    }
  },
  {
    "id": "producao_satelite_comunicacao",
    "legacyId": "produçãoSatéliteComunicação",
    "buildingId": "fabrica_de_foguetes",
    "sector": "industria",
    "name": "Produção Satélite de Comunicação",
    "capacityPerBuilding": 1,
    "durationDays": 365,
    "inputs": {
      "placa_frequencia": 100,
      "tela": 100,
      "liga_de_ouro": 100
    },
    "outputs": {
      "satelite_orbital": 1
    }
  },
  {
    "id": "prod_sonda_espacial",
    "legacyId": "prodSondaEspacial",
    "buildingId": "fabrica_de_foguetes",
    "sector": "industria",
    "name": "Produção De Sonda Espacial",
    "capacityPerBuilding": 1,
    "durationDays": 540,
    "inputs": {
      "aco_balistico": 5,
      "pistao_hidraulico": 10,
      "camera_precisao": 2
    },
    "outputs": {
      "sonda_espacial": 1
    }
  },
  {
    "id": "prod_foguete_lancamento",
    "legacyId": "prodFogueteLançamento",
    "buildingId": "fabrica_de_foguetes",
    "sector": "industria",
    "name": "Produção De Foguete De Lançamento",
    "capacityPerBuilding": 1,
    "durationDays": 365,
    "inputs": {
      "chapa_alta_tensao": 10,
      "motor_foguete": 2,
      "controlador_carga": 10
    },
    "outputs": {
      "foguete_lancamento": 1
    }
  },
  {
    "id": "prod_navio_conteineres",
    "legacyId": "prodNavioConteineres",
    "buildingId": "estaleiro",
    "sector": "industria",
    "name": "Produção De Navio De Conteineres",
    "capacityPerBuilding": 1,
    "durationDays": 540,
    "inputs": {
      "secao_casco": 20,
      "motor_naval": 2,
      "viga_h": 10
    },
    "outputs": {
      "navio_conteineres": 1
    }
  },
  {
    "id": "prod_navio_tanque",
    "legacyId": "prodNavioTanque",
    "buildingId": "estaleiro",
    "sector": "industria",
    "name": "Produção De Navio Tanque",
    "capacityPerBuilding": 1,
    "durationDays": 480,
    "inputs": {
      "secao_casco": 30,
      "motor_naval": 1,
      "pistao_hidraulico": 10
    },
    "outputs": {
      "navio_petroleiro": 1
    }
  },
  {
    "id": "prod_navio_pesquisa",
    "legacyId": "prodNavioPesquisa",
    "buildingId": "estaleiro",
    "sector": "industria",
    "name": "Produção De Navio De Pesquisa",
    "capacityPerBuilding": 1,
    "durationDays": 360,
    "inputs": {
      "secao_casco": 10,
      "sonda_terreno": 2,
      "tela": 5
    },
    "outputs": {
      "navio_pesquisa": 1
    }
  },
  {
    "id": "smartphone_standard",
    "legacyId": "smartphoneStandard",
    "buildingId": "fabrica_de_smartphones",
    "sector": "tecnologia",
    "name": "Smartphone Standard",
    "capacityPerBuilding": 15,
    "durationDays": 30,
    "inputs": {
      "placa_mae": 1,
      "tela": 10,
      "bateria_portatil": 10
    },
    "outputs": {
      "smartphone_basico": 250
    }
  },
  {
    "id": "prod_smartphone_premium",
    "legacyId": "prodSmartphonePremium",
    "buildingId": "fabrica_de_smartphones",
    "sector": "tecnologia",
    "name": "Produção Smartphone Premium",
    "capacityPerBuilding": 8,
    "durationDays": 35,
    "inputs": {
      "micro_controlador": 5,
      "camera_precisao": 5,
      "tela": 5
    },
    "outputs": {
      "smartphone_premium": 100
    }
  },
  {
    "id": "prod_computador",
    "legacyId": "prodComputador",
    "buildingId": "fabrica_de_computadores",
    "sector": "tecnologia",
    "name": "Produção De Computador",
    "capacityPerBuilding": 20,
    "durationDays": 30,
    "inputs": {
      "placa_mae": 1,
      "tela": 10,
      "chapa_aluminio": 5
    },
    "outputs": {
      "computador": 100
    }
  },
  {
    "id": "racks_servidor",
    "legacyId": "RacksServidor",
    "buildingId": "fabrica_de_computadores",
    "sector": "tecnologia",
    "name": "Produção De Racks De Servidor",
    "capacityPerBuilding": 3,
    "durationDays": 45,
    "inputs": {
      "micro_controlador": 10,
      "placa_industrial": 2,
      "aco_refinado": 5
    },
    "outputs": {
      "unidade_servidor": 2
    }
  },
  {
    "id": "prod_consoles",
    "legacyId": "prodConsoles",
    "buildingId": "fabrica_de_consoles_de_jogos",
    "sector": "tecnologia",
    "name": "Produção De Console",
    "capacityPerBuilding": 15,
    "durationDays": 30,
    "inputs": {
      "placa_mae": 1,
      "placa_frequencia": 1,
      "polimero": 10
    },
    "outputs": {
      "console_jogos": 120
    }
  },
  {
    "id": "prod_controle",
    "legacyId": "prodControle",
    "buildingId": "fabrica_de_consoles_de_jogos",
    "sector": "tecnologia",
    "name": "Produção De Controle",
    "capacityPerBuilding": 50,
    "durationDays": 20,
    "inputs": {
      "micro_controlador": 5,
      "polimero": 10,
      "fio_cobre": 5
    },
    "outputs": {
      "controle": 1000
    }
  },
  {
    "id": "relogios_inteligentes",
    "legacyId": "relogiosInteligentes",
    "buildingId": "fabrica_de_dispositivos_vestiveis",
    "sector": "tecnologia",
    "name": "Produção De Relógios Inteligentes",
    "capacityPerBuilding": 50,
    "durationDays": 25,
    "inputs": {
      "micro_controlador": 1,
      "bateria_portatil": 1,
      "tela": 1,
      "polimero": 2
    },
    "outputs": {
      "smartwatch": 70
    }
  },
  {
    "id": "prod_fones_ouvidos",
    "legacyId": "prodFonesOuvídos",
    "buildingId": "fabrica_de_dispositivos_vestiveis",
    "sector": "tecnologia",
    "name": "Produção De Fones De Ouvídos",
    "capacityPerBuilding": 100,
    "durationDays": 20,
    "inputs": {
      "micro_controlador": 2,
      "bateria_portatil": 1,
      "micro_motor": 1
    },
    "outputs": {
      "fone_ouvido": 120
    }
  }
];
