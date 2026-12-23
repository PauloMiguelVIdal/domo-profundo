# Changelog de Refatoração e Correções de Regras — Domo Profundo

Este documento registra todas as correções relevantes de bugs, inconsistências e consolidações de regras de negócio realizadas durante a migração arquitetural, seguindo o formato obrigatório de 4 campos.

---

## Fase 0 — Baseline, Limpeza, Consolidação de Mercado e Regras Oficiais

### [F0-01] Restauração do Build de Produção e Remoção de Código Morto
1. **Problema:** O build de produção (`vite build`) falhava porque `src/centralDeDadosContext.jsx` havia sido 100% comentado, mas 17 arquivos ainda importavam `CentraldeDadosContext` (incluindo `employees.jsx` importado em `interface.jsx` e `PatrimonioInterface.jsx` renderizado quando `vision === "financas"`). Havia também 3 imports case-sensitive (`./BuildingModel`, `./buildingModels`) que quebram em Linux/CI e 40+ arquivos mortos/mocks.
2. **Comportamento anterior:** `vite build` falhava em ~9s; abrir `PatrimonioInterface` gerava erro de runtime; `App.jsx` continha caminho com barra dupla `../public/outrasImagens//tela cheia.png`.
3. **Correção realizada:** Removidos todos os arquivos comprovadamente mortos/comentados/mocks (preservados no histórico Git), removidos os imports não utilizados em `interface.jsx`, `Dashboard.jsx`, `Buttons.jsx`, `buy.jsx`, `SideInformations.jsx`, `App.jsx`; removido o import morto de `CentraldeDadosContext` em `PatrimonioInterface.jsx`; corrigido o casing dos imports em `MapWorld.jsx` e `Buildingmodel.jsx`; removidos ativos comprovadamente ociosos em `public/models/`, `public/outrasImagens/`, `public/sounds/` e `public/buildings/`.
4. **Comportamento oficial:** Build de produção limpo e funcional, sem código morto ou referências quebradas ao contexto legado.

### [F0-02] Padronização da Configuração Inicial de Nova Partida (`NewGameConfig`)
1. **Problema:** Valores de debug (`dia: 1000` em `useCentralStore.js`, `saldo: 100.000.000.000` e `Mega Holding` em `usePersistencia.js`, `saldo: 1.000.000` e `Micro Empresa` em `dadosEconomyGlobal.jsx`) conflitavam entre si e corrompiam toda nova partida.
2. **Comportamento anterior:** Um novo jogo iniciava no Dia 1000 com R$ 100 bilhões e classificação `Mega Holding`.
3. **Correção realizada:** Criado `src/config/newGameConfig.js` com `DEFAULT_NEW_GAME_CONFIG` e `createNewGameConfig(overrides)` (preparado para futura interface de configuração de nova partida). Atualizados `useCentralStore.js`, `usePersistencia.js` e `dadosEconomyGlobal.jsx` para consumir essa fonte única.
4. **Comportamento oficial:** Toda nova partida padrão inicia no **Dia 1**, com **R$ 100.000** de saldo e categoria **Empreendimento Individual** (`maxSetores: 2`, `maxUnico: 3`, `maxDiversos: 3`, `maxEdificios: 5`).

