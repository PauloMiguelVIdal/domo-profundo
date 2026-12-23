import type { License } from "@domo/contracts";

export const LICENSES_CATALOG: readonly License[] = [
  {
    "id": "licenca_global_de_agricultura",
    "legacyName": "Licença Global De Agricultura",
    "legacySectorIndex": 0,
    "kind": "global",
    "sector": "agricultura",
    "name": "Licença Global De Agricultura",
    "description": "Autoriza operações agrícolas básicas incluindo cultivo de grãos, hortaliças e frutas, formando a base da cadeia produtiva de alimentos.",
    "costCents": "5700000",
    "unlockedBuildingIds": [
      "plantacao_de_graos",
      "fazenda_administrativa",
      "armazem"
    ]
  },
  {
    "id": "licenca_de_base_agricola",
    "legacyName": "Licença De Base Agrícola",
    "legacySectorIndex": 1,
    "kind": "sector",
    "sector": "agricultura",
    "name": "Licença De Base Agrícola",
    "description": "Habilita a liberação de edifícios base do ecossistema agrícola.",
    "costCents": "7800000",
    "unlockedBuildingIds": [
      "plantacao_de_vegetais",
      "pomares",
      "silo"
    ]
  },
  {
    "id": "licenca_de_outras_plantacoes",
    "legacyName": "Licença De Outras Plantações",
    "legacySectorIndex": 2,
    "kind": "sector",
    "sector": "agricultura",
    "name": "Licença De Outras Plantações",
    "description": "Permite o cultivo de espécies vegetais especiais com alto valor agregado para indústrias específicas.",
    "costCents": "4400000",
    "unlockedBuildingIds": [
      "plantacao_de_eucalipto",
      "plantacao_de_plantas_medicinais",
      "campo_de_estocagem"
    ]
  },
  {
    "id": "licenca_de_fazendas_de_animais",
    "legacyName": "Licença De Fazendas De Animais",
    "legacySectorIndex": 3,
    "kind": "sector",
    "sector": "agricultura",
    "name": "Licença De Fazendas De Animais",
    "description": "Habilita a criação profissional de animais como gado, aves e ovinos, essencial para abastecer frigoríficos e laticínios.",
    "costCents": "7800000",
    "unlockedBuildingIds": [
      "fazenda_de_vacas",
      "granja_de_aves",
      "criacao_de_ovinos"
    ]
  },
  {
    "id": "licenca_de_madeira",
    "legacyName": "Licença De Madeira",
    "legacySectorIndex": 4,
    "kind": "sector",
    "sector": "agricultura",
    "name": "Licença De Madeira",
    "description": "Autoriza a exploração sustentável de recursos naturais como madeira e ceulose em áreas designadas.",
    "costCents": "14000000",
    "unlockedBuildingIds": [
      "serraria",
      "area_florestal",
      "armazem_de_materiais_brutos"
    ]
  },
  {
    "id": "licenca_de_minerios_base",
    "legacyName": "Licença De Minérios Base",
    "legacySectorIndex": 5,
    "kind": "sector",
    "sector": "agricultura",
    "name": "Licença De Minérios Base",
    "description": "Autoriza a exploração sustentável de recursos naturais como madeira e ceulose em áreas designadas.",
    "costCents": "14000000",
    "unlockedBuildingIds": [
      "terreno_de_mineracao",
      "patio_de_mineracao",
      "deposito_de_residuos_organicos"
    ]
  },
  {
    "id": "licenca_de_comercios_agricolas",
    "legacyName": "Licença De Comércios Agrícolas",
    "legacySectorIndex": 6,
    "kind": "sector",
    "sector": "agricultura",
    "name": "Licença De Comércios Agrícolas",
    "description": "Permite a criação de centros de distribuição e cooperativas para otimizar a comercialização de produtos agrícolas entre regiões.",
    "costCents": "75000000",
    "unlockedBuildingIds": [
      "cooperativa_agricola",
      "centro_de_comercio_de_plantacoes"
    ]
  },
  {
    "id": "licenca_global_de_tecnologia",
    "legacyName": "Licença Global De Tecnologia",
    "legacySectorIndex": 0,
    "kind": "global",
    "sector": "tecnologia",
    "name": "Licença Global De Tecnologia",
    "description": "Permite a operação de empresas de tecnologia básica, incluindo infraestrutura digital e desenvolvimento de software, essencial para a economia digital.",
    "costCents": "54000000",
    "unlockedBuildingIds": [
      "servidor_em_nuvem",
      "data_center",
      "startup"
    ]
  },
  {
    "id": "licenca_de_empreendimentos_tech",
    "legacyName": "Licença De Empreendimentos Tech",
    "legacySectorIndex": 1,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença De Empreendimentos Tech",
    "description": "Autoriza pesquisas de ponta em química avançada e energia nuclear, habilitando descobertas científicas revolucionárias.",
    "costCents": "126000000",
    "unlockedBuildingIds": [
      "empresa_de_desenvolvimento_de_software",
      "empresa_de_jogos_digitais",
      "empresa_de_telecomunicacoes"
    ]
  },
  {
    "id": "licenca_de_plataformas_digitais",
    "legacyName": "Licença De Plataformas Digitais",
    "legacySectorIndex": 2,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença De Plataformas Digitais",
    "description": "Autoriza pesquisas de ponta em química avançada e energia nuclear, habilitando descobertas científicas revolucionárias.",
    "costCents": "306000000",
    "unlockedBuildingIds": [
      "plataforma_de_redes_sociais",
      "marketplace_online",
      "plataforma_de_streaming"
    ]
  },
  {
    "id": "licenca_agro_e_biotecnologia",
    "legacyName": "Licença Agro e Biotecnologia",
    "legacySectorIndex": 3,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença Agro e Biotecnologia",
    "description": "Autoriza pesquisas de ponta em química avançada e energia nuclear, habilitando descobertas científicas revolucionárias.",
    "costCents": "88000000",
    "unlockedBuildingIds": [
      "instituto_de_tecnologia_alimentar",
      "centro_de_pesquisa_agricola",
      "instituto_de_biotecnologia"
    ]
  },
  {
    "id": "licenca_eletronica_e_design",
    "legacyName": "Licença Eletrônica e Design",
    "legacySectorIndex": 4,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença Eletrônica e Design",
    "description": "Autoriza pesquisas de ponta em química avançada e energia nuclear, habilitando descobertas científicas revolucionárias.",
    "costCents": "110000000",
    "unlockedBuildingIds": [
      "laboratorio_de_design_de_produtos",
      "centro_de_pesquisa_em_eletronicos",
      "laboratorio_de_nanotecnologia"
    ]
  },
  {
    "id": "licenca_de_fabricas_tecnologicas",
    "legacyName": "Licença De Fábricas Tecnológicas",
    "legacySectorIndex": 5,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença De Fábricas Tecnológicas",
    "description": "Autoriza pesquisas de ponta em química avançada e energia nuclear, habilitando descobertas científicas revolucionárias.",
    "costCents": "450000000",
    "unlockedBuildingIds": [
      "fabrica_de_smartphones",
      "fabrica_de_computadores",
      "fabrica_de_consoles_de_jogos",
      "fabrica_de_dispositivos_vestiveis"
    ]
  },
  {
    "id": "licenca_de_tecnologia_experimental",
    "legacyName": "Licença De Tecnologia Experimental",
    "legacySectorIndex": 6,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença De Tecnologia Experimental",
    "description": "Autoriza pesquisas de ponta em química avançada e energia nuclear, habilitando descobertas científicas revolucionárias.",
    "costCents": "132000000",
    "unlockedBuildingIds": [
      "centro_de_pesquisa_quimica",
      "centro_de_pesquisa_em_fusao_nuclear",
      "laboratorio_de_novos_combustiveis"
    ]
  },
  {
    "id": "licenca_de_engenharia_avancada",
    "legacyName": "Licença De Engenharia Avançada",
    "legacySectorIndex": 7,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença De Engenharia Avançada",
    "description": "Habilita centros de pesquisa em eletrônica de última geração e tecnologia aeroespacial, impulsionando inovações em mobilidade e comunicação.",
    "costCents": "205000000",
    "unlockedBuildingIds": [
      "centro_de_pesquisa_aeroespacial",
      "centro_de_engenharia_avancada",
      "centro_de_pesquisa_em_materiais"
    ]
  },
  {
    "id": "licenca_de_pesquisa_em_robotica_e_ia",
    "legacyName": "Licença De Pesquisa Em Robótica e IA",
    "legacySectorIndex": 8,
    "kind": "sector",
    "sector": "tecnologia",
    "name": "Licença De Pesquisa Em Robótica e IA",
    "description": "Permite o desenvolvimento de inteligência artificial e sistemas robóticos autônomos, representando o estado da arte em automação e machine learning.",
    "costCents": "118000000",
    "unlockedBuildingIds": [
      "centro_de_pesquisa_em_robotica",
      "centro_de_pesquisa_em_ia"
    ]
  },
  {
    "id": "licenca_global_de_industria",
    "legacyName": "Licença Global De Indústria",
    "legacySectorIndex": 0,
    "kind": "global",
    "sector": "industria",
    "name": "Licença Global De Indústria",
    "description": "Permite a operação de indústrias básicas de transformação, essencial para o início da cadeia produtiva industrial.",
    "costCents": "9500000",
    "unlockedBuildingIds": [
      "fabrica_de_moveis",
      "fabrica_de_racoes",
      "fabrica_de_embalagens"
    ]
  },
  {
    "id": "licenca_de_fabricas_simples",
    "legacyName": "Licença De Fábricas Simples",
    "legacySectorIndex": 1,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Fábricas Simples",
    "description": "Autoriza a produção de insumos agrícolas e alimentos processados, conectando o campo à indústria.",
    "costCents": "14000000",
    "unlockedBuildingIds": [
      "fabrica_de_fertilizantes",
      "fabrica_de_bebidas",
      "fabrica_de_paes"
    ]
  },
  {
    "id": "licenca_de_armazenamento_industrial",
    "legacyName": "Licença De Armazenamento Indústrial",
    "legacySectorIndex": 2,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Armazenamento Indústrial",
    "description": "Habilita o armazenamento de materias e produtos indústriais.",
    "costCents": "16000000",
    "unlockedBuildingIds": [
      "container_modular",
      "patio_de_veiculos",
      "armazem_industrial"
    ]
  },
  {
    "id": "licenca_de_fabrica_textil",
    "legacyName": "Licença De Fábrica textil",
    "legacySectorIndex": 3,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Fábrica textil",
    "description": "Habilita a produção de têxteis e vestuário, conectando a agricultura à indústria têxtil.",
    "costCents": "16000000",
    "unlockedBuildingIds": [
      "fabrica_textil",
      "fabrica_de_calcados",
      "fabrica_de_roupas"
    ]
  },
  {
    "id": "licenca_de_papel_e_celulose",
    "legacyName": "Licença De Papel E Celulose",
    "legacySectorIndex": 4,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Papel E Celulose",
    "description": "Permite a produção de papel e derivados, essencial para indústrias gráficas e de embalagens.",
    "costCents": "22000000",
    "unlockedBuildingIds": [
      "fabrica_de_celulose",
      "fabrica_de_papel",
      "fabrica_de_livros"
    ]
  },
  {
    "id": "licenca_de_produtos_quimicos",
    "legacyName": "Licença De Produtos Químicos",
    "legacySectorIndex": 5,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Produtos Químicos",
    "description": "Autoriza a produção de produtos químicos básicos e intermediários, essenciais para diversas indústrias.",
    "costCents": "150000000",
    "unlockedBuildingIds": [
      "laboratorio_farmaceutico",
      "fabrica_de_medicamentos",
      "fabrica_de_plasticos",
      "fabrica_de_quimicos_especializados"
    ]
  },
  {
    "id": "licenca_de_base_metalurgica",
    "legacyName": "Licença De Base Metalúrgica",
    "legacySectorIndex": 6,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Base Metalúrgica",
    "description": "Autoriza processos metalúrgicos primários, transformando minérios em metais brutos para indústrias.",
    "costCents": "245000000",
    "unlockedBuildingIds": [
      "alto_forno",
      "usina_siderurgica",
      "fundicao_de_aluminio",
      "fabrica_de_ligas_metalicas"
    ]
  },
  {
    "id": "licenca_de_metalurgia_avancada",
    "legacyName": "Licença De Metalúrgia Avançada",
    "legacySectorIndex": 7,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Metalúrgia Avançada",
    "description": "Habilita a fabricação de componentes metálicos complexos para setores estratégicos.",
    "costCents": "105000000",
    "unlockedBuildingIds": [
      "industria_de_componentes_mecanicos",
      "fabrica_de_chapas_metalicas",
      "fabrica_de_estruturas_metalicas"
    ]
  },
  {
    "id": "licenca_automotiva",
    "legacyName": "Licença Automotiva",
    "legacySectorIndex": 8,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença Automotiva",
    "description": "Permite a produção de veículos e componentes automotivos, incluindo tecnologias elétricas.",
    "costCents": "320000000",
    "unlockedBuildingIds": [
      "fabrica_de_pecas_automotivas",
      "montadora_de_veiculos_eletricos",
      "fabrica_de_automoveis"
    ]
  },
  {
    "id": "licenca_de_refinaria",
    "legacyName": "Licença De Refinaria",
    "legacySectorIndex": 9,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Refinaria",
    "description": "Autoriza o processamento de combustíveis fósseis e biocombustíveis, essencial para o setor energético.",
    "costCents": "150000000",
    "unlockedBuildingIds": [
      "refinaria_de_biocombustiveis",
      "refinaria",
      "biofabrica"
    ]
  },
  {
    "id": "licenca_microeletronica",
    "legacyName": "Licença Microeletrônica",
    "legacySectorIndex": 10,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença Microeletrônica",
    "description": "Permite a fabricação de componentes eletrônicos complexos, robótica e sistemas de automação industrial.",
    "costCents": "900000000",
    "unlockedBuildingIds": [
      "fabrica_de_chips",
      "fabrica_de_placas_eletronicas",
      "fabrica_de_semicondutores"
    ]
  },
  {
    "id": "licenca_de_eletronica_avancada",
    "legacyName": "Licença De Eletrônica Avançada",
    "legacySectorIndex": 11,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Eletrônica Avançada",
    "description": "Permite a fabricação de componentes eletrônicos complexos, robótica e sistemas de automação industrial.",
    "costCents": "520000000",
    "unlockedBuildingIds": [
      "fabrica_de_eletronicos",
      "fabrica_de_robos",
      "empresa_de_automacao_industrial"
    ]
  },
  {
    "id": "licenca_de_engenharia_mecanica_avancada",
    "legacyName": "Licença De Engenharia Mecânica Avançada",
    "legacySectorIndex": 12,
    "kind": "sector",
    "sector": "industria",
    "name": "Licença De Engenharia Mecânica Avançada",
    "description": "Habilita a produção de motores e veículos aeroespaciais/navais de alta complexidade tecnológica.",
    "costCents": "3200000000",
    "unlockedBuildingIds": [
      "fabrica_de_motores",
      "fabrica_de_foguetes",
      "fabrica_de_aeronaves",
      "estaleiro"
    ]
  },
  {
    "id": "licenca_global_de_comercio",
    "legacyName": "Licença Global De Comércio",
    "legacySectorIndex": 0,
    "kind": "global",
    "sector": "comercio",
    "name": "Licença Global De Comércio",
    "description": "Permite a abertura de estabelecimentos comerciais básicos, formando a rede inicial de comércio e serviços essenciais.",
    "costCents": "2850000",
    "unlockedBuildingIds": [
      "feira",
      "loja_de_moveis",
      "restaurante"
    ]
  },
  {
    "id": "licenca_de_comercio_local",
    "legacyName": "Licença De Comércio Local",
    "legacySectorIndex": 1,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Comércio Local",
    "description": "Autoriza operações de comércio varejista de alimentos e produtos básicos para suprir necessidades diárias da população.",
    "costCents": "1800000",
    "unlockedBuildingIds": [
      "padaria",
      "acougue",
      "camara_fria"
    ]
  },
  {
    "id": "licenca_de_servicos_e_saude",
    "legacyName": "Licença De Serviços E Saúde",
    "legacySectorIndex": 2,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Serviços E Saúde",
    "description": "Autoriza a prestação de serviços especializados em saúde animal, humana e alimentação, melhorando a qualidade de vida urbana.",
    "costCents": "3000000",
    "unlockedBuildingIds": [
      "petshop",
      "farmacia",
      "cafeteria"
    ]
  },
  {
    "id": "licenca_global_de_comercio_maior",
    "legacyName": "Licença Global De Comércio Maior",
    "legacySectorIndex": 3,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença Global De Comércio Maior",
    "description": "Permite a abertura de estabelecimentos comerciais básicos, formando a rede inicial de comércio e serviços essenciais.",
    "costCents": "6600000",
    "unlockedBuildingIds": [
      "livraria",
      "mercado",
      "adega"
    ]
  },
  {
    "id": "licenca_de_varejo",
    "legacyName": "Licença De Varejo",
    "legacySectorIndex": 4,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Varejo",
    "description": "Habilita estabelecimentos de conveniência e postos de combustível, importantes para o abastecimento local e mobilidade urbana.",
    "costCents": "13900000",
    "unlockedBuildingIds": [
      "loja_de_conveniencia",
      "posto_de_combustiveis",
      "rede_de_fast_food"
    ]
  },
  {
    "id": "licenca_de_varejo_especializado",
    "legacyName": "Licença De Varejo Especializado",
    "legacySectorIndex": 5,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Varejo Especializado",
    "description": "Habilita lojas departamentais e especializadas em moda, ampliando as opções de consumo e vestuário para a população.",
    "costCents": "4100000",
    "unlockedBuildingIds": [
      "loja_de_departamentos",
      "loja_de_calcados",
      "loja_de_vestuario"
    ]
  },
  {
    "id": "licenca_de_comercio_de_tecnologia",
    "legacyName": "Licença De Comércio De Tecnologia",
    "legacySectorIndex": 6,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Comércio De Tecnologia",
    "description": "Permite a abertura de lojas voltadas para a venda de eletrônicos e dispositivos tecnológicos, desbloqueando novos mercados de consumo.",
    "costCents": "16500000",
    "unlockedBuildingIds": [
      "loja_de_gadgets_e_wearables",
      "loja_de_games",
      "loja_de_celulares",
      "loja_de_informatica"
    ]
  },
  {
    "id": "licenca_de_logistica_e_transporte",
    "legacyName": "Licença De Logística E Transporte",
    "legacySectorIndex": 7,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Logística E Transporte",
    "description": "Autoriza a operação de centros de distribuição e transporte de mercadorias, essencial para a cadeia de suprimentos da cidade.",
    "costCents": "50200000",
    "unlockedBuildingIds": [
      "centro_de_transporte_e_entrega",
      "centro_de_distribuicao",
      "armazem_logistico",
      "transporte_petrolifero"
    ]
  },
  {
    "id": "licenca_de_comercio_urbano",
    "legacyName": "Licença De Comércio Urbano",
    "legacySectorIndex": 8,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Comércio Urbano",
    "description": "Permite a operação de lojas especializadas e serviços urbanos de médio porte, elevando o nível comercial da cidade.",
    "costCents": "32500000",
    "unlockedBuildingIds": [
      "loja_de_eletronicos",
      "joalheria",
      "concessionaria_de_veiculos"
    ]
  },
  {
    "id": "licenca_de_shoppings",
    "legacyName": "Licença De Shoppings",
    "legacySectorIndex": 9,
    "kind": "sector",
    "sector": "comercio",
    "name": "Licença De Shoppings",
    "description": "Permite a construção de centros comerciais de grande porte, impulsionando a economia e o comércio em escala regional.",
    "costCents": "100000000",
    "unlockedBuildingIds": [
      "shopping_popular",
      "shopping_center"
    ]
  },
  {
    "id": "licenca_global_imobiliaria",
    "legacyName": "Licença Global Imobiliária",
    "legacySectorIndex": 0,
    "kind": "global",
    "sector": "imobiliario",
    "name": "Licença Global Imobiliária",
    "description": "Permite operações básicas de construção civil, terraplanagem e regularização de propriedades, essencial para o desenvolvimento urbano inicial.",
    "costCents": "18000000",
    "unlockedBuildingIds": [
      "cartorio_e_licencas",
      "terraplanagem_e_pavimentacao",
      "construtora_de_pequenas_obras"
    ]
  },
  {
    "id": "licenca_de_projetos_e_design",
    "legacyName": "Licença De Projetos e Design",
    "legacySectorIndex": 1,
    "kind": "sector",
    "sector": "imobiliario",
    "name": "Licença De Projetos e Design",
    "description": "Habilita a elaboração de projetos arquitetônicos, design de interiores e consultorias técnicas em engenharia civil, essenciais para obras e empreendimentos.",
    "costCents": "24000000",
    "unlockedBuildingIds": [
      "escritorio_de_design_de_interiores",
      "escritorio_de_arquitetura",
      "consultoria_em_engenharia_civil"
    ]
  },
  {
    "id": "licenca_de_construcao_imobiliaria",
    "legacyName": "Licença De Construção Imobiliária",
    "legacySectorIndex": 2,
    "kind": "sector",
    "sector": "imobiliario",
    "name": "Licença De Construção Imobiliária",
    "description": "Autoriza a atuação no setor imobiliário, permitindo a construção, administração e comercialização de imóveis residenciais e comerciais.",
    "costCents": "32000000",
    "unlockedBuildingIds": [
      "construtora",
      "imobiliaria_residencial",
      "imobiliaria_comercial"
    ]
  },
  {
    "id": "licenca_comercial_e_residencial",
    "legacyName": "Licença Comercial E Residencial",
    "legacySectorIndex": 3,
    "kind": "sector",
    "sector": "imobiliario",
    "name": "Licença Comercial E Residencial",
    "description": "Permite a construção de grandes empreendimentos mistos que combinam espaços comerciais e residenciais de alto padrão.",
    "costCents": "180000000",
    "unlockedBuildingIds": [
      "construtora_de_infraestruturas",
      "mega_mercado",
      "predio_de_alto_padrao"
    ]
  },
  {
    "id": "licenca_de_grandes_infraestruturas",
    "legacyName": "Licença De Grandes Infraestruturas",
    "legacySectorIndex": 4,
    "kind": "sector",
    "sector": "imobiliario",
    "name": "Licença De Grandes Infraestruturas",
    "description": "Autoriza a construção de obras de infraestrutura estratégica como aeroportos e portos, fundamentais para o transporte regional e nacional.",
    "costCents": "2600000000",
    "unlockedBuildingIds": [
      "hangar",
      "aeroporto",
      "porto"
    ]
  },
  {
    "id": "licenca_de_mineracao",
    "legacyName": "Licença De Mineração",
    "legacySectorIndex": 5,
    "kind": "sector",
    "sector": "imobiliario",
    "name": "Licença De Mineração",
    "description": "Habilita a exploração de recursos minerais convencionais, radioativos e pedras preciosas, impulsionando a indústria extrativista.",
    "costCents": "1050000000",
    "unlockedBuildingIds": [
      "mineradora",
      "mineradora_radioativa",
      "mineradora_de_pedras_preciosas"
    ]
  },
  {
    "id": "licenca_de_construcoes_energeticas",
    "legacyName": "Licença De Construções Energéticas",
    "legacySectorIndex": 6,
    "kind": "sector",
    "sector": "imobiliario",
    "name": "Licença De Construções Energéticas",
    "description": "Autoriza a implantação de infraestruturas especializadas em produção e armazenamento de combustíveis e bioenergia.",
    "costCents": "550000000",
    "unlockedBuildingIds": [
      "centro_de_coleta_de_biomassa",
      "tanque_de_armazenamento_de_fluidos",
      "plataforma_de_petroleo"
    ]
  },
  {
    "id": "licenca_global_de_energia",
    "legacyName": "Licença Global De Energia",
    "legacySectorIndex": 0,
    "kind": "global",
    "sector": "energia",
    "name": "Licença Global De Energia",
    "description": "Permite a construção de infraestrutura básica de distribuição e geração de energia, incluindo redes elétricas e usinas solares fotovoltaicas.",
    "costCents": "25000000",
    "unlockedBuildingIds": [
      "subestacao_de_energia",
      "rede_de_distribuicao_eletrica",
      "usina_solar"
    ]
  },
  {
    "id": "licenca_de_fabricas_energeticas",
    "legacyName": "Licença De Fábricas Energéticas",
    "legacySectorIndex": 1,
    "kind": "sector",
    "sector": "energia",
    "name": "Licença De Fábricas Energéticas",
    "description": "Habilita a fabricação de componentes para geração de energia renovável e armazenamento.",
    "costCents": "31000000",
    "unlockedBuildingIds": [
      "fabrica_de_turbinas_eolicas",
      "fabrica_de_paineis_solares",
      "fabrica_de_baterias"
    ]
  },
  {
    "id": "licenca_de_comercios_energeticos",
    "legacyName": "Licença De Comércios Energéticos",
    "legacySectorIndex": 2,
    "kind": "sector",
    "sector": "energia",
    "name": "Licença De Comércios Energéticos",
    "description": "Autoriza a abertura e operação de estabelecimentos voltados à venda e distribuição de energia e derivados, incluindo comércio de créditos energéticos e tecnologias associadas.",
    "costCents": "49000000",
    "unlockedBuildingIds": [
      "empresa_de_comercio_energetico",
      "empresa_de_consultoria_energetica",
      "estacao_de_carregamento"
    ]
  },
  {
    "id": "licenca_de_melhoria_energetica",
    "legacyName": "Licença De Melhoria Energética",
    "legacySectorIndex": 3,
    "kind": "sector",
    "sector": "energia",
    "name": "Licença De Melhoria Energética",
    "description": "Autoriza centros de pesquisa e desenvolvimento de tecnologias para armazenamento e eficiência energética, incluindo estações de carregamento veicular.",
    "costCents": "50000000",
    "unlockedBuildingIds": [
      "centro_de_pesquisa_energetica",
      "centro_de_reciclagem_de_baterias",
      "centro_de_pesquisa_em_energias_renovaveis"
    ]
  },
  {
    "id": "licenca_de_energia_sustentavel",
    "legacyName": "Licença De Energia Sustentável",
    "legacySectorIndex": 4,
    "kind": "sector",
    "sector": "energia",
    "name": "Licença De Energia Sustentável",
    "description": "Habilita a construção de usinas que utilizam biomassa e biocombustíveis, oferecendo soluções energéticas renováveis e de baixo impacto ambiental.",
    "costCents": "110000000",
    "unlockedBuildingIds": [
      "usina_termeletrica_a_biocombustiveis",
      "usina_de_biomassa"
    ]
  },
  {
    "id": "licenca_de_usinas",
    "legacyName": "Licença De Usinas",
    "legacySectorIndex": 5,
    "kind": "sector",
    "sector": "energia",
    "name": "Licença De Usinas",
    "description": "Permite a instalação de grandes complexos geradores de energia convencionais, incluindo hidrelétricas, termelétricas e parques eólicos.",
    "costCents": "350000000",
    "unlockedBuildingIds": [
      "usina_hidreletrica",
      "parque_eolico",
      "usina_termeletrica"
    ]
  },
  {
    "id": "licenca_de_usinas_nucleares",
    "legacyName": "Licença De Usinas Nucleares",
    "legacySectorIndex": 6,
    "kind": "sector",
    "sector": "energia",
    "name": "Licença De Usinas Nucleares",
    "description": "Concede autorização para construção e operação de usinas nucleares de fissão e fusão, representando o ápice da tecnologia energética no jogo.",
    "costCents": "10000000000",
    "unlockedBuildingIds": [
      "armazem_de_materiais_sensiveis",
      "reator_nuclear_convencional",
      "usina_de_fusao_nuclear"
    ]
  }
];
