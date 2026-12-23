import type { StorageProfile } from "@domo/contracts";

export const STORAGE_PROFILES_CATALOG: readonly StorageProfile[] = [
  {
    "id": "storage_plantacao_de_graos",
    "buildingId": "plantacao_de_graos",
    "type": "dedicated",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "agricolas_secos"
    ]
  },
  {
    "id": "storage_fazenda_administrativa",
    "buildingId": "fazenda_administrativa",
    "type": "dedicated",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "agricolas_secos"
    ]
  },
  {
    "id": "storage_armazem",
    "buildingId": "armazem",
    "type": "variable",
    "capacityPerBuilding": 3000,
    "allowedCategories": [
      "biomassa_organicos",
      "produtos_manufaturados",
      "agricolas_secos"
    ]
  },
  {
    "id": "storage_silo",
    "buildingId": "silo",
    "type": "dedicated",
    "capacityPerBuilding": 3000,
    "allowedCategories": [
      "agricolas_secos"
    ]
  },
  {
    "id": "storage_plantacao_de_eucalipto",
    "buildingId": "plantacao_de_eucalipto",
    "type": "dedicated",
    "capacityPerBuilding": 400,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_fazenda_de_vacas",
    "buildingId": "fazenda_de_vacas",
    "type": "variable",
    "capacityPerBuilding": 400,
    "allowedCategories": [
      "animais",
      "produtos_manufaturados",
      "biomassa_organicos",
      "pereciveis"
    ]
  },
  {
    "id": "storage_granja_de_aves",
    "buildingId": "granja_de_aves",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "animais",
      "biomassa_organicos",
      "pereciveis"
    ]
  },
  {
    "id": "storage_criacao_de_ovinos",
    "buildingId": "criacao_de_ovinos",
    "type": "variable",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "animais",
      "produtos_manufaturados",
      "biomassa_organicos",
      "pereciveis"
    ]
  },
  {
    "id": "storage_serraria",
    "buildingId": "serraria",
    "type": "dedicated",
    "capacityPerBuilding": 550,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_fabrica_de_smartphones",
    "buildingId": "fabrica_de_smartphones",
    "type": "variable",
    "capacityPerBuilding": 1200,
    "allowedCategories": [
      "componentes_eletronicos",
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_fabrica_de_computadores",
    "buildingId": "fabrica_de_computadores",
    "type": "variable",
    "capacityPerBuilding": 800,
    "allowedCategories": [
      "componentes_eletronicos",
      "componentes_industriais",
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_fabrica_de_consoles_de_jogos",
    "buildingId": "fabrica_de_consoles_de_jogos",
    "type": "variable",
    "capacityPerBuilding": 800,
    "allowedCategories": [
      "componentes_eletronicos",
      "quimicos",
      "bens_de_alto_valor",
      "componentes_industriais"
    ]
  },
  {
    "id": "storage_fabrica_de_dispositivos_vestiveis",
    "buildingId": "fabrica_de_dispositivos_vestiveis",
    "type": "variable",
    "capacityPerBuilding": 500,
    "allowedCategories": [
      "componentes_eletronicos",
      "quimicos",
      "bens_de_alto_valor",
      "componentes_industriais"
    ]
  },
  {
    "id": "storage_fabrica_de_baterias",
    "buildingId": "fabrica_de_baterias",
    "type": "variable",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "minerios",
      "componentes_industriais",
      "componentes_eletronicos",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_racoes",
    "buildingId": "fabrica_de_racoes",
    "type": "variable",
    "capacityPerBuilding": 150,
    "allowedCategories": [
      "agricolas_secos",
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_fabrica_de_embalagens",
    "buildingId": "fabrica_de_embalagens",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "produtos_manufaturados",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_fertilizantes",
    "buildingId": "fabrica_de_fertilizantes",
    "type": "dedicated",
    "capacityPerBuilding": 1450,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_fabrica_textil",
    "buildingId": "fabrica_textil",
    "type": "variable",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "agricolas_secos",
      "quimicos",
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_fabrica_de_calcados",
    "buildingId": "fabrica_de_calcados",
    "type": "variable",
    "capacityPerBuilding": 1200,
    "allowedCategories": [
      "quimicos",
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_fabrica_de_roupas",
    "buildingId": "fabrica_de_roupas",
    "type": "variable",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_fabrica_de_celulose",
    "buildingId": "fabrica_de_celulose",
    "type": "variable",
    "capacityPerBuilding": 1750,
    "allowedCategories": [
      "fluidos",
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_fabrica_de_papel",
    "buildingId": "fabrica_de_papel",
    "type": "variable",
    "capacityPerBuilding": 1200,
    "allowedCategories": [
      "biomassa_organicos",
      "produtos_manufaturados",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_livros",
    "buildingId": "fabrica_de_livros",
    "type": "variable",
    "capacityPerBuilding": 1850,
    "allowedCategories": [
      "biomassa_organicos",
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_fabrica_de_medicamentos",
    "buildingId": "fabrica_de_medicamentos",
    "type": "dedicated",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_plasticos",
    "buildingId": "fabrica_de_plasticos",
    "type": "dedicated",
    "capacityPerBuilding": 1350,
    "allowedCategories": [
      "quimicos"
    ]
  },
  {
    "id": "storage_laboratorio_farmaceutico",
    "buildingId": "laboratorio_farmaceutico",
    "type": "variable",
    "capacityPerBuilding": 150,
    "allowedCategories": [
      "agricolas_secos",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_quimicos_especializados",
    "buildingId": "fabrica_de_quimicos_especializados",
    "type": "variable",
    "capacityPerBuilding": 650,
    "allowedCategories": [
      "quimicos",
      "produtos_manufaturados",
      "componentes_industriais",
      "minerios"
    ]
  },
  {
    "id": "storage_alto_forno",
    "buildingId": "alto_forno",
    "type": "variable",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "minerios",
      "componentes_industriais",
      "quimicos"
    ]
  },
  {
    "id": "storage_usina_siderurgica",
    "buildingId": "usina_siderurgica",
    "type": "variable",
    "capacityPerBuilding": 1400,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos",
      "minerios"
    ]
  },
  {
    "id": "storage_fundicao_de_aluminio",
    "buildingId": "fundicao_de_aluminio",
    "type": "variable",
    "capacityPerBuilding": 1300,
    "allowedCategories": [
      "minerios",
      "componentes_industriais"
    ]
  },
  {
    "id": "storage_fabrica_de_ligas_metalicas",
    "buildingId": "fabrica_de_ligas_metalicas",
    "type": "variable",
    "capacityPerBuilding": 1450,
    "allowedCategories": [
      "minerios",
      "componentes_industriais",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_chapas_metalicas",
    "buildingId": "fabrica_de_chapas_metalicas",
    "type": "variable",
    "capacityPerBuilding": 1200,
    "allowedCategories": [
      "componentes_industriais",
      "minerios"
    ]
  },
  {
    "id": "storage_industria_de_componentes_mecanicos",
    "buildingId": "industria_de_componentes_mecanicos",
    "type": "variable",
    "capacityPerBuilding": 1200,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos",
      "minerios"
    ]
  },
  {
    "id": "storage_fabrica_de_estruturas_metalicas",
    "buildingId": "fabrica_de_estruturas_metalicas",
    "type": "variable",
    "capacityPerBuilding": 550,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_pecas_automotivas",
    "buildingId": "fabrica_de_pecas_automotivas",
    "type": "variable",
    "capacityPerBuilding": 550,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos",
      "componentes_eletronicos"
    ]
  },
  {
    "id": "storage_montadora_de_veiculos_eletricos",
    "buildingId": "montadora_de_veiculos_eletricos",
    "type": "variable",
    "capacityPerBuilding": 200,
    "allowedCategories": [
      "componentes_industriais",
      "veiculos"
    ]
  },
  {
    "id": "storage_fabrica_de_automoveis",
    "buildingId": "fabrica_de_automoveis",
    "type": "variable",
    "capacityPerBuilding": 350,
    "allowedCategories": [
      "componentes_industriais",
      "veiculos"
    ]
  },
  {
    "id": "storage_refinaria",
    "buildingId": "refinaria",
    "type": "dedicated",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "quimicos"
    ]
  },
  {
    "id": "storage_biofabrica",
    "buildingId": "biofabrica",
    "type": "variable",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "agricolas_secos",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_semicondutores",
    "buildingId": "fabrica_de_semicondutores",
    "type": "variable",
    "capacityPerBuilding": 1200,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos",
      "minerios"
    ]
  },
  {
    "id": "storage_fabrica_de_chips",
    "buildingId": "fabrica_de_chips",
    "type": "variable",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "componentes_industriais",
      "componentes_eletronicos",
      "minerios"
    ]
  },
  {
    "id": "storage_fabrica_de_placas_eletronicas",
    "buildingId": "fabrica_de_placas_eletronicas",
    "type": "variable",
    "capacityPerBuilding": 1300,
    "allowedCategories": [
      "componentes_eletronicos",
      "componentes_industriais",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_eletronicos",
    "buildingId": "fabrica_de_eletronicos",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "componentes_eletronicos",
      "quimicos",
      "componentes_industriais",
      "minerios",
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_fabrica_de_robos",
    "buildingId": "fabrica_de_robos",
    "type": "variable",
    "capacityPerBuilding": 400,
    "allowedCategories": [
      "componentes_industriais",
      "componentes_eletronicos"
    ]
  },
  {
    "id": "storage_fabrica_de_motores",
    "buildingId": "fabrica_de_motores",
    "type": "variable",
    "capacityPerBuilding": 1750,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos"
    ]
  },
  {
    "id": "storage_fabrica_de_aeronaves",
    "buildingId": "fabrica_de_aeronaves",
    "type": "variable",
    "capacityPerBuilding": 600,
    "allowedCategories": [
      "componentes_industriais",
      "componentes_eletronicos",
      "aeronaves"
    ]
  },
  {
    "id": "storage_fabrica_de_foguetes",
    "buildingId": "fabrica_de_foguetes",
    "type": "variable",
    "capacityPerBuilding": 1000,
    "allowedCategories": [
      "componentes_eletronicos",
      "componentes_industriais",
      "aeronaves"
    ]
  },
  {
    "id": "storage_estaleiro",
    "buildingId": "estaleiro",
    "type": "variable",
    "capacityPerBuilding": 800,
    "allowedCategories": [
      "animais",
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_acougue",
    "buildingId": "acougue",
    "type": "dedicated",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "pereciveis"
    ]
  },
  {
    "id": "storage_petshop",
    "buildingId": "petshop",
    "type": "dedicated",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_livraria",
    "buildingId": "livraria",
    "type": "dedicated",
    "capacityPerBuilding": 250,
    "allowedCategories": [
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_mercado",
    "buildingId": "mercado",
    "type": "dedicated",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_posto_de_combustiveis",
    "buildingId": "posto_de_combustiveis",
    "type": "dedicated",
    "capacityPerBuilding": 250,
    "allowedCategories": [
      "quimicos"
    ]
  },
  {
    "id": "storage_loja_de_calcados",
    "buildingId": "loja_de_calcados",
    "type": "dedicated",
    "capacityPerBuilding": 250,
    "allowedCategories": [
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_loja_de_vestuario",
    "buildingId": "loja_de_vestuario",
    "type": "dedicated",
    "capacityPerBuilding": 250,
    "allowedCategories": [
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_farmacia",
    "buildingId": "farmacia",
    "type": "dedicated",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "quimicos"
    ]
  },
  {
    "id": "storage_loja_de_games",
    "buildingId": "loja_de_games",
    "type": "dedicated",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_loja_de_celulares",
    "buildingId": "loja_de_celulares",
    "type": "dedicated",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_loja_de_gadgets_e_wearables",
    "buildingId": "loja_de_gadgets_e_wearables",
    "type": "dedicated",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_loja_de_informatica",
    "buildingId": "loja_de_informatica",
    "type": "dedicated",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_loja_de_eletronicos",
    "buildingId": "loja_de_eletronicos",
    "type": "dedicated",
    "capacityPerBuilding": 100,
    "allowedCategories": [
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_concessionaria_de_veiculos",
    "buildingId": "concessionaria_de_veiculos",
    "type": "dedicated",
    "capacityPerBuilding": 300,
    "allowedCategories": [
      "veiculos"
    ]
  },
  {
    "id": "storage_fabrica_de_turbinas_eolicas",
    "buildingId": "fabrica_de_turbinas_eolicas",
    "type": "dedicated",
    "capacityPerBuilding": 400,
    "allowedCategories": [
      "componentes_industriais"
    ]
  },
  {
    "id": "storage_fabrica_de_paineis_solares",
    "buildingId": "fabrica_de_paineis_solares",
    "type": "variable",
    "capacityPerBuilding": 400,
    "allowedCategories": [
      "quimicos",
      "componentes_industriais"
    ]
  },
  {
    "id": "storage_centro_de_reciclagem_de_baterias",
    "buildingId": "centro_de_reciclagem_de_baterias",
    "type": "variable",
    "capacityPerBuilding": 600,
    "allowedCategories": [
      "componentes_industriais",
      "quimicos",
      "minerios"
    ]
  },
  {
    "id": "storage_usina_solar",
    "buildingId": "usina_solar",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_parque_eolico",
    "buildingId": "parque_eolico",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_usina_de_biomassa",
    "buildingId": "usina_de_biomassa",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_usina_termeletrica_a_biocombustiveis",
    "buildingId": "usina_termeletrica_a_biocombustiveis",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_usina_hidreletrica",
    "buildingId": "usina_hidreletrica",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_usina_termeletrica",
    "buildingId": "usina_termeletrica",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_reator_nuclear_convencional",
    "buildingId": "reator_nuclear_convencional",
    "type": "variable",
    "capacityPerBuilding": 50,
    "allowedCategories": [
      "energia"
    ]
  },
  {
    "id": "storage_camara_fria",
    "buildingId": "camara_fria",
    "type": "dedicated",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "pereciveis"
    ]
  },
  {
    "id": "storage_campo_de_estocagem",
    "buildingId": "campo_de_estocagem",
    "type": "variable",
    "capacityPerBuilding": 1500,
    "allowedCategories": [
      "animais",
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_deposito_de_residuos_organicos",
    "buildingId": "deposito_de_residuos_organicos",
    "type": "dedicated",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_patio_de_mineracao",
    "buildingId": "patio_de_mineracao",
    "type": "dedicated",
    "capacityPerBuilding": 3000,
    "allowedCategories": [
      "minerios"
    ]
  },
  {
    "id": "storage_armazem_de_materiais_brutos",
    "buildingId": "armazem_de_materiais_brutos",
    "type": "variable",
    "capacityPerBuilding": 2000,
    "allowedCategories": [
      "biomassa_organicos",
      "componentes_industriais"
    ]
  },
  {
    "id": "storage_tanque_de_armazenamento_de_fluidos",
    "buildingId": "tanque_de_armazenamento_de_fluidos",
    "type": "variable",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "fluidos",
      "quimicos",
      "energia"
    ]
  },
  {
    "id": "storage_centro_de_coleta_de_biomassa",
    "buildingId": "centro_de_coleta_de_biomassa",
    "type": "dedicated",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "biomassa_organicos"
    ]
  },
  {
    "id": "storage_armazem_industrial",
    "buildingId": "armazem_industrial",
    "type": "variable",
    "capacityPerBuilding": 3000,
    "allowedCategories": [
      "componentes_industriais",
      "componentes_eletronicos"
    ]
  },
  {
    "id": "storage_container_modular",
    "buildingId": "container_modular",
    "type": "variable",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "agricolas_secos",
      "componentes_industriais",
      "produtos_manufaturados",
      "fluidos"
    ]
  },
  {
    "id": "storage_centro_de_distribuicao",
    "buildingId": "centro_de_distribuicao",
    "type": "dedicated",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "produtos_manufaturados"
    ]
  },
  {
    "id": "storage_armazem_logistico",
    "buildingId": "armazem_logistico",
    "type": "variable",
    "capacityPerBuilding": 2500,
    "allowedCategories": [
      "produtos_manufaturados",
      "bens_de_alto_valor"
    ]
  },
  {
    "id": "storage_patio_de_veiculos",
    "buildingId": "patio_de_veiculos",
    "type": "dedicated",
    "capacityPerBuilding": 3000,
    "allowedCategories": [
      "veiculos"
    ]
  },
  {
    "id": "storage_hangar",
    "buildingId": "hangar",
    "type": "dedicated",
    "capacityPerBuilding": 3000,
    "allowedCategories": [
      "aeronaves"
    ]
  },
  {
    "id": "storage_data_center",
    "buildingId": "data_center",
    "type": "dedicated",
    "capacityPerBuilding": 5000,
    "allowedCategories": [
      "produtos_digitais"
    ]
  },
  {
    "id": "storage_servidor_em_nuvem",
    "buildingId": "servidor_em_nuvem",
    "type": "dedicated",
    "capacityPerBuilding": 1000,
    "allowedCategories": [
      "produtos_digitais"
    ]
  },
  {
    "id": "storage_armazem_de_materiais_sensiveis",
    "buildingId": "armazem_de_materiais_sensiveis",
    "type": "dedicated",
    "capacityPerBuilding": 5000,
    "allowedCategories": [
      "materiais_sensiveis"
    ]
  }
];