### [F0-03] Consolidação do Mercado Global em `MercadoGlobal/` e Liquidação em 10 Dias
1. **Problema:** Existiam duas interfaces de Mercado Global (`MarketInterface.jsx` ativa vs `MercadoGlobal/` comentada), dois catálogos divergentes (`ProductCatalog.jsx` com 243 itens corrompidos vs `TablePrice.jsx` com 240 itens), 3 produtos sem preço em `marketPrices`, bug de acentuação `"declinio"` vs `"declínio"`, e `registrarVendaMercado` em `GameContext.jsx` lançava `ReferenceError` (`atualizarEcoCallback` não desestruturado) além de liquidar instantaneamente em vez de respeitar 10 dias.
2. **Comportamento anterior:** `MarketInterface.jsx` exibia 3 itens `Silício Puro` duplicados, `couro` com `slotSize` 100x maior, divisão por zero em 3 itens sem preço, preços nunca reduziam em `"declinio"`, e `MercadoGlobal/TradeModal` quebrava ao vender.
3. **Correção realizada:** Ativado `MercadoGlobal/` em `Dashboard.jsx`; removidos `MarketInterface.jsx`, `QuantityModal.jsx` e `ProductCatalog.jsx` (migrando `SidebarFinancas.jsx`, `SideInformations.jsx` e `StorageInterface.jsx` para `TablePrice.jsx`); corrigidos os 3 produtos sem preço em `TablePrice.jsx` (`oleoAntimicrobiano`, `minérioNeodímio`, `combustivelCarro`) e o multiplicador `"declinio"`/`"declínio"` em `TablePrice.jsx` e `MercadoGlobal/economyHelpers.js`; corrigidos `registrarCompraMercado`, `registrarVendaMercado` e `processarTransacoesMercado` em `GameContext.jsx` (validação de inteiro positivo, desestruturação de `atualizarEcoCallback`, sem side-effects dentro de updaters de `setState`, liquidação de venda em 10 dias) e atualizado `TradeModal.jsx` para refletir o prazo oficial de 10 dias.
4. **Comportamento oficial:** `MercadoGlobal/` é a única interface de mercado, operando sobre catálogo único de produtos, com **compra em 10 dias** (débito imediato de saldo, entrega em 10d) e **venda em 10 dias** (débito imediato de estoque, crédito de saldo em 10d).

### [F0-04] Centralização da Regra de Limite de Crédito Bancário (0,1x–0,3x do Patrimônio)
1. **Problema:** Existiam 3 fórmulas incompatíveis para limite de crédito: `BankModel.jsx` exibia `1x–3x` patrimônio, `ModalBank.jsx` criava contratos com `0,1x–0,3x` patrimônio e `BankInterface.jsx` sobrescrevia o limite a cada 120 dias com faixas fixas (`10k–1,5M`). Além disso, `BankInterface.jsx` quebrava quando `contrato1` era nulo (acesso antes da guarda + violação de Rules of Hooks) e perdia aumentos de limite ao quitar empréstimos ativos.
2. **Comportamento anterior:** O limite exibido na contratação contradizia o limite concedido, era substituído após 120 dias por uma tabela fixa, aumentos durante empréstimos ativos eram descartados na quitação, e `ModalBank.jsx` sempre exibia `"Empreendimento Individual"` e reabria o modal de confirmação sobre o aviso de slots.
3. **Correção realizada:** Criado `src/config/bankingRules.js` com `CREDIT_LIMIT_MULTIPLIERS = { baixo: 0.1, medio: 0.2, alto: 0.3 }` e `calcularLimiteCredito(patrimonio, nivel)`. Atualizados `BankModel.jsx`, `ModalBank.jsx`, `BankInterface.jsx` e `LoanCarousel.jsx` para usar a regra centralizada, corrigida a ordem de hooks e guarda nula em `BankInterface.jsx`, preservado o aumento de limite ao quitar empréstimos ativos, e corrigida a exibição de porte/modal em `ModalBank.jsx`.
4. **Comportamento oficial:** O limite de crédito bancário (criação e revisões de 120 dias) é sempre `0,1x` (baixo), `0,2x` (médio) ou `0,3x` (alto) do patrimônio da empresa (calculado exclusivamente sobre edifícios finais), preservando revisões de limite após quitação de empréstimos.

### [F0-05] Fechamento da Revisão de Integridade da Fase 0 (Mercado, Persistência e Remoção de Dependências Legadas)
1. **Problema:** A revisão independente apontou: (a) compras no `MercadoGlobal` não reservavam slots em trânsito nem validavam capacidade no `GameContext`, e `SimuladorRentabilidade`/`economyHelpers` ainda exibiam `"Imediato"` para compras; (b) `sanitizarEconomiaSalva` ainda tinha fallback `1000000`, `BankInterface`/`LoanCarousel` tinham `dia || 1000`, `MapWorld` tinha `'Micro Empresa'`, `usePersistencia.js` mantinha 180 linhas mortas e `useCentralStore.merge` mutava `EDIFICIOS_FINAIS_DINAMICOS_INICIAL` in-place; (c) restavam `ToggleButton.jsx` órfão, `MercadoGlobal` legado em `TablePrice.jsx`, import estático não usado de `MapWorld.jsx` em `Dashboard.jsx` e 5 dependências obsoletas (`@mui/material`, `@emotion/react`, `@emotion/styled`, `honeycomb-grid`, `@types/three`).
2. **Comportamento anterior:** Era possível enfileirar compras acima da capacidade de armazenamento; simulador indicava entrega imediata; `buy.jsx` carregava ~240 kB de MUI+Emotion para 4 cards; `MapWorld.jsx` importava `honeycomb-grid` para uma única espiral de 271 hexes.
3. **Correção realizada:** Adicionada validação de capacidade + slots em trânsito em `GameContext.registrarCompraMercado` e `TradeModal.jsx`, ref `marketTransactionsRef` para processamento seguro em `processarTransacoesMercado`, e atualizado texto/tempo para 10 dias no simulador; corrigidos todos os fallbacks (`100000`, `dia || 1`, `Empreendimento Individual`), limpeza de `usePersistencia.js`, clone seguro em `useCentralStore.merge`, remoção de `ToggleButton.jsx` e do componente legado em `TablePrice.jsx`; migrado `buy.jsx` para Tailwind CSS puro e substituído `honeycomb-grid` em `MapWorld.jsx` por gerador axial puro, desinstalando `@mui/material`, `@emotion/react`, `@emotion/styled`, `honeycomb-grid` e `@types/three`. `combustivelCarro` mantido no catálogo como produto oficial (`R$ 8.000` até eventual redefinição explícita).
4. **Comportamento oficial:** Mercado Global valida saldo, estoque e capacidade considerando ordens em trânsito com prazo de 10 dias para compra e venda; nova partida/reset/save respeitam estritamente `DEFAULT_NEW_GAME_CONFIG`; bundle livre de MUI, Emotion, `honeycomb-grid` e `@types/three`.

---

## Fase 1 — Infraestrutura de Monorepo Modular, Contratos, Game Engine Inicial, API e CI

### [F1-01] Estruturação do Monorepo com `npm workspaces`, TypeScript Strict, Prisma e CI
1. **Problema:** O repositório não possuía separação arquitetural entre frontend, regras puras de jogo, contratos e backend autoritativo, nem configuração de TypeScript strict, testes automatizados, banco relacional ou pipeline de CI.
2. **Comportamento anterior:** Toda a aplicação residia na raiz como projeto Vite/JS único, sem testes e sem persistência transacional.
3. **Correção realizada:** Consolidado o frontend existente em `apps/web/` (preservando `public/` e todos os caminhos relativos de assets; corrigidos o typo `heigth` e chave duplicada `'5xl'` em `apps/web/tailwind.config.js` e `<title>` em `apps/web/index.html`). Criados `packages/contracts` (`@domo/contracts` com Zod), `packages/game-engine` (`@domo/game-engine` puro com PRNG injetável e centavos em `BigInt`), `apps/api` (`@domo/api` com Express + OpenAPI 3.1 + Supertest), `prisma/schema.prisma` (PostgreSQL single-user evoluível), `docker-compose.yml`, `.env.example` e `.github/workflows/ci.yml`.
4. **Comportamento oficial:** Monólito modular em `npm workspaces` com build, typecheck strict, validação de schema Prisma e testes Vitest/Supertest executáveis de forma integrada pela raiz.

---

## Fase 2 — Normalização de Catálogos, Contratos Zod e Testes de Integridade Referencial

### [F2-01] Extração dos Catálogos Oficiais por ID Estável em `@domo/game-engine`
1. **Problema:** Os catálogos estáticos do jogo estavam espalhados em arquivos JS/JSX legados (`TablePrice.jsx`, `dadosEstáticos.js`, `productionFormulasConfig.jsx`, `salesFormulasConfig.jsx`, `GameContext.jsx`, `BankModel.jsx`, `dadosEconomyGlobal.jsx`), indexados por posição numérica de array ou nomes acentuados, com IDs duplicados (3 receitas de produção e 6 fórmulas comerciais), 5 referências de produtos quebradas em receitas, 1 perfil de armazenamento com nome incorreto (`"Armazém Especializado de Materiais Sensíveis"`), e 41 perfis de armazenamento usando string simples em vez de array em `categoriasPermitidas`.
2. **Comportamento anterior:** Buscas globais por ID de receita/venda retornavam o item errado; a receita `teste_laboratorial` (`enzima`) era impossível; `Escavadeira` e `sacaIndustrial` não batiam com o catálogo; a categoria `"materiais sensíveis"` possuía capacidade permanente de `0`.
3. **Correção realizada:** Adicionados schemas Zod completos em `packages/contracts/src/catalogs.ts`. Gerados módulos TypeScript puros e normalizados com IDs ASCII estáveis em `packages/game-engine/src/catalogs/` (`240` produtos, `4` imóveis base, `161` edifícios, `53` licenças sendo `6` globais + `47` setoriais, `10` portes empresariais, `48` edifícios produtores / `176` receitas, `14` edifícios comerciais / `38` fórmulas, `16` categorias / `88` perfis de armazenamento, `14` bancos / `42` cartões), todos com valores monetários em centavos (`string` de inteiros) e alíquotas em basis points (`bps`). Corrigidos:
   - Desambiguação dos 3 IDs duplicados de receitas (`bronze_industrial_*`, `celula_fotovoltaica_*`, `microcontroladores_*`).
   - Desambiguação dos 6 IDs duplicados de fórmulas comerciais usando `<buildingId>__<productId>`.
   - Correção dos 5 vínculos de produto em receitas (`sacaIndustrial` → `sacas_industriais`, `óleoAntimicrobiano` → `oleo_antimicrobiano`, `enzima` → `enzima_industrial`, `Escavadeira` → `escavadeira`).
   - Correção do nome de armazenamento `armazem_de_materiais_sensiveis` e normalização de `allowedCategories` para arrays tipados.
   - Exposto `GET /api/v1/catalogs/summary` em `apps/api` e adicionada suíte exaustiva `packages/game-engine/src/__tests__/catalogs.integrity.test.ts`.
4. **Comportamento oficial:** Todos os catálogos canônicos passam validação Zod e integridade referencial 100% automatizada, com zero IDs duplicados ou órfãos. **Ambiguidades preservadas sem invenção de regra para decisão futura:** (a) 11 bancos em `BankModel.jsx` declaram `cashbackType: "especifico"` sem `setorCashback` (`cashbackSector: null` preservado) e 2 cartões usam rótulos não setoriais (`Mega Credit / Mega Gold`: `"crédito"`, `Tech Bank / Tech Ultra`: `"startups"`); (b) `estaleiro` preserva suas categorias de armazenamento legadas até validação explícita de balanceamento; (c) 2 edifícios de P&D (`laboratorio_de_novos_combustiveis` e `centro_de_pesquisa_em_robotica`) mantêm `dailyUnitRevenueCents` negativo como custo operacional intencional (`SignedCentsStringSchema`).

---

## Fase 3 — Extração dos Módulos de Domínio Puros e Simulador `advanceDay()` (`@domo/game-engine`)

### [F3-01] Regras Puras Determinísticas, Correção de Exploits e Suíte de Testes
1. **Problema:** As regras econômicas críticas residiam acopladas em componentes React (`PayTexes.jsx`, `TaxesYear.jsx`, `EconomyGlobal.jsx`, `GameContext.jsx`, `BankInterface.jsx`, `cardsModal.jsx`, `SellModal.jsx`, `nextDay.jsx`), utilizando ponto flutuante IEEE-754, `Math.random()` não determinístico, closures desatualizadas e contendo bugs/exploits graves.
2. **Comportamento anterior:**
   - Armazenamento variável sofria dupla contagem entre categorias compartilhadas; produção ignorava limites de armazém.
   - `PayTexes.jsx:233` usava `ef[s]?.[idxRel]` sem `.edificios`, zerando todas as sinergias `RecebeMelhoraEficiencia`.
   - `SellModal.jsx:61` aplicava liquidação de 10% (em vez de 60%) em `declínio` acentuado.
   - `cardsModal.jsx:591` passava string para `verificarLimites`, permitindo burlar limites do porte empresarial.
   - `GameContext.jsx:1633` enfileirava contratos de venda mesmo sem estoque disponível (dinheiro grátis).
   - `BankInterface.jsx:526` usava `creditTier` em vez de `interestTier` para juros; `handlePayEarly` permitia saldo negativo; aportes em investimentos pós-fixados (`L727–750`) pagavam juros retroativos infinitos sobre todo o novo aporte.
3. **Correção realizada:** Extraídos módulos 100% puros em TypeScript strict com centavos inteiros (`BigInt`), milislots inteiros e PRNG injetável em `packages/game-engine/src/`:
   - `state.ts` (`GameState`, `createInitialGameState`, `DomainError`, `appendLedger`).
   - `economy.ts` (`advanceMacroEconomy` a cada 90d, multiplicadores de preço e faturamento).
   - `modules/storage.ts` (alocação exata de armazéns dedicados + variáveis compartilhados sem dupla contagem e reserva de compras em trânsito).
   - `modules/market.ts` (`placeMarketOrder` e `settleMarketOrdersForDay` com liquidação oficial de 10 dias para compra e venda).
   - `modules/buildings.ts` (imóveis base, licenças, upgrades sequenciais de porte, enforcement dos 4 limites, sinergias corrigidas, patrimônio exclusivo de edifícios finais e venda com liquidez corrigida).
   - `modules/production.ts` e `modules/sales.ts` (capacidade, jobs simultâneos, reporte explícito de overflow e bloqueio de venda sem estoque).
   - `banking.ts` (contratos, revisão de limite 120d preservada na quitação, empréstimos com `interestTier`, validação de saldo em quitação antecipada, e investimentos pós-fixados em tranches sem juros retroativos).
   - `modules/taxes.ts` e `engine/advanceDay.ts` (transição única Dia 270, tributação mensal/anual em passagem única e bloqueios oficiais).
   - Cobertos por 6 novas suítes de testes unitários e de regressão em `packages/game-engine/src/__tests__/`.
4. **Comportamento oficial:** Toda a simulação econômica central do Domo Profundo roda de forma pura, determinística e reproduzível sem React, Express, Prisma ou DOM.

---

## Fase 4 — Backend Autoritativo Express + Prisma + Locking Otimista

### [F4-01] API Transacional Completa e Persistência Relacional (`apps/api` & `prisma/`)
1. **Problema:** O backend em `apps/api` ainda possuía apenas rotas de leitura/preview (`/health`, `/config/defaults`, `/catalogs/summary`, `/banking/credit-limit/preview`), e o `prisma/schema.prisma` não cobria todo o `GameState` da Fase 3 (edifícios base, conversão Estágio 2, impostos devidos, histórico diário de receita, jobs de produção/venda e contratos de venda).
2. **Comportamento anterior:** Nenhuma mutação de jogo (criar save, avançar dia, construir, operar mercado, produzir, vender, bancos, impostos) era persistida nem validada autoritativamente no servidor.
3. **Correção realizada:**
   - Schema Prisma expandido (`GameSave`, `SectorState`, `FinancialLedger.entryIndex`, novos modelos `ProductionJob`, `SalesContract`, `SalesJob`) e cliente regenerado (`prisma generate`).
   - Novos contratos Zod em `packages/contracts/src/api.ts` para todas as mutações (todos suportando `expectedVersion` para locking otimista).
   - Camada de repositório `SaveRepository` com `PrismaSaveRepository` (transações ACID + `updateMany` com guarda de versão) e `InMemorySaveRepository` (clonagem profunda com rollback atômico para testes determinísticos).
   - Serializador JSON-safe para `BigInt` (`gameStateSerializer.ts`) e middleware centralizado `errorHandler.ts` mapeando erros Zod (`400`), `NotFoundError` (`404`), `VersionConflictError` (`409`) e `DomainError` (`400`/`404`/`409`/`422`).
   - 7 roteadores modulares em `apps/api/src/modules/` (`saves`, `tick`, `buildings`, `market`, `production`, `banking`, `taxes`), documentação OpenAPI 3.1 atualizada e suíte Supertest `saves.api.test.ts`.
4. **Comportamento oficial:** O backend Express é a fonte autoritativa de verdade do estado do jogo em modo single-user evolutivo (`userId` padrão `"local-player"`), garantindo atomicidade, validação em runtime via Zod, locking otimista e execução pura das regras em `@domo/game-engine`.

### [F4-02] Migration Inicial Prisma, Correção de FK no Encerramento Bancário e Suíte de Integração PostgreSQL Real
1. **Problema:** Não existia migration versionada em `prisma/migrations/`, o `PrismaSaveRepository` recriava `Loan`/`Investment` históricos sem filtrar contratos já encerrados (risco de erro de FK `P2003` no PostgreSQL após `closeBankContract`), e ainda não havia testes reais contra PostgreSQL.
2. **Comportamento anterior:** Apenas `InMemorySaveRepository` era exercitado nos testes automatizados; encerrar um contrato bancário com empréstimo quitado ou investimento resgatado falharia na inserção relacional em PostgreSQL real.
3. **Correção realizada:**
   - Criada e aplicada a migration `prisma/migrations/20261223053023_init_phase4_schema` no PostgreSQL local (Docker Compose `domo-profundo-db`).
   - Em `apps/api/src/repositories/prismaSaveRepository.ts`, filtrado `nextState.loans` e `nextState.investments` pelos `activeContractIds` antes do `createMany`.
   - Adicionados scripts `db:migrate:status`, `db:migrate:deploy` e `test:db` em `package.json` / `apps/api/package.json` (mantendo `npm run test` isolado de testes `*.integration.test.ts` para CI sem banco).
   - Criada suíte real `apps/api/src/__tests__/prismaSaveRepository.integration.test.ts` (zero mocks) cobrindo CRUD + cascade delete, round-trip completo de `GameState` com `BigInt` e ordenação de ledger, locking otimista + corrida concorrente + rollback ACID, regressão `P2003` em `closeBankContract`, e fluxo HTTP end-to-end via Supertest + PostgreSQL.
4. **Comportamento oficial:** A persistência relacional em PostgreSQL é validada por migrations versionadas e testes reais de integração sem mocks, preservando integridade referencial, locking otimista e atomicidade ACID.

---

## Fase 5 — Integração Incremental do Frontend com Backend Autoritativo (`apps/web`)

### [F5-01] Fundação TanStack Query, Cliente HTTP Tipado, Adaptador de Estado e Primeiro Vertical Slice
1. **Problema:** O frontend `apps/web` ainda operava 100% em estado local (`useCentralStore` + `DadosEconomyGlobalContext` + `localStorage`), sem cliente HTTP tipado, sem camada de cache/sincronização de servidor e sem comunicação com a API autoritativa Express/PostgreSQL concluída na Fase 4.
2. **Comportamento anterior:** Nenhuma ação do jogador consultava ou persistia dados no backend; o frontend não possuía `@tanstack/react-query` nem testes automatizados em `@domo/web`.
3. **Correção realizada:**
   - Instalado `@tanstack/react-query` em `apps/web` e configurado proxy de desenvolvimento `/api` e `/health` → `http://localhost:3001` em `apps/web/vite.config.js`.
   - Criados em TypeScript strict: `apps/web/src/lib/queryClient.ts`, `apps/web/src/stores/uiStore.ts` (estado de UI puro, sem leituras top-level de `localStorage`), `apps/web/src/services/gameApi.ts` (cliente tipado cobrindo todas as rotas da Fase 4 com `ApiError`), `apps/web/src/lib/stateAdapter.ts` (conversão de `GameSaveDto` em centavos `BigInt` para os stores legados) e `apps/web/src/hooks/useGameApi.ts` (queries e mutations com `expectedVersion` automático).
   - Criado `apps/web/src/components/BackendSyncBridge.tsx` e montado no `App.jsx` com indicador discreto de status (`API v<n>` / `Modo Local (API offline)`), auto-bootstrap de save padrão quando online e botões `Sync` / `Novo Jogo`.
   - Conectado o primeiro vertical slice autoritativo em `apps/web/src/components/buy.jsx` (compra de `terrenos`, `lojasP`, `lojasM`, `lojasG` via backend quando online, mantendo fallback local offline) e recriação de save em `apps/web/src/interface.jsx` (`handleConfirmarFalencia`).
   - Adicionados testes unitários `apps/web/src/__tests__/stateAdapter.test.ts` e `apps/web/src/__tests__/gameApi.test.ts`, e incluído `@domo/web` no script raiz `npm run test`.
4. **Comportamento oficial:** O frontend já se conecta autoritativamente ao backend Express/PostgreSQL para bootstrap/hidratação de save e compra de imóveis base via TanStack Query, mantendo compatibilidade offline e preparando a Fase 5B (migração conjunta de `nextDay.jsx`, `PayTexes.jsx` e `EconomyGlobal.jsx`).

### [F5-02] Migração Autoritativa de Tick Diário, Impostos e Economia Macro (`nextDay`, `PayTexes`, `TaxesYear`, `EconomyGlobal`)
1. **Problema:** Os componentes `nextDay.jsx`, `PayTexes.jsx`, `TaxesYear.jsx` e `EconomyGlobal.jsx` disparavam múltiplos `useEffect([dia])` acoplados que calculavam faturamento, impostos, patrimônio e economia aleatória diretamente no navegador — causando risco de dupla contagem se o tick rodasse no backend. Além disso, `EconomyGlobal.jsx` não reconhecia as chaves acentuadas `"declínio"` / `"estável"` / `"recessão"` em `corClasse` (exibindo fundo preto), e `nextDay.jsx` lia `despesasPagas` de forma não reativa via `getState()`.
2. **Comportamento anterior:** Avançar o dia e pagar impostos ocorria localmente sem persistência autoritativa no servidor; `EconomyGlobal.jsx` caía em `bg-black` para `"declínio"`; o botão de próximo dia não reagia imediatamente a mudanças em `despesasPagas`.
3. **Correção realizada:**
   - Expandido `apps/web/src/lib/stateAdapter.ts` com `diaPagarDespesas`, `proximoPagamentoMensal`, `proximaEconomia`, `companyName`, `monthlyExpensesDue`, `diaPagarImpostoAnual`, `proximoPagamentoAnual`, `hasOverdueLoan`, suporte a `tickEvents` e helper `getBlockedReasonFeedback`.
   - `nextDay.jsx`: delega para `POST /api/v1/saves/:saveId/advance-day` quando online (sem rodar pipelines/faturamento duplicados no client), trata todos os 4 bloqueios oficiais (`BANKRUPT`, `UNPAID_MONTHLY_EXPENSES`, `OVERDUE_LOAN_INSTALLMENT`, `UNPAID_ANNUAL_TAX`), usa seletor reativo para `despesasPagas` e bloqueia cliques concorrentes.
   - `PayTexes.jsx`, `TaxesYear.jsx` e `EconomyGlobal.jsx`: desabilitam todos os `useEffect([dia])` mutadores quando online; `PayTexes` chama `/taxes/pay-monthly`, `TaxesYear` chama `/taxes/pay-annual` e `EconomyGlobal.jsx` aceita chaves com e sem acento em `corClasse`.
   - Testes unitários expandidos em `apps/web/src/__tests__/stateAdapter.test.ts`.
4. **Comportamento oficial:** Quando conectado ao backend, o avanço de dia, faturamento, impostos mensais/anuais, patrimônio e economia macro são 100% autoritativos no servidor Express/PostgreSQL, mantendo fallback local apenas em modo offline.

### [F5-03] Migração Autoritativa de Edifícios, Licenças, Porte, Mercado Global e Sistema Bancário
1. **Problema:** Os fluxos de compra/venda de edifícios finais (`cardsModal.jsx`, `SellModal.jsx`), licenças (`licenseModal.jsx`), upgrade de porte (`BusinessLicence.jsx`), mercado global (`MercadoGlobal/TradeModal.jsx`, `GameContext.jsx`) e sistema bancário (`ModalBank.jsx`, `BankInterface.jsx`) ainda atualizavam apenas o estado local do navegador. Além disso, `SellModal.jsx` caía no fallback de `10%` para `"declínio"` acentuado e `BankInterface.jsx` calculava a simulação de juros usando `nivelEmprestimo` em vez de `nivelJuros`.
2. **Comportamento anterior:** Operações de construção, mercado (10 dias) e bancos não eram persistidas nem validadas no backend quando online; `SellModal.jsx` depreciava erroneamente edifícios em `"declínio"`; a prévia de juros em `BankInterface.jsx` divergia da regra oficial do `game-engine`.
3. **Correção realizada:**
   - Criado `apps/web/src/lib/catalogBridge.ts` mapeando bidirecionalmente 100% dos catálogos legados ↔ canônicos (`240` produtos, `161` edifícios, `47` licenças setoriais, `14` bancos / `42` cartões) e conversão segura `reaisNumberToCentsString`.
   - Expandido `apps/web/src/lib/stateAdapter.ts` com hidratação de `buildings` + `carteira.carteiraAtual`, `unlockedLicenses` + `licençaLiberado`, `inventory`, `marketOrders`, `bankContracts` (preservando estilos visuais dos cartões), `activeLoans`, `availableLoans` e `activeInvestments`.
   - Migrados `BusinessLicence.jsx`, `licenseModal.jsx`, `cardsModal.jsx`, `SellModal.jsx`, `GameContext.jsx`, `MercadoGlobal/TradeModal.jsx`, `ModalBank.jsx` e `BankInterface.jsx` para as mutations TanStack Query autoritativas quando online (mantendo fallback local offline).
   - Corrigidos `percSetor` em `SellModal.jsx` (`"declínio"`/`"declinio"` = `60%`) e `calcularJurosTotal` em `BankInterface.jsx` (`config.juros[nivelJuros]`).
   - Desabilitados os dois `useEffect([diaAtualJogo])` legados de `BankInterface.jsx` quando online para evitar revisão duplicada de limite de crédito.
   - Criado `apps/web/src/__tests__/catalogBridge.test.ts` e expandido `apps/web/src/__tests__/stateAdapter.test.ts`.
4. **Comportamento oficial:** Construções, vendas, licenças, upgrades de porte, ordens de mercado (10 dias) e operações bancárias (limite `0,1x–0,3x`, empréstimos com `interestTier`, investimentos sem juros retroativos) são autoritativos no backend Express/PostgreSQL quando online.

### [F5-04] Migração Autoritativa de Produção, Contratos de Venda e CI com PostgreSQL Real
1. **Problema:** Os painéis de produção (`ProductionCard.jsx`), geração de contratos comerciais (`ManagerSellPanel.jsx`) e assinatura de vendas (`SellCard.jsx`) ainda operavam apenas em estado local no navegador, e o workflow de CI (`.github/workflows/ci.yml`) ainda não executava migrations nem a suíte `test:db` contra PostgreSQL real.
2. **Comportamento anterior:** Filas de produção, contratos de venda e vendas em andamento não eram sincronizados com o backend autoritativo quando online; a validação real com PostgreSQL ocorria apenas localmente.
3. **Correção realizada:**
   - Expandido `apps/web/src/lib/catalogBridge.ts` com mapeamento de todas as `176` receitas de produção (com desambiguação por edifício para os 3 IDs legados duplicados) e `38` fórmulas comerciais.
   - Expandido `apps/web/src/lib/stateAdapter.ts` com `buildLegacyProductionQueueFromSave`, `buildLegacySalesContractsByBuildingFromSave` e `buildLegacySellQueueFromSave`.
   - Atualizados `GameContext.jsx`, `ProductionCard.jsx`, `ManagerSellPanel.jsx` e `SellCard.jsx` para delegar geração de contratos, início de produção e assinatura de vendas às mutations TanStack Query autoritativas quando online (com guarda contra loops de geração e fallback local offline).
   - Adicionado service container `postgres:16-alpine` em `.github/workflows/ci.yml` executando `db:generate`, `db:migrate:deploy` e `test:db`.
   - Expandidos `catalogBridge.test.ts` e `stateAdapter.test.ts`.
4. **Comportamento oficial:** Todo o ciclo econômico principal (imóveis base, tick diário, impostos, economia macro, edifícios finais, licenças, porte, mercado 10 dias, bancos, produção e contratos de venda) está integrado ao backend Express/PostgreSQL autoritativo, e o CI valida inclusive as migrations e os testes reais de banco.
