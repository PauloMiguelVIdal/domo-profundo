# Domo Profundo — Auditoria Arquitetural, Funcional e de UX (`domo-profundo`)

> **Modo de execução:** estritamente somente leitura. Nenhum arquivo de implementação, estilo, store, regra de negócio ou configuração foi alterado. Este é o único arquivo criado pela auditoria.
>
> **Data da auditoria:** 2026-12-27
>
> **Cobertura:** Hub do Mapa 3D + Top Bar/Dock, Compra de Edifícios/Licenças, Cadeias Produtivas/Gerenciamento, Carteira/Bancos/Finanças, Mercado Global e Assistente de IA.

---

## 1. Resumo Executivo

O repositório `domo-profundo` opera hoje em uma **arquitetura híbrida (dual-path)** no meio de uma migração incremental para backend autoritativo:

- **Lado autoritativo (`packages/game-engine` + `apps/api` + PostgreSQL/Prisma):** apresenta modelagem financeira rigorosa em centavos (`bigint`), PRNG injetável, tick unificado (`POST /api/v1/saves/:saveId/advance-day` → `advanceDay.ts`), optimistic locking por `GameSave.version`, cálculo real de sinergias (`RecebeMelhoraEficiencia`), alocação de armazenamento em milislots sem dupla contagem, liquidação D+10 do Mercado Global, regras bancárias alinhadas ao ADR-002 (`0.1x`/`0.2x`/`0.3x` do patrimônio) e livro-razão (`ledger`).
- **Lado cliente legado (`apps/web`):** ainda concentra estado fragmentado em 4 mecanismos (`useCentralStore` com `persist`, `DadosEconomyGlobalContext` com debounce em `localStorage`, `GameContext` **apenas em memória**, e `PipelineContext` salvo offline mas **nunca recarregado**), além de `useUiStore` para metadados de sync e `contemplationMode`. Quando offline, o avanço de dia e as regras de negócio ficam pulverizados em ~10 `useEffect`s acoplados a componentes visuais da Top Bar.

### Principais conclusões para a equipe de redesign

1. **Bloqueadores arquiteturais críticos (`FATO` / `RISCO`):**
   - **Desacoplamento incompleto da Top Bar (`DEP-05`, `ARC-06`):** desmontar `NextDay`, `PayTexes`, `TaxesYear`, `EconomyGlobal`, `Converter`, `Events` ou `Offers` quebra a simulação offline e o botão `Dia +1` do `ContemplationHud` (que depende de `nextDay.jsx:348-353`).
   - **CSS Containing Block aprisionando modais (`DEP-03`):** `transform: scale(1)` / `translate3d(...)` em `interface.jsx:351,367` confina ~12 modais `position: fixed` sem `createPortal` dentro do painel central (`z-panel: 10`) ou da sidebar direita (`z-sidebar: 20`). Apenas `licenseButton.jsx:52` usa `createPortal` para modal.
   - **Hotkeys vazando em inputs e `algumModalAberto()` incompleto (`DEP-04`):** `q/w/e/r`, `s` e `f` usam `enableOnTags: ["INPUT","TEXTAREA","SELECT"]`, podendo executar compras/pagamentos enquanto o usuário digita.
   - **Deep-links 3D → Dashboard invisíveis (`HUB-02`, `DEP-01`):** `MapWorld.jsx` altera `abaSolicitada`/`edificioGerenciamento`/`vision`, mas não altera `dashboardAberto` (local em `interface.jsx:62`) nem desativa `contemplationMode` (`uiStore.ts`).
2. **Funcionalidades críticas quebradas ou desconectadas (`FATO`):**
   - **Game Over automático em soft-lock (`EST-04`):** em `notificação.jsx:212-225`, o botão "Reiniciar" apenas fecha `modal.estadoModal` sem resetar `fimGame` nem recarregar o jogo.
   - **Assistente de IA (`AIA-01`..`AIA-06`):** zero integração com LLM/API; 100% heurístico local, com bug crítico em `calcFin()` (1 dia de receita vs 30 dias de imposto fixo sem `× qtd`), dupla contagem de `sangramento` no score/badge, erro dimensional em `pressaoEstoque` (slots ÷ unidades/dia), e nenhuma ação/deep-link.
   - **Cadeias Produtivas (`PRD-01`..`PRD-06`):** pipelines não executam no modo online, `carregarPipelines` nunca é chamado no boot, arestas do React Flow são ignoradas na execução (`pipelineExecutor.js:614`), `EtapaArbitragem` falha por aridade errada (`PRD-04`), e `calcularStorageGlobal` recebe estruturas incompatíveis (`PRD-05`).
   - **Carteira e Bancos (`CRT-01`..`CRT-06`, `CRT-13`, `CRT-14`):** `calcROI` em `Dashboard.jsx:650-710` acumula 4 bugs; `totaisFinanceiros` e `snapshotDados` retornam sempre `0`; `BankInterface.jsx` exibe `cardData` e `cashbackData` 100% mockados com botão morto; `faturamento.faturamentoMensal` não é hidratado pelo `stateAdapter.ts` (deixando Faturamento zerado online na sidebar direita); `ledger` do backend não é exposto em nenhum lugar da UI.
   - **Feedback espacial no 3D (`HUB-01`):** `computeStarvedBuildings` lê `formula.inputs` (plural) quando `productionFormulasConfig.jsx` define `input` (singular), deixando `starvedMap` sempre vazio.
   - **Ofertas de imóveis base (`BLD-04`, `EST-08`), Eventos aleatórios offline (`EST-07`) e conclusão de Campanhas (`BLD-07`)** estão inoperantes.
3. **Dados valiosos já prontos no backend mas subutilizados na UI (`LACUNA`):** `save.state.ledger`, `save.storage`, `GET /api/v1/saves/:saveId/market/prices`, `events.productionOverflows`, `events.stage2RefundCents`, `deliveredMarketBuys`/`settledMarketSells`/`completedProductionJobs`/`settledSalesJobs`.

---

## 2. Escopo e Metodologia

### 2.1 Modo de trabalho e regras aplicadas
- **Somente leitura:** nenhuma edição em código, stores, estilos, configs, dependências ou commits. Único arquivo criado: `docs/audit-ui-ux-flows.md` (verificado ausente via `Test-Path docs/audit-ui-ux-flows.md` → `False`).
- **Baseado em evidências:** nomes de arquivos, comentários, tipos ou documentação antiga não foram aceitos como prova de funcionamento. Toda conclusão foi rastreada diretamente no código-fonte.
- **Taxonomia obrigatória:**
  - **FATO:** comprovado diretamente no código-fonte.
  - **INFERÊNCIA:** conclusão derivada de evidências, mas não comprovada diretamente em runtime.
  - **RISCO:** possibilidade de comportamento incorreto, inconsistência ou regressão que requer atenção/validação.
  - **LACUNA:** informação ou integração ausente, desconectada ou não confirmada nesta auditoria.

### 2.2 Organização em especialistas (Fases 0–7)
| Agente | Papel | Escopo principal | Prefixos de ID |
| --- | --- | --- | --- |
| **Agente 0** | Coordenador de Auditoria e Arquitetura | Reconhecimento, verificação cruzada, resolução de divergências e consolidação final | — |
| **Agente 1** | Arquitetura e Estado Global | Stores, contexts, `stateAdapter.ts`, persistência, API/Prisma, `nextDay`, `PayTexes`, Top Bar e modais globais | `ARC-*`, `EST-*` |
| **Agente 2** | Hub 3D e Construção | `MapWorld.jsx`, `ContemplationHud`, `SaleFloatLayer`, `spatialChainFeedback`, `buy`, `cardsModal`, `SellModal`, licenças e sorteios | `HUB-*`, `BLD-*` |
| **Agente 3** | Produção, Cadeias e Carteira | `CadeiaProdutiva`, `PipelineContext`, `GerenciamentoHub`, `Dashboard` (Carteira), `SidebarFinancas`, Bancos, impostos e engine | `PRD-*`, `CRT-*` |
| **Agente 4** | Mercado Global e Assistente de IA | `MercadoGlobal/*`, `market.routes.ts`, `market.ts` e inventário integral de `AssinstentIA.jsx` | `MKT-*`, `AIA-*` |
| **Agente 5** | Fluxos, UX e Dependências Cruzadas | `vision`, sinais cruzados, gates do dia 270, z-index/portais, hotkeys, órfãos, divergências com `docs/` e matriz de exposição | `DEP-*` |

### 2.3 Reconciliações validadas pelo Agente 0
Durante a consolidação cruzada, o Agente 0 inspecionou diretamente os trechos divergentes para fixar a evidência canônica:
1. **Rota autoritativa de tick diário:** é `POST /api/v1/saves/:saveId/advance-day` (`apps/api/src/modules/tick/tick.routes.ts:17-18`), e **não** `/tick`.
2. **Hidratação completa em `apps/web/src/lib/stateAdapter.ts:432-732`:** confirmado que `faturamento.faturamentoMensal` **não** é hidratado (apenas `faturamentoDiário`/`faturamentoDiario` quando `tickEvents` está presente em L516-521); `edificiosBase` hidrata apenas `quantidade`; `edificiosFinais` hidrata apenas `quantidade` e `licençaLiberado.liberado` (sem `powerUp`); `licençasGlobais` não é hidratado; `sectors[s].economiaSetor` hidrata apenas `estadoAtual`, `valorImpostoAnualAtual` e `patrimonio` (sem `ArrayFatuHistory` nem `percImpostoAnualAtual`); `activeInvestments` força `periodosProcessados: 0` (L638); `save.storage` e `save.state.ledger` não são consumidos pela UI.
3. **`licenseModal.jsx:144-147` + `dadosEstáticos.js:2-7`:** `EDIFICIOS_BASE_ESTATICOS` só possui `quantidadeNecTerreno`. Logo, `tPC`, `pPC`, `mPC` e `gPC` em `PainelCusto` avaliam sempre `0`, zerando o custo de imóveis base na estimativa de investimento faltante de uma licença.
4. **`RaffledBuildings.jsx:890,920,935-938`:** retorna `null` se `dia < 270`; a partir do `dia >= 270` monta o container e a **4ª instância duplicada** de `<TooltipPadrao id="saldo-tip" />`; só renderiza o botão de Campanhas a partir de `dia >= 400`.
5. **`cardsModal.jsx:334,546-553,1292-1300` + `licenseNec.jsx:39-48`:** `visibleId === "licenca"` nunca é setado em nenhum handler — `LicenseNec` é inalcançável (e causaria `TypeError` imediato se montado).
6. **`AssinstentIA.jsx:394-402,890-897,915`:** dupla contagem comprovada de `sangramento` no Score de Saúde (`gargalos` já contém `sangramento` e depois subtrai `sang * 5` novamente) e no badge `gargalos` (`gargalos.length + sang`); ícone do header vazio (`L915`).

---

## 3. Inventário Arquitetural

### 3.1 Monorepo e workspaces (`package.json:1-30`)
| Workspace | Pacote | Stack / Responsabilidade real | Entry point principal |
| --- | --- | --- | --- |
| `apps/web` | `@domo/web` | Vite 5.2, React 18.2, Tailwind 3.4, Zustand 5, Immer 11, TanStack Query 5.108, Framer Motion 12, Three.js 0.160 / R3F 8.18 / Drei 9.122, ReactFlow 11.11, Chart.js 4.4, `use-sound` 5, `react-tooltip` 5, `react-hotkeys-hook` 5, `lucide-react` 0.544. Proxy dev (`apps/web/vite.config.js:8-17`): `/api` e `/health` → `http://localhost:3001`. | `apps/web/src/main.jsx:7-10` → `App.jsx` → `interface.jsx` |
| `apps/api` | `@domo/api` | Express 4.21, Prisma Client 6.16, Zod 3.24, CORS. Usa `PrismaSaveRepository` se `env.DATABASE_URL` estiver definido, senão `InMemorySaveRepository` não-persistente. | `apps/api/src/server.ts:1-36`, `app.ts:42-96` |
| `packages/game-engine` | `@domo/game-engine` | Engine determinístico puro (sem React), valores em `bigint` centavos, PRNG injetável (`rng.ts`), catálogos canônicos (`catalogs/*.data.ts`), módulos de domínio (`buildings`, `market`, `production`, `sales`, `storage`, `taxes`, `banking`, `economy`) e tick unificado (`engine/advanceDay.ts`). | `packages/game-engine/src/index.ts` |
| `packages/contracts` | `@domo/contracts` | Schemas Zod compartilhados (`api.ts`, `banking.ts`, `catalogs.ts`, `common.ts`, `market.ts`). | `packages/contracts/src/index.ts` |
| `prisma/` | — | Schema PostgreSQL com 13 models (`GameSave`, `SectorState`, `OwnedBuilding`, `OwnedLicense`, `InventoryItem`, `MarketOrder`, `ProductionJob`, `SalesContract`, `SalesJob`, `BankContract`, `Loan`, `Investment`, `FinancialLedger`), single-user (`userId @default("local-player")`) com optimistic locking (`GameSave.version`). | `prisma/schema.prisma` |

### 3.2 Hierarquia de Providers e Shell (`apps/web/src/App.jsx:64-94`, `interface.jsx:129-423`)
1. `<MotionConfig reducedMotion="user">`
2. `<QueryClientProvider client={queryClient}>` (`lib/queryClient.ts`: `retry: 1`, `refetchOnWindowFocus: false`, `staleTime: 10_000`)
3. `<DadosEconomyGlobalProvider>` (`dadosEconomyGlobal.jsx`)
4. `<BackendSyncBridge />` (irmão de `GameProvider`, dentro de `DadosEconomyGlobalProvider`)
5. `<GameProvider>` (`components/GameContext.jsx`)
6. `<PipelineProvider>` (`components/PipelineContext.jsx`)
7. `<Interface />`:
   - Camada base (`z-base`): `<Mapworld />` (lazy)
   - Modais/overlays sempre montados: `ModalFalencia` (condicional), `NewStage`, `ModalExcesso`, `InputName`, `Offers`, `Events`, `Notificação`, `ModalAlert`, `ModalPerson`, `ModalInfo`, `ContemplationHud`, `SaleFloatLayer`
   - Top Bar (`64px`, `z-topbar`): `Informations` | `Day`, `TaxesYear`, `EconomyGlobal` (contém `<Converter />`), `RaffledBuildings`, `LicenceModalBusiness`, botão Falência, toggles `Painel`/`Dados`/`Mapa`, `Buttons` (`NextDay` [contém `<Sorteio />`], `PayTexes`, `Business`, `InfoPage` [só `dia >= 270`])
   - Sidebar esquerda (`20vw`, `z-sidebar`): `<Buy />`
   - Painel central (`z-panel`): `vision === "financas" ? <PatrimonioInterface /> : <Dashboard />`
   - Sidebar direita (`20vw`, `z-sidebar`): `<SidebarFinancas />`
   - Botão Fullscreen (`App.jsx:79-88`): posicionado em `absolute top-2 right-5 z-topbar` **fora** do flex da Top Bar.

### 3.3 Rotas da API (`apps/api/src/app.ts:42-96`, `modules/*/*.routes.ts`)
- **Saúde / Meta:** `GET /health`, `GET /api/v1/config/defaults`, `POST /api/v1/banking/credit-limit/preview`, `GET /api/v1/catalogs/summary`, `GET /api/docs/openapi.json`
- **Saves:** `POST /api/v1/saves`, `GET /api/v1/saves`, `GET /api/v1/saves/:saveId`, `DELETE /api/v1/saves/:saveId` *(sem rota PATCH/PUT para `companyName`)*
- **Tick:** `POST /api/v1/saves/:saveId/advance-day`
- **Edifícios / Licenças / Porte:** `POST .../base-buildings/buy`, `.../licenses/buy`, `.../company-tier/upgrade`, `.../buildings/buy`, `.../buildings/sell`
- **Mercado:** `GET .../market/prices`, `POST .../market/orders`
- **Produção / Vendas:** `POST .../production/start`, `POST .../sales/contracts/generate`, `POST .../sales/contracts/:contractId/accept`
- **Banco:** `POST .../banking/contracts`, `DELETE .../banking/contracts/:contractId`, `POST .../banking/loans`, `.../loans/:loanId/pay-installment`, `.../loans/:loanId/pay-early`, `POST .../banking/investments`, `.../investments/:investmentId/add-funds`, `.../investments/:investmentId/redeem`
- **Impostos:** `POST .../taxes/pay-monthly`, `POST .../taxes/pay-annual`
- **Ausentes no backend/Prisma (`ARC-05`):** `pipelines`, `events`/`eventoAtual`, `offers`, `raffledBuildings`/`itensSorteados`, `achievements` de edifícios base, renomear `companyName`, persistência efetiva de `gridQ`/`gridR` (colunas existem em `prisma/schema.prisma:69-70`, mas `PrismaSaveRepository.ts:414-419` nunca grava nem lê essas colunas).

### 3.4 Visão geral da arquitetura e sincronização

```mermaid
flowchart LR
  subgraph Client["apps/web (React + Vite)"]
    UI["Interface / Dashboard / MapWorld"]
    CS["useCentralStore (Zustand + persist)"]
    EC["DadosEconomyGlobalContext"]
    GC["GameContext (memoria)"]
    PC["PipelineContext (sem load)"]
    US["useUiStore (status/saveId/contemplation)"]
    Bridge["BackendSyncBridge + stateAdapter"]
  end

  subgraph Server["apps/api + @domo/game-engine"]
    API["Express /api/v1/*"]
    ENG["game-engine (BigInt cents + PRNG)"]
    DB["PostgreSQL (Prisma) / InMemory"]
  end

  UI --> CS
  UI --> EC
  UI --> GC
  UI --> PC
  UI --> US
  Bridge -->|"GET/POST"| API
  GC -->|"hidrata cache saveQuery"| Bridge
  Bridge -->|"applyAuthoritativeSaveToLegacyStores"| CS
  Bridge -->|"applyAuthoritativeSaveToLegacyStores"| EC
  API --> ENG
  API --> DB
```

---

## 4. Mapa de Estados e Fontes da Verdade

A tabela abaixo consolida a fonte autoritativa online, todas as cópias/espelhos no frontend, a persistência real e as divergências comprovadas (`ARC-01`..`ARC-04`, `EST-01`..`EST-09`, `CRT-13`, `CRT-14`).

| Domínio | Fonte Online (Autoritativa) | Fontes / Cópias no Frontend | Persistência Local (`localStorage`) | Divergências / Lacunas Comprovadas |
| --- | --- | --- | --- | --- |
| **Caixa / Saldo** | `GameSave.balanceCents` (`BigInt` centavos) | `DadosEconomyGlobalContext.economiaSetores.saldo` (float reais). `nextDay.jsx:287` tenta ler `useCentralStore.getState().saldo` (não existe). | `econoGame_economy` (debounce 300ms + `beforeunload` + `nextDay.jsx`) | `stateAdapter.ts:35` converte `BigInt → Number/100`. No offline, múltiplos updates assíncronos no mesmo dia; `Converter.jsx:48` soma `economiaSetores.saldo + patrimonio`. |
| **Patrimônio** | Calculado sob demanda no serializer (`calculateTotalPatrimonioCents` + `calculateSectorPatrimonioCents`) | 3 lugares em `DadosEconomyGlobalContext`: `patrimonio`, `patrimonioGlobal`, `[setor].economiaSetor.patrimonio`. | `econoGame_economy` | Offline recalculado em `TaxesYear.jsx:323-363` com `PRECO_FALLBACK` (`lojasP: 90k`, `M: 180k`, `G: 360k`) divergente de `EDIFICIOS_BASE_DINAMICOS` (`50k`, `100k`, `240k`). |
| **Dívidas / Bancos / Investimentos** | `BankContract`, `Loan`, `Investment` (PostgreSQL) | `DadosEconomyGlobalContext`: `idContrato`, `contratosBancos`, `activeLoans`, `availableLoans`, `activeInvestments`, `despesasEmprestimo`. | `econoGame_economy` | `stateAdapter.ts:638` força `periodosProcessados: 0` em todo `activeInvestments`; `monthlyRateBps` não é hidratado. Estilos visuais do cartão só existem no client (`prevContracts`). |
| **Estoque (`inventory`)** | `InventoryItem` (IDs canônicos) | `GameContext.stock` + `stockRef` (IDs legados via `catalogBridge.toLegacyProductId`). | **Nenhuma** (`usePersistencia.js` não salva `GameContext`) | **CRÍTICO (Offline):** reload da página **zera 100% do estoque**. |
| **Produção & Vendas** | `ProductionJob`, `SalesContract`, `SalesJob` | `GameContext`: `productionQueue`, `sellQueue`, `contratosEdificios`, `salesContracts` (sistema paralelo legado), `pendingSettlements`. | **Nenhuma** | **CRÍTICO (Offline):** reload zera filas e contratos. Online: `stateAdapter.ts:210` fixa `duracaoInicial: j.remainingDays` (progresso visual 0%). `salesContracts` nunca é hidratado. |
| **Propriedade / Edifícios** | `GameSave.baseTerrains/LojasP/M/G` + `OwnedBuilding` | **3 cópias paralelas:** `useCentralStore.edificiosBase`, `useCentralStore.edificiosFinais[setor].edificios[idx]` (161 itens por índice), `DadosEconomyGlobalContext.carteira.carteiraAtual[sectorIdx]` (ordem `[agri, tec, com, ind, imob, ene]`) + `centralEdificios` + `dadosEstáticos.js` (27.492 linhas). | `central-dados` + `econoGame_economy` | `stateAdapter.ts` só hidrata `quantidade` em `edificiosBase` (ignora `achievements`/`arrayFatu`/`preçoConstrução`); em `edificiosFinais` só `quantidade` e `licençaLiberado.liberado` (sem `powerUp`). `dadosEconomyGlobal.jsx:307-308` deleta `QuantidadeEdifíciosAtual`, mas `stateAdapter.ts:680` grava `quantidadeEdificiosAtual`. |
| **Capacidade / Armazenamento** | `calculateStorageSnapshot` em `save.storage` (milislots) | Recalculado em `GameContext.jsx:1132-1349` via `storageProfiles` hardcoded + `edificiosFinais`. | Derivado em memória | `save.storage` do backend é **ignorado** pela UI. `calcularStoragePorCadeia()` tem loop vazio (`GameContext.jsx:776-836`); `checkProductionOverflow()` retorna `[]` sempre. |
| **Licenças** | `OwnedLicense` (`unlockedLicenses: string[]`) | 3 estruturas em `useCentralStore`: `licençasStatus[setor][idx].status` (com índice duplicado em `comercio[3]`), `edificiosFinais[setor].edificios[idx].licençaLiberado.liberado`, `licençasGlobais[setor]` (`false`) + export `LICENCAS_DINAMICAS_GLOBAIS` (`comprado: true`). | `central-dados` | `stateAdapter.ts:483-508` **não hidrata `licençasGlobais`**. |
| **Setores / Economia Global** | `GameSave.globalEconomyState` + `SectorState` (6 setores) | Duplicado: `useCentralStore.economiaGlobal` vs `DadosEconomyGlobalContext.economiaSetores.economiaGlobal`; `useCentralStore.economiaSetores` (só `agricultura`) vs `DadosEconomyGlobalContext[setor].economiaSetor`. | `central-dados` + `econoGame_economy` | Offline: `EconomyGlobal.jsx:60,93` atualiza só `Context`, deixando `useCentralStore.economiaGlobal` travado em `"estável"` (lido por `PipelineContext.jsx:94`). `stateAdapter.ts:715-728` não hidrata `ArrayFatu`, `ArrayFatuHistory` nem `percImpostoAnualAtual`. |
| **Impostos / Despesas / Faturamento / Ledger** | `monthlyExpensesDueCents`, `monthlyExpensesPaid`, `annualTaxDueCents`, `annualTaxPaid`, `SectorState.monthlyRevenueCents/dailyRevenueHistoryCents`, `FinancialLedger` | Duplicado: `useCentralStore.imposto`, `despesas`, `valoresDespesas`, `faturamento`, `relatóriosFaturamento` **e** `DadosEconomyGlobalContext.imposto`, `valorImpostoAnual`, `despesasImpostoAnual`. | `central-dados` + `econoGame_economy` | `stateAdapter.ts:432-732` **não hidrata `faturamento.faturamentoMensal`**, `useCentralStore.imposto` nem `valoresDespesas`. `PayTexes.jsx:341,352` grava `faturamentoDiario` (sem acento) e `arrayImpostoDiário` (I maiúsculo). `FinancialLedger` não tem nenhum consumidor na UI. |
| **Contratos (Mercado / Vendas / Bancos)** | `MarketOrder`, `SalesContract`, `SalesJob`, `BankContract` | `GameContext` (`marketTransactions`, `contratosEdificios`, `salesContracts`, `sellQueue`) + `DadosEconomyGlobalContext` (`contratosBancos`). | Só `contratosBancos` persiste offline | Offline: ordens de mercado, contratos de venda e entregas somem no reload. |
| **Pipelines (Automação)** | **Inexistente no backend** | `PipelineContext.jsx`: `pipelines`, `logExecucao`. | `nextDay.jsx:108,297` grava em `econoGame_pipelines` (só offline) | `carregarPipelines` (`PipelineContext.jsx:478`) **nunca é chamado**. Pipelines somem em todo reload e não executam online. |
| **Seleção / Navegação / Modais** | Não pertence ao backend | `useCentralStore` (`setorAtivo`, `vision`, `edificioGerenciamento`, `abaSolicitada`, `abaGerenciamentoSolicitada`, `produtoSolicitado`, `filtroSetorMercado`, `abaMercado`, 14 `modal*`, `inicioGame`), `useUiStore` (`contemplationMode`, `backendStatus`, `activeSaveId`), `interface.jsx` (4 estados locais), `NewStage.jsx` (`modal` local). | `central-dados` persiste todos os `modal*` e `inicioGame` (`partialize` só remove funções) | Reload com modal aberto reabre o modal preso. `inicioGame.estadoModal` inicia `true` e `stateAdapter.ts` não o fecha ao carregar save existente. 11 modais locais não constam em `algumModalAberto()`. |
| **Eficiência / Power-Ups** | `calculateBuildingSynergyModifiers` (`buildings.ts:38-68`, runtime) | `useCentralStore.edificiosFinais[s].edificios[i].powerUp` + cálculo em `PayTexes.jsx:242-267`. | `central-dados` | Offline (`PayTexes.jsx:253`): acessa `ef[s]?.[idxRel]?.quantidade` sem `.edificios` → sempre `0`, anulando 100% dos power-ups pós-270. |
| **Dia / Tick / Game Over** | `GameSave.day`, `isBankrupt`, `stage2Converted` | `useCentralStore.dia`, `fimGame`, `DadosEconomyGlobalContext.fimGame`, `stage2Converted`. | `central-dados` + `econoGame_economy` | `fimGame` duplicado em 2 stores (`notificação.jsx:121`). Nome da empresa duplicado em `nomeEmpresa` (nunca atualizado) vs `inicioGame.nomeEmpresa` (sobrescrito por `"Nova Empresa"` no online). |

---

## 5. Auditoria do Hub 3D (Interface 1)

### 5.1 Estrutura e conexões (`MapWorld.jsx`, `ContemplationHud.tsx`, `SaleFloatLayer.tsx`)
- **Montagem:** `interface.jsx:34,132-134` carrega `MapWorld.jsx` via `React.lazy` em `position: fixed; inset: 0; z-base`. Responde a `useUiStore.contemplationMode` (`MapWorld.jsx:1960-1970`: `top: 0` vs `64px`).
- **Modo contemplação (`C` / `Esc` / botão "Mapa"):** `interface.jsx:55-106,246-268` oculta Top Bar, sidebars e Dashboard via CSS (salvando estado em `panelsBeforeContemplationRef`) e exibe `ContemplationHud.tsx` (`fixed top-4 left-4 z-topbar`), que lê Saldo (`DadosEconomyGlobalContext`), Dia/despesas (`useCentralStore`), Próximo evento (`selectNextScheduledEvent`: `eventoAtual`, `activeLoans`, `marketTransactions`) e emite `day:request-advance` via `visualEffectsBus` (ouvido por `nextDay.jsx:348-353`).
- **Grid e entidades 3D:** raio `9` (**271 hexágonos axiais**, `HEX_SIZE = 0.6`).
  - **Sede** (`TileSede`, fixa em `0,0`, não movível): modelo via `resolverModeloSede(porte)` (`Buildingmodels.jsx:2511-2552`). *Lacuna:* `MODELOS_SEDE` não tem a chave `"Empreendimento Individual"`, caindo no fallback `'Micro Empresa'` (`HUB-06`).
  - **Mercado Global** (`HexTileMercado`, inicia `'1,-1'`, modelo `_overrideModeloId={18}`, movível).
  - **Ecossistema** (`HexTileEcossistema`, inicia `'-1,0'`, modelo `_overrideModeloId={463}`, movível).
  - **Edifícios ativos (`MapWorld.jsx:1546-1572`):** **apenas `edificiosFinais` com `quantidade > 0`**. Cada tipo ocupa 1 tile (com badge `×N`), ou **7 tiles** (1 central + 6 satélites não clicáveis em `HexTileClusterSatelite`) quando `MODELOS[modeloId].tamanho === 7` (12 modelos). **Imóveis base (`terrenos`, `lojasP/M/G`) não aparecem no mapa 3D.**
- **Loader 3D (`Buildingmodel.jsx`):** verifica existência com `fetch(path, { method: 'HEAD' })` + cache `glbCache`, carrega via `useGLTF`, suporta `dimmed` e fallback para cubo + cone.
- **Câmera:** `OrbitControls` (`minDistance=5`, `maxDistance=50`, `polarAngle` `π/6..π/2.1`, damping `0.07`) + `CameraRig` (`[18,18,18]` ↔ `[13.5,11.5,13.5]` em contemplação; instantâneo com `prefersReducedMotion`).
- **Frameloop:** `"always"` quando `moveMode || expandindo || hasContinuousEffects`, senão `"demand"` com `AnimationDemandController`.

### 5.2 Matriz de interatividade do Hub 3D
| Entidade | Clique simples | Duplo clique | Painel flutuante (`bottom: 110`) | Ações |
| --- | --- | --- | --- | --- |
| `TileSede` (`0,0`) | Seleciona (bloqueado em `moveMode`) | `abrirCarteira()` | `SedeInfoPanel` (1459-1501) | Abrir Carteira (`setAbaSolicitada("carteira")`), Fechar |
| `HexTileMercado` | Seleciona / bloqueia destino | `abrirMercadoGlobal()` | `MercadoInfoPanel` (1349-1399) | Abrir (`setAbaSolicitada("mercado")`), Mover, Fechar |
| `HexTileEcossistema` | Seleciona / bloqueia destino | `abrirEcossistema()` | `EcossistemaInfoPanel` (1404-1454) | Abrir (`setAbaSolicitada("ecossistema")`), Mover, Fechar |
| `HexTile` (`building`) | Alterna `selectedKey` | `abrirGerenciamento(building)` | `InfoPanel` (1277-1344) | Gerenciar (só `PRODUCTIONS_SET` ou `SELL_FINAL_SET`), Mover (valida 6 vizinhos em clusters), Fechar |
| `HexTile` vazio | Nada fora de `moveMode`; move entidade em `moveMode` | — | `MoveBanner` (1255-1272) | Cancelar movimento |
| `HexTileClusterSatelite` | **Não clicável** | — | — | — |

### 5.3 Efeitos espaciais e problemas identificados
- **Arcos de cadeia (`ProductionPulseLayer`, 1050-1124):** `computeActiveSupplyLinks` (`spatialChainFeedback.ts:215-279`) renderiza curvas Bézier + `InstancedMesh` de até 64 esferas (respeita `prefersReducedMotion`). Steps com `buildingName: "Mercado Global"` não geram arcos porque o Mercado não está em `edificiosAtivos` (`HUB-06`).
- **Alerta de falta de insumo morto (`HUB-01`):** `computeStarvedBuildings` (`spatialChainFeedback.ts:304-319`) lê `formula.inputs` (plural), mas `productionFormulasConfig.jsx` define `input` (singular). `starvedMap` é sempre `Map(0)`.
- **Deep-link invisível (`HUB-02` / `DEP-01`):** clicar em Abrir/Gerenciar no 3D seta `visionAtual`/`abaSolicitada`/`edificioGerenciamento`, mas não abre `dashboardAberto` nem sai de `contemplationMode`.
- **Sem persistência de layout (`HUB-03`):** `posicoes`, `mercadoKey` e `ecossistemaKey` vivem só em `useState` local (`MapWorld.jsx:1597-1600`).
- **Performance WebGL (`HUB-04`):** 271 tiles individuais sem `InstancedMesh`, ~810 callbacks `useFrame` em modo `always`, e anéis de hover/seleção duplicados em `y=0.21`.
- **Shaders/ciclo morto (`HUB-05`):** `setDayProgress` nunca é chamado; `WorldBackground` (788-850) usa nomes de uniforms inexistentes no `fragmentShader` e sobrepõe `AtmosphereDome`; `BaseRing` fica sempre com opacidade `0`.
- **HUD e contagem (`HUB-06`):** `TagsToggle` em `left: 65%`, `MapStats` atrás da sidebar direita quando aberta; `ocupados = Object.keys(posicoes).length + 3` ignora os 6 satélites de clusters; mapa sem imóveis base nos dias 1–269.
- **Bus de efeitos (`HUB-07`):** em `visualEffectsBus.ts`, apenas `"sale:credited"` (consumido por `SaleFloatLayer.tsx`) e `"day:request-advance"` são usados; `"building:spawned"` e `"day:turned"` não têm emissores nem assinantes.
- **Top Bar (`ARC-06`):** 4 instâncias duplicadas de `<Tooltip id="saldo-tip" />` (`Informations.jsx:55`, `day.jsx:33`, `nextDay.jsx:383`, `RaffledBuildings.jsx:936`); `Informations.jsx:51` passa `saldo.toFixed(2)` (string) para `formatarNumero`; `InfoPage` oculto até `dia >= 270`; Fullscreen flutuante fora do flex em `App.jsx:79-88`; `BackendSyncBridge.handleNewSave` (L109-113) não limpa `localStorage`.

---

## 6. Auditoria de Compra de Edifícios (Interface 2)

### 6.1 Imóveis Base (`apps/web/src/components/buy.jsx`, `statistic.jsx`)
- **Exibição:** sidebar esquerda fixa (`interface.jsx:274-302`). Dia `<= 269`: 4 `CardImovelPre270` expandidos. Dia `> 269`: `<SidebarCards />` (se `setorAtivo === "carteira"`), `<SideInformations />` (se `mercado`/`estoque`/`gerenciamento`/`ecossistema`), ou 4 `CardImovelCompacto` + `<LoanCarousel />`.
- **Regras:** `terrenos` (`R$ 40.000`, 0 terrenos), `lojasP` (`R$ 50.000`, 1 terreno), `lojasM` (`R$ 100.000`, 2 terrenos), `lojasG` (`R$ 240.000`, 3 terrenos).
- **Online vs Offline:** Online chama `POST /api/v1/saves/:saveId/base-buildings/buy` (`buildings.ts:70-107`, autoritativo, não altera patrimônio conforme ADR-002). Offline muta `edificiosBase` e `saldo` localmente.
- **Bugs (`BLD-02`, `CRT-12`):** hotkeys `q/w/e/r` com `enableOnTags: ["INPUT","TEXTAREA","SELECT"]` (`buy.jsx:489-496`); pós-269, `Terreno` exibe preço unitário enquanto P/M/G exibem `preco * quantidade`; preços lidos da constante inicial `EDIFICIOS_BASE_DINAMICOS` (L29-32); `statistic.jsx:14-15` multiplica `terrenos.preçoConstrução * 2` no cálculo de ROI.

### 6.2 Edifícios Setoriais (`Dashboard.jsx:1203-1276`, `cardsModal.jsx`)
- **Pré-requisitos validados:** (1) licença do edifício liberada, (2) 4 limites de porte (`maxPerBuildingType`, `maxSectors`, `maxDistinctBuildingTypes`, `maxTotalBuildings`), (3) saldo, (4) imóveis base consumidos, (5) `construçõesNecessárias` (posse, não consumidas), (6) `recursoDeConstrução` (consumidos em `-1`/un), (7) **sanção de monopólio somente visual** (`cardsModal.jsx:958-977`, inexistente no `game-engine`).
- **Online vs Offline (`BLD-01`):**
  - Online: `POST /api/v1/saves/:saveId/buildings/buy` (`buildings.ts:211-277`) é autoritativo e desconta `constructionResourceBuildingIds` **antes** de checar os 4 limites de porte.
  - Offline: `cardsModal.jsx:631` passa a string literal `'edificiosFinais'` para `verificarLimites`, burlando `maxPerBuildingType`; linha 695 faz append duplicado em `novaCarteira`; linha 699 soma patrimônio sem abater recursos consumidos.
  - `podeComprar` (UI, L557-586) roda `verificarLimites` **antes** de abater recursos consumidos, podendo bloquear visualmente compra válida no backend.

### 6.3 Licenças Setoriais, Globais e Empresariais
- **Licenças Setoriais (`licenseModal.jsx`, `BLD-05`):** online chama `POST /api/v1/saves/:saveId/licenses/buy` (`buildings.ts:109-130`). Dois bugs: (1) `cardsModal.jsx:917` envia `scrollToIndex`, mas nenhum item possui `id="licenca-item-${idx}"` (`Dashboard.jsx:805`); (2) `licenseModal.jsx:144-147` lê `EDIFICIOS_BASE_ESTATICOS.*.preçoConstrução`, que não existe (`dadosEstáticos.js:2-7`), zerando `tPC/pPC/mPC/gPC` em `PainelCusto`.
- **Licença Global de Setor (`Dashboard.jsx:642,811-841,1278-1301`):** desativada (`const licençaComprada = true;`), código morto e sem backend. `LICENCAS_ESTATICAS_GLOBAIS[ativo].valor` (L632) avalia `undefined` (o campo é `.licençaGlobal.valor`).
- **`LicenseNec.jsx` (`BLD-05`, `DEP-08`):** branch inalcançável (`visibleId === "licenca"` nunca é setado em `cardsModal.jsx`); causaria `TypeError` porque `licenseNec.jsx:39` atribui o objeto inteiro do store a `setorAtivo`.
- **Licenças Empresariais / Porte (`BusinessLicence.jsx`, `BLD-06`):** online chama `POST /api/v1/saves/:saveId/company-tier/upgrade` (evolução sequencial, 10 tiers). Problemas: (1) `SLOT_BONUS` em `BusinessLicence.jsx:139` promete `+1 slot` nos índices `2` e `4`, enquanto `SidebarCards.jsx:229-232` libera nos índices `3` e `6`; (2) 3 modais duplicados (`licenseButton.jsx:28`, `Dashboard.jsx:789`, `SidebarFinancas.jsx:507`, só o primeiro com `createPortal`) + 4º branch morto (`Dashboard.jsx:1363`, sem prop `index`); (3) `textoLiberacao` em `dadosEconomyGlobal.jsx:42,102,114,126,138` contradiz os próprios campos numéricos.

### 6.4 Venda (`SellModal.jsx`, `Offers.jsx`/`ListCards.jsx`/`cards.jsx`) e Sorteios (`RaffledBuildings.jsx`, `Sorteio.jsx`)
- **Venda de Edifícios Setoriais (`SellModal.jsx`, `BLD-03`):** liquidez por ciclo (`50%/60%/70%/75%/80%`). Online chama `POST /api/v1/saves/:saveId/buildings/sell`, porém o **preview local** (L53-67) omite `recursoDeConstrução` e inclui terrenos embutidos em lojas P/M/G, divergindo de `calculateBuildingUnitPatrimonioCents` (`buildings.ts:282-306`). Som de pagamento toca 2× (L312 + L111). Offline não atualiza `patrimonio` nem `centralEdificios`.
- **Ofertas de Imóveis Base (`Offers.jsx` → `ListCards.jsx` → `cards.jsx`, `BLD-04`, `EST-08`):** **100% quebradas e sem backend**. `Offers.jsx:39-40` lê a constante inicial `EDIFICIOS_BASE_DINAMICOS` (`quantidade: 0`), gerando sempre 16 ofertas zeradas. `cards.jsx:38-41` grava na raiz do store em vez de `edificiosBase`.
- **Campanhas (`RaffledBuildings.jsx`, `BLD-07`):** abre no dia `400` (contraindicado por `ModalInfo.jsx:328`, que diz dia 270). `verificarConclusao()` (L854-856) lê `EDIFICIOS_FINAIS_DINAMICOS_INICIAL` (`quantidade: 0`), tornando a vitória impossível; `campanhaSelecionada` é `useState` local (perde no reload); `getRandomItems(Campanhas, 3)` é chamado dentro do render JSX (L972); nomes com typos geram `null` silencioso; sem backend.
- **Eventos aleatórios (`Sorteio.jsx` + `Events.jsx`, `EST-07`, `BLD-07`):** desativados quando backend online (`if (!isOfflineMode) return;`). No offline, `Sorteio.jsx:191` lê propriedade inexistente em `EDIFICIOS_BASE_ESTATICOS` (`novoValor = 0`), grava lixo na raiz do store (`atualizarDados(lojaChave, ...)` em L316) e compara array `departmentEventsFinal === "custos de construção"` (sempre `false`).

---

## 7. Auditoria das Cadeias Produtivas (Interface 3)

### 7.1 Arquitetura do fluxo produtivo e gerenciamento

```mermaid
flowchart LR
  subgraph UI3["Interface 3 (Dashboard)"]
    CP["CadeiaProdutiva (React Flow)"]
    GH["GerenciamentoHub"]
    HM["HubManagement -> ProductionCard"]
    HS["HubSell -> SellCard"]
    SI["SideInformations (sidebar esq)"]
  end

  subgraph State3["Estado / Execucao"]
    PC["PipelineContext + pipelineExecutor"]
    GC["GameContext (memoria)"]
    API3["POST /production/start & /sales/*"]
  end

  CP --> PC
  GH --> HM
  GH --> HS
  HM -->|"online"| API3
  HM -->|"offline"| GC
  HS -->|"online"| API3
  HS -->|"offline"| GC
  PC -->|"somente offline"| GC
  GC --> SI
```

### 7.2 Cadeias Produtivas (`CadeiaProdutiva.jsx`, `PipelineContext.jsx`, `pipelineExecutor.js`)
- **Wizard em 5 etapas:** `lista` → `objetivo` → `configurar` → `editor` (React Flow) → `revisao`. Tipos de nó: `producao`, `venda`, `mercado_compra`, `mercado_venda`.
- **Execução desconectada do backend (`PRD-01`):** `executarPipelinesHoje()` só roda no ramo offline (`nextDay.jsx:273`). Quando online, `nextDay.jsx:175-215` chama `POST /advance-day` e retorna; `packages/game-engine` e `apps/api` não possuem módulo, schema ou tabela de pipelines.
- **Persistência quebrada (`PRD-02`):** `nextDay.jsx:108,297` grava em `localStorage["econoGame_pipelines"]`, mas `carregarPipelines` (`PipelineContext.jsx:478`) **nunca é chamado** em nenhum arquivo — todas as cadeias somem no reload.
- **Arestas React Flow são decorativas (`PRD-03`):** `executarPipeline` (`pipelineExecutor.js:614-670`) percorre `pipeline.steps` por índice de array e **ignora `pipeline.edges`**. As arestas só afetam o visual do canvas e os arcos 3D em `MapWorld.jsx:1926`.
- **Bugs de lógica e UI (`PRD-04`..`PRD-06`):**
  - `EtapaArbitragem` (`CadeiaProdutiva.jsx:2088,2092`) chama `getEdsTipo(dados, "producao")` com 2 args em vez de 3 (`EDIFICIOS_FINAIS_ESTATICOS, dados, "producao"`) → sempre `[]` (`PRD-04`).
  - `calcularCustoStorageCadeia` / `calcularStorageAgregadoCadeias` (`CadeiaProdutiva.jsx:332,626,2738-2743`) passam `edificiosFinais` (sem `.nome`) ou `EDIFICIOS_FINAIS_ESTATICOS` (sem `.quantidade`) para `calcularStorageGlobal`, retornando `{}` e gerando falsos gargalos (`PRD-05`).
  - `pipelineExecutor.js` (`PRD-06`): hardcoda `nivelEdificio = 1`, ignora `maxJobsSimultaneos` (`if (jobsAtivos > 0) return`), ignora `capTotal`, checa `formula.input[aus.pid]` em vez de `output`, ignora `prioridadeInsumo` em vendas, aplica multiplicadores de edifício (`0.4..1.25`) em vez de preço de mercado (`0.8..1.2`), `aplicarAcoes` omite `startSale` das deps (`PipelineContext.jsx:376`), e `CadeiaProdutiva.jsx:2927-2944` tem botão vermelho de remover pipeline vazio (sem texto/ícone).

### 7.3 Hub de Produção, Vendas, Contratos e Armazenamento
- **Produção (`HubManagement`, `ManagerPanelInterface`, `ProductionCard`, `PRD-07`, `PRD-08`):**
  - Online delega a `POST /saves/:saveId/production/start` (`production.ts:37-69`: valida `maxAcoesSimultaneasPorNivel[level]` por edifício e `capacityPerBuilding * ownedQty`).
  - Offline (`GameContext.jsx:1599-1609`) não valida `maxAcoesSimultaneas` (só a UI barra em `ProductionCard.jsx:64`).
  - `HubManagement.jsx:151` e `HubSell.jsx:137` passam `isProducing={false}` e `isSelling={false}` hardcoded (`PRD-07`).
- **Vendas e Contratos (`HubSell`, `ManagerSellPanel`, `SellCard`, `PRD-09`):**
  - Online: `POST /sales/contracts/generate` (preço dinâmico global × setor) e `POST /sales/contracts/:contractId/accept` (valida slots, deduz estoque, remove contrato, liquida em `processSalesTick`).
  - Offline: `getOuGerarContratos(edificioConfig, dia)` em `ManagerSellPanel.jsx:76` e `CadeiaProdutiva.jsx:1194` omite `buildingCount`/`level` e executa `setContratosEdificios` durante o render (`useMemo`). `salesContractsConfig.jsx:128` usa `precoBase` fixo. `SellCard.jsx:85-86` não remove o contrato da lista (permite re-assinatura saindo e voltando).
  - `iniciarVendaComercial` (`GameContext.jsx:1574-1596`, usada por pipelines) não valida estoque.
- **Armazenamento, overflow e bônus (`PRD-10`..`PRD-12`):**
  - **Não existe "bônus de pipeline"** — sinergias reais vêm apenas de `RecebeMelhoraEficiencia`/`ForneceMelhoraEficiencia` + `powerUp` (Nv1/2/3).
  - **Overflow:** backend (`production.ts:120-140`) aplica `getMaxAddableQuantity` e emite `events.productionOverflows` (ignorado pela UI). Offline: `checkProductionOverflow()` é stub vazio (`return []`).
  - **Manutenção de armazéns:** `calculateWarehouseMaintenanceCents` (`storage.ts:200-226`) e `calcularManutencaoArmazem` (`GameContext.jsx:654-666`) **nunca debitam o saldo** no tick — servem só como estimativa visual na calculadora da cadeia.
  - **Progresso visual (`PRD-12`):** `ProductionJobState` e `SalesJobState` não guardam `initialDurationDays`; `stateAdapter.ts:210` seta `duracaoInicial: j.remainingDays` (barra sempre em `0%`).
  - **Órfãos (`PRD-11`):** `StorageInterface.jsx`, `ProductionQueuePanel.jsx`, `ProductionQueueCard.jsx`, `SalesQueuePanel.jsx` e `SalesQueueCard.jsx` são importados em `Dashboard.jsx` sem renderização em runtime.
  - **Alerta stale (`SideInformations.jsx:535`):** `useMemo(() => getStockPredictionReport(), [stock])` omite `productionQueue`.

---

## 8. Auditoria da Carteira (Interface 4)

### 8.1 Carteira (`Dashboard.jsx:1020-1201`) e Card de Ativo (`cardLocalization.jsx`)
- **Funcionalidades ativas:** exibe porte empresarial, patrimônio total, botão Abrir Bancos (`setVision("bank")`), 4 métricas de limites, ordenação (`setor`, `roi_desc`, `roi_asc`, `categoria`, `nome`), filtro por setor, grid de `<CardLocalization />` com badge de ROI, `SellModal` e barra de capacidade (`>= 80%` mostra "Evoluir empresa →").
- **`calcROI` quebrado com 4 bugs (`CRT-01`, `Dashboard.jsx:650-710`):** (1) indexa mapa econômico com o objeto inteiro `economiaSetores` (`fatorEconomico = 1` sempre); (2) lê `edificiosFinais[s]?.[idx]?.quantidade` sem `.edificios` (zera power-ups); (3) usa `EDIFICIOS_BASE_ESTATICOS.*.quantidadeNecTerreno` em vez de `ed.lojasNecessarias.*`; (4) omite `edificiosFinais` nas deps do `useCallback`.
- **`totaisFinanceiros` e `snapshotDados` zerados (`CRT-02`, `Dashboard.jsx:314-330,737-753`):** ambos omitem `.edificios` em `edificiosFinais[s]?.[idx]?.quantidade`. O strip financeiro mensal em `Dashboard.jsx:1078-1092` está comentado.
- **`cardLocalization.jsx` (`CRT-03`):** linha 209 lê `EDIFICIOS_FINAIS_ESTATICOS?.recursoDeConstrução` (em vez de `edificioEstatico?.recursoDeConstrução`, zerando `custoRecursos` e inflando rentabilidade); `useEffect` de `ForneceMelhoraEficiencia` referencia `edificiosFinais` antes da declaração e usa constante estática nas deps; Modal Power-Ups (L519) lê `EDIFICIOS_FINAIS_DINAMICOS_INICIAL` (`quantidade: 0`).

### 8.2 Sidebars Financeiras, Bancos, Empréstimos, Investimentos e Impostos
- **`SidebarFinancas.jsx` (`CRT-14`):** `SecaoEconomia` (`dia >= 270`), `SecaoFinancas` (`dia > 270` p/ imposto anual), `SecaoArmazenamento` (top 7 categorias), `SecaoEvento`, `AlertaExpansao` (faltam `<= 2` edifícios). **Bug online:** lê `useCentralStore(s => s.faturamento)?.faturamentoMensal`, que **não é hidratado** por `stateAdapter.ts:432-732` → Faturamento tende a `R$ 0` enquanto Despesas vem hidratado (`Lucro líquido` falsamente negativo).
- **`ledger` ausente na UI (`CRT-13`):** `packages/game-engine` registra cada entrada e saída em `state.ledger` com precisão de centavos, mas nenhum componente do frontend lê ou exibe o extrato.
- **`SidebarCards.jsx` e `LoanCarousel.jsx`:** 1 slot inicial; libera slot 2 em `porteEmpresa[3]` (`Companhia Local`) e slot 3 em `porteEmpresa[6]` (`Corporação Multissetorial`). `LoanCarousel` está montado em `buy.jsx:576` **e** em `SidebarCards.jsx:381`.
- **Comparativo Bancário / Econômico — Frontend vs Backend:**

| Regra | Frontend (Offline / UI) | Backend (`packages/game-engine`) | Status |
| --- | --- | --- | --- |
| Limite de crédito (ADR-002) | `bankingRules.js:5-31`: `0.1x` / `0.2x` / `0.3x` × `patrimonio`, revisão 120d | `banking.ts:18-57,145-177`: `1000/2000/3000` bps em `BigInt` cents, revisão 120d | Alinhado (`CRT-07`) |
| Juros de empréstimo | `BankInterface.jsx:563-579`: base `2%/3%/4%` × `{3,6,12}` em float | `banking.ts:24-35,182-210`: mesmas taxas em `BigInt` cents, parcela `ceil` | Alinhado em taxas (`CRT-07`) |
| Parcela / Quitação antecipada | `BankInterface.jsx:521-561,649-676`: não valida saldo em `handlePayEarly` e não desbloqueia `despesasEmprestimo` (soft-lock offline!) | `banking.ts:267-355`: valida saldo, vencimento e restaura limite | Divergente (`CRT-05`) |
| Investimentos Pós / Pré | `BankInterface.jsx:692-743,808-875`: aporte mantém `diaInicio` (juros retroativos grátis!); resgate usa taxa do contrato atual; usa `window.prompt` (L841) | `banking.ts:357-484`: nova tranche com `startDay`; taxa fixa por tranche | Divergente (`CRT-06`) |
| Encerrar contrato bancário | `BankInterface.jsx:305`: não checa investimentos ativos | `banking.ts:119-133`: exige sem empréstimos E sem investimentos | Divergente (`CRT-06`) |
| Cartão de Crédito / Cashback | `BankInterface.jsx:209-217,891-899,2369-2582`: **100% mockado** (`limit: 50000`, `available: 12350`, `used: 17050`, `accumulated: 1234.89`), botão "Resgatar Cashback" sem `onClick` | **Inexistente** | Mock vivo (`CRT-04`) |
| Sinergias Power-Up (`PayTexes`) | `PayTexes.jsx:253`: `ef[s]?.[idxRel]?.quantidade` (sem `.edificios` → sempre `0`) | `buildings.ts:38-68`, `taxes.ts:103-124`: aplica com teto 95% | Divergente (`CRT-08`) |
| Bloqueio de Imposto Anual | `nextDay.jsx:226-246`: nunca checa `impostoAnualPago` (pode pular o dia 360) | `advanceDay.ts:75-81`: bloqueia com `UNPAID_ANNUAL_TAX` | Divergente (`CRT-09`) |
| Normalização de economia | `TablePrice.jsx:561`: omite `"recessao"` sem acento | `economy.ts:33-54`: normalização NFD | Divergente (`CRT-10`) |

- **Triplicação de config bancária:** o objeto `config` (taxas/investimentos/cashback) está copiado em `BankModel.jsx:160-200`, `ModalBank.jsx:63-103` e `BankInterface.jsx:175-207`.
- **Órfãos da Interface 4 (`CRT-11`):** `PatrimonioInterface.jsx` (exige `vision === "financas"`, nunca setado), `CarteiraLocalizador.jsx` e `Office.jsx` (importados em `Dashboard.jsx`, nunca renderizados).

---

## 9. Auditoria do Mercado Global (Interface 5)

### 9.1 Arquitetura e abas (`apps/web/src/components/MercadoGlobal/`)
Montado em `Dashboard.jsx:1008-1012` quando `ativo === "mercado"` (sidebar visível `dia >= 270`). `MercadoGlobal.jsx:25` mantém 3 abas em `useState('explorar')`:
1. **`explorar` ("Explorar Oportunidades"):** `<OportunidadesPanel />` + `<SimuladorRentabilidade />`.
2. **`negociar` ("Negociar"):** `<ListaNegociacao />` (busca, filtro por setor, ordenação, toggles "Com estoque" e "Meus edifícios") + `<TradeModal />`.
3. **`analise` ("Análise do Estoque"):** `<AnaliseEstoque />` (valor total a preço de mercado + cards por `categoriaFisica`).

### 9.2 Regras confirmadas e problemas encontrados
- **Liquidação D+10 confirmada (`MKT-01`, `FATO`):** tanto online (`market.ts:35-156`, `POST /api/v1/saves/:saveId/market/orders`) quanto offline (`GameContext.jsx:1177-1209,1363-1430`) debitam saldo imediatamente na compra (entregando estoque no 10º tick) e deduzem estoque imediatamente na venda (creditando saldo no 10º tick), reservando slots em trânsito na validação de compra.
- **Preços determinísticos (sem oferta/demanda dinâmica) e endpoint ocioso (`MKT-02`):** não existe livro de ofertas, oferta/demanda dinâmica ou histórico de preço. O preço é `base × multGlobal × multSetor` (`0.8 / 0.9 / 1.0 / 1.1 / 1.2`). `useMarketPricesQuery` (`useGameApi.ts:90`) nunca é chamado na UI — `MercadoGlobal.jsx:40-46` calcula tudo via `TablePrice.jsx` (`Math.round`), podendo divergir em centavos do `multiplyBps` do backend.
- **Sinais da store desconectados (`MKT-03`):** `produtoSolicitado` é lido/limpo em `MercadoGlobal.jsx:31-37`, mas tem **0 emissores** no repositório. `filtroSetorMercado` e `abaMercado` têm **0 leitores e 0 emissores**.
- **Ordem invertida de `industria`/`comercio` (`MKT-04`):** `economyHelpers.js:7` define `industria` no índice 2 e `comercio` no 3, mas `dadosEconomyGlobal.jsx:8` e `stateAdapter.ts:17-24` usam `comercio` no 2 e `industria` no 3 — quebra o fallback `carteiraAtual`.
- **`OportunidadesPanel` (`MKT-05`):** usa consumidores/vendedores do catálogo estático (não dos edifícios do jogador) e ignora `slotsEmTransito`. Estado vazio cita "com os filtros atuais", mas o painel não possui filtros.
- **`SimuladorRentabilidade` (`MKT-06`):** trunca preços `< R$ 500` como `0K` (L149); renderiza literal `0` no JSX quando `stock[produto.id] === 0` (L184); ignora `slotsEmTransito`; `compararComprarVsProduzir` ignora posse do edifício e impostos; sem botão CTA para abrir `TradeModal`.
- **Divergência de capacidade variável (`MKT-07`):** `GameContext.getCategoryStorageUI` soma todos os armazéns variáveis do império (mesmo os que não aceitam a categoria); `getAvailableCapacity` sofre double-counting entre categorias compartilhadas. O backend (`storage.ts:43-80`) resolve corretamente.
- **Ordens D+10 ausentes na própria tela + truncamento (`MKT-08`):** `marketTransactions` só aparece em `SideInformations.jsx:111-160` e `ContemplationHud.tsx`. `AnaliseEstoque.jsx:78` faz `.slice(0, 5)` sem ordenação nem indicador `"+N itens"`.
- **Pipelines offline no mercado (`MKT-09`):** mutam saldo/estoque/ordens localmente usando `marketPrices` base (sem multiplicador econômico) e não chamam a API.
- **Chaves órfãs em `TablePrice.jsx`:** 240 produtos em `productsCatalog` possuem preço, mais 8 chaves extras órfãs em `marketPrices` (`óleoAntimicrobiano`, `neodímio`, `energiaComum`, `energiaLimpa`, `energiaNuclear`, `sacaIndustrial`, `conjuntoRotação`, `Reciclagem`).

---

## 10. Diagnóstico do Assistente de IA (Interface 6)

### 10.1 Verificação de IA/LLM real (`AIA-01`)
**FATO:** não existe **nenhuma** integração com modelos de IA, LLM ou APIs externas (OpenAI, Gemini, Anthropic, Ollama etc.) em nenhum arquivo ou `package.json` do repositório. O único `fetch(` fora de `gameApi.ts` está em `Buildingmodel.jsx:18` (`HEAD` para `.glb`). O arquivo `apps/web/src/components/AssinstentIA.jsx` (note a grafia) é **100% heurístico, síncrono e local**, não consome `useGame()` (ignora `stock`, `productionQueue`, `sellQueue`, `marketTransactions`) e não possui **nenhum botão de ação ou deep-link** para outras telas.

### 10.2 Bug de montagem na aba `grafico` (`AIA-02`, `Dashboard.jsx:978-1000`)
- A sidebar de navegação aparece em `dia >= 270` (`Dashboard.jsx:919`).
- Na aba `grafico`, `Dashboard.jsx:978` renderiza o Chart.js de imóveis base quando `dia <= 270`, e `Dashboard.jsx:996` renderiza `<AssistenteIA />` **sem guarda `dia > 270`**. Exatamente no **dia 270**, ambos `w-full h-full` renderizam empilhados no mesmo container `flex-col overflow-hidden`.
- Além disso, `chartRefSetores` (`Dashboard.jsx:433,530-619`) e `graficoView` (L277) são código morto (nenhum `<canvas ref={chartRefSetores}>` existe no JSX).

### 10.3 Inventário completo de diagnósticos, métricas e confiabilidade (`AssinstentIA.jsx`)

| Visão | Métrica / Diagnóstico | Linhas | Origem dos dados | Fórmula / Lógica exata | Confiabilidade aparente |
| --- | --- | --- | --- | --- | --- |
| **Header** | Economia global | 866-868, 920-923 | `economiaSetores.economiaGlobal` | Leitura direta (`getEconomyMult` falha p/ `"declinio"` sem acento) | Real (bug de acento) |
| **Header** | Badge `Saúde` | 891 | `analise.gargalos` | `gargalos.length` (`sangramento` + `sem_producao`) | Heurística simplificada |
| **Header** | Badge `Gargalos` | 892 | `gargalos` + `fluxosProdutos` | `gargalos.length + count('sangramento')` | **Bugado (`AIA-06`): dupla contagem** |
| **Header** | Badge `Econômico` | 893 | `analise.margem` | `margem < 0 ? 1 : 0` | **Bugado (`AIA-03`): herda `calcFin`** |
| **Header** | Badge `Estoque` | 894 | `analise.pressaoEstoque` | `count(status === 'critico')` | **Bugado (`AIA-05`): erro dimensional** |
| **Header** | Badge `Eficiência` | 895 | `analise.edificiosAtivos` | `count(eficiencia < 50)` | Distorcida (insumos → 0%) |
| **Header** | Badge `Oportunidades` | 896 | `analise.cadeias` | `count(!c.completo)` | Heurística parcial |
| **1. Saúde** | Score de Saúde (0–100) | 394-405 | `gargalos`, `fluxosProdutos`, `margem` | `100 - min(gargalos*8,30) - min(sang*5,25) - (margem<0?25:margem<10?12:0)` | **Bugado (`AIA-06` + `AIA-03`)** |
| **1. Saúde** | Lucro líquido/mês e Margem | 125-138, 281-284 | `EDIFICIOS_FINAIS_ESTATICOS.*.finanças` | `fat = faturamentoUnitário * gM * sM * qtd` (**sem `×30`**); `impFixo = impostoFixo` (**sem `×qtd`**); `lucro = fat - impFixo - impFatu` | **Bugado crítico (`AIA-03`)** |
| **1. Saúde** | Cards Gargalos / Cadeias / Edif. ativos | 229-241, 286-287 | `edificiosAtivos`, `gargalos`, `cadeias` | Conta **tipos** com `qtd > 0`, não unidades | Parcial / heurístico |
| **1. Saúde** | Status dos Fluxos (5 contadores) | 174-192, 407-411 | `FORMULAS_EDIFICIOS`, `SALES_EDIFICIOS` | `prod = Σ(out/dur*qtd)`; `venda = Σ(qtdVenda * 1.5)`; ignora consumo industrial, estoque e filas | **Distorcida (`AIA-04`)** |
| **1. Saúde** | Atividade por Setor | 413-425 | `EDIFICIOS_FINAIS_ESTATICOS` | `Σ(faturamentoUnitário * qtd)` (**sem `×30` e sem economia**) | Inconsistente com `analise.fat` |
| **1. Saúde** | Insights Automáticos | 427-431 | `gargalos`, `margem`, `fat` | 4 `if`s com strings estáticas (`emoji: ''`) | Contaminada por `margem` |
| **2. Gargalos** | KPIs + Cadeias Incompletas + Sangramentos + Sem Venda | 295-334, 485-554 | `fluxosProdutos`, `cadeias` | BFS estático em edifícios ativos (`nos >= 2`); `cobertura = prod/venda` (`1.5` fixo) | Heurística / falsos positivos em insumos |
| **3. Econômico** | Resultado Mensal / Por Setor / Top 20 Ranking | 562-621 | `analise` (`calcFin`) | Agrupa e ordena `lucro` com acordeão de impostos | **Bugado crítico (`AIA-03`)** |
| **4. Estoque** | KPIs de Pressão + Cards por Categoria Física | 163-167, 263-279, 638-675 | `storageProfiles`, `prodMap`, `fluxosProdutos` | Marca todos os `storageProfiles` como "armazém externo"; divide **slots** por **unidades/dia** sem `slotSize` nem `stock` real | **Bugado crítico (`AIA-05`)** |
| **5. Eficiência** | KPIs + Insights + Filtro Setor + Ranking | 197-213, 683-726 | `edificiosAtivos`, `fluxosProdutos` | Não-produtores = `100%` hardcoded; insumos sem varejo = `0%`. KPI `Críticos <50%` respeita filtro, mas os outros 2 não | **Distorcida (`AIA-04`)** |
| **6. Oportunidades** | Subexplorados (top 5) + Melhores Expansões (top 10) | 244-255, 732-844 | `edificiosDisponiveis`, `FORMULAS_EDIFICIOS`, `marketPrices`, `calcFin` | `score` por sinergia + preço base; `ROI = (fin.lucro/custo)*100` (sem terrenos/recursos e com `calcFin` bugado → vira `—`) | **Bugado em ROI/Payback (`AIA-03`)** |

---

## 11. Fluxos Funcionais e Ações

### 11.1 Ciclo de avanço de dia (`NextDay` — Online vs Offline)

```mermaid
flowchart TD
  Trigger["Clique Proximo Dia / Tecla D / ContemplationHud"] --> Check{"backendStatus === online e activeSaveId?"}
  Check -->|"Sim (Online)"| API["POST /api/v1/saves/:saveId/advance-day"]
  API --> Eng["advanceDay(): bloqueios -> dia+1 -> Stage2 -> macro90 -> mercado D+10 -> producao -> vendas -> financas -> limite bancos"]
  Eng --> Hydrate["applyAuthoritativeSaveToLegacyStores (sem pipelines, sem toast overflow/stage2)"]
  Check -->|"Nao (Offline)"| OffBlock["Checa saldo, despesas mensal, emprestimo (nao checa imposto anual)"]
  OffBlock --> OffRun["dia+1 -> fat base -> mercado -> producao -> executarPipelinesHoje -> sellQueue"]
  OffRun --> Effects["10 useEffects reativos em PayTexes, TaxesYear, EconomyGlobal, Converter, Sorteio, Events, Offers, ModalPerson, NewStage, business"]
```

- **Lacunas online (`EST-02`):** `nextDay.jsx:175-215` não chama `executarPipelinesHoje()`, não exibe `res.events.productionOverflows` nem `stage2RefundCents`, e não emite `"day:turned"`/`"sale:credited"` no `visualEffectsBus`.
- **Bugs offline (`EST-02`):** não bloqueia avanço no dia 360 por imposto anual; lê `useCentralStore.getState().saldo` (sempre `undefined`); `checkProductionOverflow()` comentado; hotkey `D` bloqueada no Dia 1 (`state.dia <= 1`).
- **Falência voluntária vs Game Over automático (`EST-04`):** botão da Top Bar (`ModalFalencia`) executa `handleConfirmarFalencia` corretamente (`interface.jsx:111-127`: deleta save, cria novo, limpa `localStorage`, recarrega). Já o Game Over automático (`notificação.jsx:212-225`) liga "Reiniciar" a `fecharModal`, causando **soft-lock total**.
- **Renomear empresa (`ARC-05`):** `inputName.jsx:66-74` salva apenas localmente em `inicioGame.nomeEmpresa`; não existe rota PATCH/PUT no backend, e a hidratação sobrescreve com `"Nova Empresa"`.

### 11.2 Fluxo de navegação `vision` e sinais cruzados

```mermaid
flowchart LR
  Map["MapWorld 3D"] -->|"setAbaSolicitada / setEdificioGerenciamento"| Store["useCentralStore"]
  Store --> Dash["Dashboard (ativo local)"]
  Dash -->|"setVision bank"| BankM["BankModel -> ModalBank"]
  ModalBank -->|"setVision bankInterface"| BankI["BankInterface"]
  SideC["SidebarCards"] -->|"setVision bank / bankInterface"| BankM
  SideC --> BankI
  Cart["Carteira"] -->|"abrirBanco"| BankM
  Cart -->|"abrirModalSell"| Sell["SellModal"]
  CardM["CardModal"] -->|"abrirModalLicencas"| Lic["LicenseModal"]
```

- **Ramos de `vision` inalcançáveis:** `"financas"` (`PatrimonioInterface`), `"outro"` (`Dashboard.jsx:1311`), `"licençaEmpre"` (`Dashboard.jsx:1363`, crasha sem prop `index`), `"mapa"` (`abrirMapa` nunca chamado).

---

## 12. Dependências Cruzadas

### 12.1 Matriz de estados compartilhados (quem lê × quem escreve)
| Estado | Escritores principais | Leitores principais | Risco de acoplamento |
| --- | --- | --- | --- |
| `useCentralStore.dia` | `NextDay` (offline), `stateAdapter` (online) | 14+ arquivos (gates `269/270/360/400`) | **Crítico (`DEP-06`)** |
| `useCentralStore.setorAtivo` | `Dashboard.jsx:295,305,796,934,957` | `buy.jsx:500-501`, `cardsModal.jsx:314` | Dessincronia com `ativo` local no reload (`DEP-02`) |
| `useCentralStore.abaSolicitada` / `edificioGerenciamento` | `MapWorld.jsx:1831,1868,1880,1892` | `Dashboard.jsx:289-309` | Invisível se painel fechado/contemplação (`DEP-01`) |
| `useCentralStore.abaGerenciamentoSolicitada` | `MapWorld.jsx:1832` | `GerenciamentoHub.jsx:10-17` | **Nunca é limpo** (`DEP-07`) |
| `useCentralStore.edificiosFinais` | `cardsModal`, `SellModal`, `licenseModal`, `stateAdapter` | `Dashboard`, `MapWorld`, `CadeiaProdutiva`, `GameContext`, `PayTexes`, `AssinstentIA`, `MercadoGlobal`, `RaffledBuildings` | Alto — 8+ consumidores com formatos conflitantes (com/sem `.edificios`) |
| `DadosEconomyGlobalContext.saldo` | `buy`, `cardsModal`, `SellModal`, `licenseModal`, `BusinessLicence`, `TradeModal`, `BankInterface`, `LoanCarousel`, `PayTexes`, `TaxesYear`, `Converter`, `nextDay`, `PipelineContext`, `stateAdapter` | `Informations`, `ContemplationHud`, `TradeModal`, `buy`, `cardsModal`, `BankInterface` | **Crítico** — mutado por 14+ componentes |
| `useUiStore.contemplationMode` | `interface.jsx:55-106,246-268` | `interface.jsx`, `MapWorld.jsx`, `ContemplationHud.tsx` | Não é desligado por deep-links do `MapWorld` (`DEP-01`) |
| `GameContext.stock` / `productionQueue` / `sellQueue` / `marketTransactions` | `GameContext`, `PipelineContext`, `ProductionCard`, `SellCard`, `TradeModal`, `nextDay` | `SideInformations`, `MercadoGlobal`, `CadeiaProdutiva`, `ContemplationHud`, `MapWorld` | Alto — sem persistência offline |

### 12.2 Gates de progressão fragmentados (`DEP-06`)
- **`dia <= 1`:** bloqueia hotkeys `q/w/e/r` e `d`.
- **`dia === 30` / `% 30`:** habilita Ofertas (`business.jsx`), ciclo mensal de despesas (`PayTexes`, `nextDay`, `ContemplationHud`), acúmulo anual (`TaxesYear`).
- **`dia % 90`:** rotação macro/setorial (`EconomyGlobal`, `advanceDay`).
- **`dia === 269` / `270`:** espalhado em **14 arquivos** com **7 operadores divergentes** (`< 269`, `=== 269`, `> 269`, `< 270`, `<= 270`, `=== 270`, `>= 270`, `> 270`). `events.jsx:29,32` ignora `dia === 270`; `SidebarFinancas.jsx:232` oculta imposto anual no dia 270 exato; `Dashboard.jsx:978,996` empilha Chart.js + Assistente no dia 270.
- **`dia % 360`:** vencimento de imposto anual (`TaxesYear`, `advanceDay`).
- **`dia === 400` / `>= 400`:** `RaffledBuildings` abre campanhas (divergindo de `ModalInfo.jsx:328`, que diz dia 270).

### 12.3 Divergências comprovadas entre `docs/` e código atual (`FATO`)
| Documento | Afirmação no doc | Realidade comprovada no código |
| --- | --- | --- |
| `ADR-004` / `CHANGELOG-REFACTOR.md [F0-01]` | Remoção integral de código morto e imports não usados em `Dashboard.jsx` | Restam 7 componentes órfãos, 1 inalcançável (`PatrimonioInterface`) e 18+ imports mortos em `Dashboard.jsx`. |
| `DESIGN_SYSTEM.md §6.4` (`L419`) | 5 componentes usam `createPortal` para modais | Apenas **1 modal** (`licenseButton.jsx:52`) usa `createPortal`; os outros 4 são tooltips. |
| `DESIGN_SYSTEM.md §7.3` (`L464`) | Zero animação de `width`/`left`/`right` no shell | `interface.jsx:348` ainda transiciona `left 0.3s` e `right 0.3s`. |
| `DESIGN_SYSTEM.md §9.2 #7` (`L597`) | Nenhum modal declara `role="dialog"` | `components/ui/Modal.tsx` já declara (usado em `ModalAlert` e `ModalExcesso`). |
| `CHANGELOG-REFACTOR.md [L4-01]` | Escala fechada de `z-index` | Ainda há ~70 ocorrências numéricas (`z-10/20/50`, `zIndex: 50`). |
| `ADR-003` / `CHANGELOG-REFACTOR.md [F5-04]` | Persistência backend evoluível | `PipelineContext` continua 100% client-side e sem load no boot. |
| `ModalInfo.jsx:328,359,384` | Objetivos abrem no Dia 270; Bancos ficam na Home | Campanhas abrem no Dia **400**; Bancos abrem na Carteira e `SidebarCards`. |

---

## 13. Vazamentos e Duplicações de Contexto

| Informação / Controle / Catálogo | Onde aparece duplicado (`Arquivo:Linha`) | Impacto / Divergência |
| --- | --- | --- |
| **Saldo (`R$`)** | `Informations.jsx:51`, `ContemplationHud.tsx:62`, `TradeModal.jsx:112`, `BankInterface.jsx` | Formatadores diferentes (`Informations` passa string `toFixed(2)` para `formatarNumero`). |
| **Patrimônio** | `Dashboard.jsx:1076` (global), `Dashboard.jsx:1224` (setorial), `PatrimonioInterface.jsx:30,47` (morto), `BankModel.jsx` | 3 leituras distintas. |
| **Economia Global / Setorial** | `EconomyGlobal.jsx:110`, `SidebarFinancas.jsx:148-213`, `Dashboard.jsx:1254`, `MercadoGlobal.jsx:75`, `AssinstentIA.jsx:922` | 5 exibições simultâneas; `calcROI` em `Dashboard.jsx:657` indexa objeto inteiro. |
| **Impostos / Finanças** | `PayTexes.jsx`, `TaxesYear.jsx`, `SidebarFinancas.jsx:217-264`, `Dashboard.jsx:1237`, `AssinstentIA.jsx:562-624` | `AssinstentIA` usa multiplicadores `0.8..1.2` em vez de `0.4..1.25`. |
| **Armazenamento / Slots** | `SidebarFinancas.jsx:268-349`, `CadeiaProdutiva.jsx:2738-2812`, `AnaliseEstoque.jsx:50-75`, `AssinstentIA.jsx:629-678`, `SideInformations.jsx:165-220` (comentado) | 4 implementações paralelas com fórmulas diferentes. |
| **Licenças Empresariais (Porte)** | `licenseButton.jsx:51-133` (portal), `SidebarFinancas.jsx:514-554` (sem portal), `Dashboard.jsx:880-913` (sem portal), `Dashboard.jsx:1363` (morto) | 3 modais ativos copiados sem portal em 2 deles. |
| **Acesso a Bancos e `LoanCarousel`** | `Dashboard.jsx:1094` e `SidebarCards.jsx:236,350`; `LoanCarousel.jsx` em `buy.jsx:576` **e** `SidebarCards.jsx:381` | Carrossel de empréstimos vaza para a tela de compra de imóveis. |
| **Tooltips `#saldo-tip`** | `Informations.jsx:55`, `day.jsx:33`, `nextDay.jsx:383`, `RaffledBuildings.jsx:936` | 4 instâncias com mesmo ID; botão Falência sem `data-tooltip-id`. |
| **Controles de layout** | Top Bar (`Painel`, `Dados`, `Mapa`), 2 alças laterais (`interface.jsx:304,389`), Fullscreen flutuante (`App.jsx:79`) | Ruído visual e colisão na barra de `64px`. |
| **Catálogos e configs** | `dadosEstáticos.js` (27.492 linhas) vs `@domo/game-engine/catalogs`; `config` de bancos triplicado (`BankModel`, `ModalBank`, `BankInterface`); `estadoInicialEconomy` duplicado (`usePersistencia.js` vs `dadosEconomyGlobal.jsx`) | Alto risco de dessincronia numérica. |

---

## 14. Matriz de Exposição Recomendada (Diagnóstico de UX Baseado no Código)

> Restrição respeitada: nenhuma recomendação utiliza ou sugere elemento de borda/moldura de tela ou monitor ao redor das interfaces.

### 14.1 Interface 1 — Hub 3D (`MapWorld.jsx`) + Top Bar + `ContemplationHud.tsx`
- **Decisão principal:** acompanhar o império hexagonal, identificar gargalos espaciais, avançar o dia e saltar para o módulo de ação correto.
- **Dependências a preservar:** manter `<MapWorld />` montado (ou persistir `posicoes`/`mercadoKey`/`ecossistemaKey`), manter `day:request-advance` ouvindo `ContemplationHud`, e corrigir deep-link para abrir painel central e sair de `contemplationMode`.

| Classificação | Elementos (com justificativa baseada em evidência) |
| --- | --- |
| **1. Manter visível no core** | Canvas 3D + `ProductionPulseLayer` + dimming/anel de falta de insumo (após fix `HUB-01`) + `InfoPanel`/`MercadoInfoPanel`/`EcossistemaInfoPanel`/`SedeInfoPanel` + `MoveBanner`. |
| **2. Top Bar adaptativa / contexto global** | Nome da empresa, Saldo (`<Money/>`), Dia, `NextDay`, alertas acionáveis de `PayTexes`/`TaxesYear`/`Offers`/Expansão (quando pendentes), Economia Global + contador 90d, toggle Contemplação. |
| **3. Esconder / colapsar em inspetor/modal** | `Falência` (menu sistema), `InfoPage`, `RaffledBuildings` (Campanhas), `BackendSyncBridge` (menu sistema/dev), `MapStats` e `TagsToggle` (mini-toolbar discreta do mapa). |
| **4. Remover daquela tela** | Botão `Fullscreen` flutuante em `App.jsx:79` (absorver na Top Bar/menu); redundância de 3 botões de layout + 2 alças simultâneos; 3 tooltips duplicados `#saldo-tip`. |

### 14.2 Interface 2 — Compra de Edifícios (`buy.jsx`, `Dashboard` setores, `cardsModal`, `licenseModal`)
- **Decisão principal:** escolher imóvel base, edifício setorial ou licença maximizando retorno dentro do orçamento, limites de porte e requisitos.
- **Dependências a preservar:** `useBuyBaseBuildingMutation`/`useBuyBuildingMutation`/`useBuyLicenseMutation`, `abrirModalLicencas` com `scrollToIndex`, `verificarLimites` alinhado ao backend.

| Classificação | Elementos |
| --- | --- |
| **1. Manter visível no core** | Grid de edifícios do setor (custo, posse, licença, bloqueios claros, CTA comprar/desbloquear) + painel compacto de imóveis base (`Terreno`/`Loja P/M/G`) no contexto de construção. |
| **2. Top Bar adaptativa / contexto global** | Patrimônio do setor, taxa de imposto setorial, ciclo econômico do setor, progresso dos 4 limites do porte e atalho para Licenças do setor. |
| **3. Esconder / colapsar em inspetor/modal** | Verso do card (descrição, breakdown financeiro, sinergias e matriz de power-ups Nv1–Nv3 em drawer/modal de inspeção). |
| **4. Remover daquela tela** | `LoanCarousel` acoplado em `buy.jsx:576` (pertence a Bancos/Carteira); bloco morto de Licença Global (`Dashboard.jsx:1278-1301`); `LicenseNec` quebrado; hotkeys `q/w/e/r` ativas em inputs. |

### 14.3 Interface 3 — Cadeias Produtivas (`CadeiaProdutiva`, `GerenciamentoHub`, `SideInformations`)
- **Decisão principal:** automatizar fluxos produção → armazenamento → venda/mercado ou operar filas/contratos manualmente sem estourar slots.
- **Dependências a preservar:** `PipelineContext` (idealmente com load/persistência real e executor no backend), deep-link `MapWorld` → `edificioGerenciamento` → `GerenciamentoHub`, `GameContext` (`stock`, `productionQueue`, `sellQueue`, `contratosEdificios`).

| Classificação | Elementos |
| --- | --- |
| **1. Manter visível no core** | Lista de cadeias com resumo de viabilidade (receita/custo/lucro/ciclo) + Canvas React Flow + acesso integrado ao Gerenciamento manual (Produção/Vendas). |
| **2. Top Bar adaptativa / contexto global** | Alertas críticos (overflow de estoque, produtos sem vazão, filas ativas). |
| **3. Esconder / colapsar em inspetor/modal** | Inspetor de parâmetros avançados do nó (threshold, teto de preço), grade de 16 categorias de slots, wizard de criação, `SideInformations` (drawer contextual recolhível). |
| **4. Remover daquela tela** | `SidebarFinancas` fixa à direita competindo por `20vw` horizontais com o React Flow; `ArmazenamentoPanel` comentado em `SideInformations.jsx:557`; `alert()` nativo em `CadeiaProdutiva.jsx:2726`. |

### 14.4 Interface 4 — Carteira (`Dashboard` carteira, `cardLocalization`, `SellModal`, Bancos, `BusinessLicence`)
- **Decisão principal:** avaliar rentabilidade do portfólio, vender ativos subótimos, evoluir o porte empresarial e gerenciar crédito/empréstimos/investimentos.
- **Dependências a preservar:** `SellModal` autoritativo (corrigindo preview!), `SidebarCards` (`porte[3]`/`porte[6]`), `LoanCarousel` autoritativo, `BusinessLicence` autoritativo.

| Classificação | Elementos |
| --- | --- |
| **1. Manter visível no core** | KPIs do portfólio (Patrimônio, Porte, 4 limites + barra de capacidade), filtros/ordenação, grid de ativos com ROI real (após fix `CRT-01`) e CTA vender, acesso unificado a Bancos/Empréstimos e Extrato (`ledger`). |
| **2. Top Bar adaptativa / contexto global** | Porte empresarial + alerta `>= 80%` abrindo **um único modal global** (com `createPortal`) de `BusinessLicence`. |
| **3. Esconder / colapsar em inspetor/modal** | Sinergias/power-ups do ativo, `SellModal` (portal), `BankModel`/`BankInterface` (sub-visão/modal dedicado), `LoanCarousel` (dentro da área financeira/bancos). |
| **4. Remover daquela tela** | Modais duplicados sem portal de `BusinessLicence` (`Dashboard.jsx:880`, `SidebarFinancas.jsx:514`), `PatrimonioInterface.jsx`, `CarteiraLocalizador.jsx`, `Office.jsx`, e dados mockados `cardData`/`cashbackData` até haver suporte no engine. |

### 14.5 Interface 5 — Mercado Global (`MercadoGlobal/*`, `SideInformations`)
- **Decisão principal:** comprar insumos ou vender excedentes conforme o ciclo econômico, respeitando liquidação D+10 e espaço físico em trânsito.
- **Dependências a preservar:** regra D+10 com reserva de `slotsEmTransito`, `usePlaceMarketOrderMutation`, deep-link `produtoSolicitado`.

| Classificação | Elementos |
| --- | --- |
| **1. Manter visível no core** | Negociação (busca + filtros + tabela com badge "Meus edifícios" + Comprar/Vender), Oportunidades e Simulador (com CTA direto para `TradeModal`) + nova seção/aba de **Ordens D+10 em trânsito**. |
| **2. Top Bar adaptativa / contexto global** | Economia global, saldo e badge contador de ordens D+10 em trânsito. |
| **3. Esconder / colapsar em inspetor/modal** | `TradeModal` (via portal), matriz completa de cenários do simulador, detalhamento completo de inventário (`SideInformations` sob demanda). |
| **4. Remover daquela tela** | `SidebarFinancas` fixa à direita; truncamento silencioso `.slice(0, 5)` em `AnaliseEstoque.jsx:78`; `StorageInterface.jsx` órfão; header duplicado de Economia Global (`MercadoGlobal.jsx:75`). |

### 14.6 Interface 6 — Assistente de IA (`AssinstentIA.jsx`)
- **Decisão principal:** diagnosticar saúde da operação (gargalos, estoque, margem, expansões) e agir diretamente sobre o diagnóstico.
- **Dependências a preservar:** leitura de `edificiosFinais`, grafo `FORMULAS_EDIFICIOS`/`SALES_EDIFICIOS`/`storageProfiles`, mas substituindo `calcFin`/`calcFluxo`/`pressaoEstoque` pelas regras oficiais + `useGame()`/`save.storage` e ligando deep-links.

| Classificação | Elementos |
| --- | --- |
| **1. Manter visível no core** | Resumo de Saúde + Insights priorizados por severidade + Visões `Gargalos` e `Oportunidades` com CTAs de deep-link (abrir setor, Mercado `setProdutoSolicitado`, Cadeias). |
| **2. Top Bar adaptativa / contexto global** | Badge de alertas críticos (gargalos + estoque crítico) no gatilho do Assistente. |
| **3. Esconder / colapsar em inspetor/modal** | Tabelas longas (Top 20 Econômico, Ranking Eficiência, breakdown de armazéns) em abas secundárias ou acordeões. |
| **4. Remover daquela tela** | Header duplicado de Economia Global (`L922`), empilhamento com gráfico Chart.js pré-270 no dia 270 (`Dashboard.jsx:978-1000`), e `useEffect` morto de `chartRefSetores` (`Dashboard.jsx:530-619`). |

---

## 15. Riscos de Refatoração

| ID | Severidade | Cenário de regressão | Evidência | Mitigação obrigatória |
| --- | --- | --- | --- | --- |
| **R-01** | **Crítica** | Desmontar Top Bar / Shell paralisa efeitos offline e quebra botão `Dia +1` no `ContemplationHud`. | `interface.jsx:169`, `nextDay.jsx:348-353`, `PayTexes`, `TaxesYear`, `EconomyGlobal`, `Converter`, `events`, `Offers` | Extrair camada headless de orquestração/tick antes de tornar a Top Bar condicional. |
| **R-02** | **Crítica** | Modais sem `createPortal` ficam cortados ou abaixo da Top Bar sob wrappers com `transform`. | `interface.jsx:351,367`, `DEP-03` | Portar todos os modais para `document.body` usando `<Modal>` / `createPortal`. |
| **R-03** | **Crítica** | Hotkeys globais (`q/w/e/r`, `s`, `f`) disparam dentro de inputs e sobre modais não registrados. | `buy.jsx:489-496`, `PayTexes.jsx:90-114`, `notificação.jsx:159-168`, `useCentralStore.js:1207-1217` | Remover `enableOnTags` de inputs e centralizar registro de modais em `uiStore`. |
| **R-04** | **Alta** | Desmontar `MapWorld` ou `CadeiaProdutiva` perde estado local não persistido (`posicoes`, wizard). | `MapWorld.jsx:1597-1600`, `CadeiaProdutiva.jsx:2535-2537` | Manter `MapWorld` montado ou persistir posições por `saveId`. |
| **R-05** | **Alta** | Alterar `dia >= 270` em massa quebra semântica do dia 269 (zeramento base) vs 270 (conversão/unlock). | `DEP-06` (14 arquivos, 7 operadores) | Centralizar seletores puros (`isStage2`, `isCampaignUnlocked`). |
| **R-06** | **Alta** | Dual-store sync (`useCentralStore` + `DadosEconomyGlobal` + `GameContext` + `PipelineContext` + `BackendSyncBridge`) sofre race condition ou contaminação em "Novo Jogo". | `ARC-01`, `ARC-02`, `ARC-03`, `BackendSyncBridge.tsx:109-113` | Preservar guardas `isOfflineMode`/`isBackendBootstrapping` e limpar `localStorage` ao criar novo save. |
| **R-07** | **Alta** | Deep-links 3D → Dashboard continuam invisíveis se `dashboardAberto` e `contemplationMode` não reagirem juntos. | `HUB-02`, `DEP-01` | Promover `dashboardAberto` para `uiStore` e desligar `contemplationMode` ao abrir painel pelo 3D. |
| **R-08** | **Média** | Remover/editar `dadosEstáticos.js` sem atualizar `catalogBridge.ts` quebra mapeamento por índice posicional (`legacySectorIndex`). | `ARC-04`, `stateAdapter.ts:474-544` | Migrar consumidores para IDs canônicos de `@domo/game-engine` antes de enxugar `dadosEstáticos.js`. |
| **R-09** | **Média** | Divergência silenciosa de valores monetários (preview vs debitado) em `SellModal`, `TradeModal` e `licenseModal`. | `BLD-03`, `MKT-02`, `BLD-05` | Usar funções puras do `@domo/game-engine` e `GET /market/prices` para previews online. |
| **R-10** | **Baixa-Média** | `partialize` de `useCentralStore` persiste `modal*` e reabre modais presos após reload. | `useCentralStore.js:1262-1271` | Excluir flags transitórias de UI/modais do `persist`. |

---

## 16. Funcionalidades Incompletas, Desconectadas ou Não Confirmadas

| Categoria | Itens comprovados (`FATO` / `LACUNA`) |
| --- | --- |
| **Componentes 100% órfãos (importados sem render)** | `CarteiraLocalizador.jsx`, `Office.jsx`, `StorageInterface.jsx`, `ProductionQueuePanel.jsx`, `SalesQueuePanel.jsx`, `ProductionQueueCard.jsx` (transitivo), `SalesQueueCard.jsx` (transitivo). |
| **Componentes / branches inalcançáveis** | `PatrimonioInterface.jsx` (`vision === "financas"`), `LicenseNec.jsx` (`visibleId === "licenca"`, crasha se montado), `Dashboard.jsx:1311` (`vision === "outro"`), `Dashboard.jsx:1363` (`vision === "licençaEmpre"`, crasha sem `index`), Licença Global de setor (`Dashboard.jsx:642,1278-1301`), `chartRefSetores` (`Dashboard.jsx:530-619`), `ArmazenamentoPanel` (`SideInformations.jsx:165-220`), `ModalExcesso` (desconectado). |
| **Mockados em produção** | `BankInterface.jsx` (`cardData` e `cashbackData`, botão "Resgatar Cashback" sem `onClick`). |
| **Quebrados em runtime** | `notificação.jsx` Game Over (soft-lock), `Offers.jsx`/`cards.jsx` (ofertas zeradas), `Sorteio.jsx` (eventos sem efeito), `RaffledBuildings.jsx` (`verificarConclusao` sempre falso), `computeStarvedBuildings` (`formula.inputs`), `EtapaArbitragem` (aridade 2 vs 3), `calcularStorageGlobal` em `CadeiaProdutiva` (estrutura errada), `checkProductionOverflow` (stub `[]`), `AssinstentIA` (`calcFin`, `pressaoEstoque`, dupla contagem), `Dashboard.jsx` (`calcROI`, `totaisFinanceiros`, `snapshotDados`), `licenseModal.jsx` (`tPC/pPC/mPC/gPC = 0`), `PayTexes.jsx:253` (power-ups offline), `PipelineContext` (`carregarPipelines` nunca chamado + arestas ignoradas). |
| **Prontos no backend, mas não consumidos pela UI** | `save.state.ledger` (`CRT-13`), `save.storage` (`ARC-02`, `MKT-07`), `GET /api/v1/saves/:saveId/market/prices` (`MKT-02`), `events.productionOverflows` / `events.stage2RefundCents` / liquidações no tick (`EST-02`), `gridQ`/`gridR` em `prisma/schema.prisma:69-70` (nem persistidos em `PrismaSaveRepository.ts`). |
| **Sinais / eventos mortos** | `produtoSolicitado` (sem emissor), `filtroSetorMercado`, `abaMercado` (sem emissor/leitor), `visualEffectsBus`: `"building:spawned"` e `"day:turned"` (sem emissor/assinante). |

---

## 17. Lacunas da Auditoria

Para transparência total sobre o que **não** foi comprovado nesta execução somente leitura:
1. **Sem execução em browser / sem testes ou build rodados:** a auditoria foi estática, preservando integridade total do workspace. Efeitos visuais em runtime (ex.: z-fighting exato, FPS real em GPUs integradas, comportamento exato de `use-sound`) não foram medidos em navegador.
2. **Entradas numéricas individuais de catálogos:** estrutura, chaves e fórmulas de `dadosEstáticos.js` (27.492 linhas), `productionFormulasConfig.jsx` (176 receitas) e `TablePrice.jsx` (240+ produtos) foram auditadas por amostra e integração, mas cada valor individual não foi revisado linha a linha.
3. **Trechos puramente estilísticos de JSX:** `BankInterface.jsx:1001-2368` e `BankModel.jsx:801-1206` foram inspecionados via busca direcionada por `cashbackData`, `cardData`, `setVision` e handlers, sem leitura linha a linha do layout visual.
4. **Cobertura de `apps/api` e `prisma`:** rotas e regras de domínio foram verificadas; scripts de seed/migration SQL históricos não foram inspecionados em detalhe por não impactarem o fluxo de UI/UX.
5. **Regras de negócio ambíguas pendentes de decisão de produto:** (a) se a manutenção mensal de armazéns deve ser efetivamente cobrada no tick ou removida da calculadora da cadeia (`PRD-10`); (b) se `cardData`/`cashbackData` e `Offers` serão implementados no backend ou removidos da UI (`CRT-04`, `BLD-04`); (c) se `RaffledBuildings` (Campanhas) deve abrir no dia 270 ou 400 (`BLD-07`).

---

## 18. Checklist de Preservação Funcional (para Redesign e Refatorações)

- [ ] **Shell / Modais / Hotkeys:** manter listeners de tick (`day:request-advance`) e controladores offline ativos fora da UI visual da Top Bar; portar todo modal para `document.body` via `createPortal` em `z-modalBackdrop`/`z-modal`; registrar todos os modais em `algumModalAberto()`; remover `enableOnTags: ["INPUT","TEXTAREA","SELECT"]` de `q/w/e/r`, `s` e `f`.
- [ ] **Hub 3D:** manter `<MapWorld />` sempre montado (ou persistir `posicoes`/`mercadoKey`/`ecossistemaKey`); garantir que cliques/duplo cliques no 3D fechem `contemplationMode` e abram o painel central; respeitar `prefersReducedMotion`.
- [ ] **Construção & Licenças:** preservar validação autoritativa dos 4 limites de porte, imóveis base, recursos consumidos e licenças via `@domo/game-engine`/API; manter alinhamento de slots de cartões bancários (`porte[3]`/`porte[6]`).
- [ ] **Produção, Cadeias & Mercado:** preservar regra oficial **D+10** com reserva de `slotsEmTransito`; preservar `maxAcoesSimultaneasPorNivel` e `capacityPerBuilding`; manter deep-links (`edificioGerenciamento`, `abaGerenciamentoSolicitada`, `produtoSolicitado`) limpando-os após consumo.
- [ ] **Carteira, Bancos & Impostos:** preservar regra oficial de limite de crédito (`0.1x`/`0.2x`/`0.3x` patrimônio, revisão 120d), juros em `BigInt` cents e bloqueios de tick (mensal, empréstimo, anual, falência); usar `calculateBuildingUnitPatrimonioCents` no preview de venda.
- [ ] **Regras P0 & Dual-Path:** preservar `NewGameConfig` (Dia 1, `R$ 100.000`, `Empreendimento Individual`), guardas `isOfflineMode`/`isBackendBootstrapping` e mutations TanStack Query.
- [ ] **Persistência & Reset:** garantir que "Novo Jogo" e "Declarar Falência" limpem `localStorage` (`central-dados`, `econoGame_economy`, `econoGame_pipelines`) e não misturem estado antigo com o novo save.

---

## 19. Índice de Evidências

| ID | Interface | Categoria | Elemento | Arquivo e Referência | Evidência / Origem / Consumidores / Efeito (resumido) | Classificação | Estado | Relevância |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ARC-01` | Global | Arquitetura | Dual-path Online/Offline | `BackendSyncBridge.tsx:36-99`, `stateAdapter.ts:432-732`, `nextDay.jsx:171-298` | API+Engine+Postgres vs ~10 `useEffect`s de UI offline; divergência de regras e bloqueios. | FATO / RISCO | Parcial | Crítica |
| `ARC-02` | Global | Contrato | Hidratação incompleta | `stateAdapter.ts:432-732`, `GameContext.jsx:1022-1043` | Não hidrata `save.storage`, `ledger`, `ArrayFatuHistory`, `licençasGlobais`, `powerUp`, `salesContracts`, `faturamentoMensal`; fixa `periodosProcessados: 0`. | FATO / LACUNA | Parcial | Alta |
| `ARC-03` | Global | Persistência | Save/Load/Reset | `usePersistencia.js:345-399`, `GameContext.jsx:900-1014`, `PipelineContext.jsx:478`, `BackendSyncBridge.tsx:109-113` | `GameContext` sem persistência offline; `carregarPipelines` nunca chamado; "Novo Jogo" não limpa `localStorage`. | FATO / RISCO | Quebrado | Alta |
| `ARC-04` | Global | Duplicação | Catálogos paralelos | `dadosEstáticos.js:1-27492`, `catalogBridge.ts:1-178` | 27k linhas no front em paralelo a `packages/game-engine/src/catalogs/*`. | FATO / RISCO | Parcial | Alta |
| `ARC-05` | Global | Persistência | Lacunas de API/Prisma | `prisma/schema.prisma:69-70`, `prismaSaveRepository.ts:411-422`, `saves.routes.ts:11-80` | Sem rota PATCH `companyName`; `gridQ`/`gridR` não persistidos; sem tabelas de pipelines/eventos/ofertas/campanhas. | FATO / LACUNA | Desconectado | Alta |
| `ARC-06` | Shell/Top Bar | UI | Top Bar e Fullscreen | `interface.jsx:155-272`, `Informations.jsx:51,55`, `day.jsx:33`, `nextDay.jsx:383`, `RaffledBuildings.jsx:936`, `App.jsx:79-88` | 4 `<Tooltip id="saldo-tip">`, `saldo.toFixed(2)` passado como string, `InfoPage` só dia ≥270, Fullscreen solto. | FATO / RISCO | Parcial | Crítica |
| `EST-01` | Global | Estado | Chaves duplicadas | `useCentralStore.js:1017-1094`, `dadosEconomyGlobal.jsx:12-247`, `EconomyGlobal.jsx:60,93` | `economiaGlobal`, `fimGame`, `imposto`, `economiaSetores`, `nomeEmpresa` duplicados entre Zustand e Context. | FATO / RISCO | Divergente | Crítica |
| `EST-02` | Global | Tick | `NextDay` online/offline | `nextDay.jsx:171-342` | Online ignora pipelines/overflow/stage2Refund; offline não bloqueia imposto anual e lê `saldo` inexistente no Zustand; `D` bloqueada no dia 1. | FATO / RISCO | Parcial | Crítica |
| `EST-03` | Global | Cálculo | `PayTexes` offline | `PayTexes.jsx:90-114,182-209,245-267,338-356` | `ef[s]?.[idxRel]` sem `.edificios` anula power-ups; typos `faturamentoDiario`/`arrayImpostoDiário`; race condition `proximoPagamento`; hotkey `s` em inputs. | FATO / RISCO | Quebrado (off) | Alta |
| `EST-04` | Global | Bug | `Notificação` Game Over | `notificação.jsx:128-131,159-169,212-241` | Botão "Reiniciar" só fecha modal (soft-lock); áudio chamado no render; hotkey `f` em inputs. | FATO / RISCO | Quebrado | Crítica |
| `EST-05` | Global | Stub | `GameContext` & `ModalExcesso` | `GameContext.jsx:776-836,1560-1770`, `ModalExcesso.jsx:10-19` | `checkProductionOverflow` retorna `[]`; `calcularStoragePorCadeia` loop vazio; 5 processadores de fila; `modalExcesso.overflows` inexistente. | FATO / RISCO | Parcial / Stub | Alta |
| `EST-06` | Global | Cálculo | `TaxesYear` fallback | `TaxesYear.jsx:31-36,473,503` | `PRECO_FALLBACK` diverge de `EDIFICIOS_BASE_DINAMICOS`; sem alerta de saldo insuficiente offline. | FATO / RISCO | Funcional | Média-Alta |
| `EST-07` | Global | Bug | `Sorteio` & `Events` | `Sorteio.jsx:191-196,279,307-341`, `Events.jsx:23-81` | Grava lixo na raiz do store, lê prop inexistente (`valor=0`), compara array com string; inativo online. | FATO / RISCO | Quebrado | Alta |
| `EST-08` | Global | Bug | `Offers` & `business` | `Offers.jsx:36-117`, `business.jsx:43-46` | Lê constante estática `EDIFICIOS_BASE_DINAMICOS` (`quantidade: 0`); todas as ofertas zeradas. | FATO / RISCO | Quebrado | Alta |
| `EST-09` | Global | Bug | `ModalPerson` / `NewStage` / `ModalInfo` | `ModalPerson.jsx:100-143`, `NewStage.jsx:14`, `ModalInfo.jsx:402-409` | Narrativas dinâmicas leem constante `0`; `NewStage` fora de `algumModalAberto()`; typo `título` em `ModalInfo`. | FATO / RISCO | Parcial | Média |
| `HUB-01` | Hub 3D | Bug | `computeStarvedBuildings` | `spatialChainFeedback.ts:304-319`, `productionFormulasConfig.jsx:20-64` | Lê `formula.inputs` (plural) mas catálogo usa `input` (singular) → `starvedMap` sempre vazio. | FATO / RISCO | Quebrado | Alta |
| `HUB-02` | Hub 3D | Navegação | Deep-links 3D → Dashboard | `MapWorld.jsx:1817-1907`, `interface.jsx:62,72-89` | Não abre `dashboardAberto` nem desliga `contemplationMode`. | FATO / RISCO | Desconectado | Crítica |
| `HUB-03` | Hub 3D | Persistência | Posições no grid 3D | `MapWorld.jsx:1597-1600,1744-1781` | `posicoes`, `mercadoKey`, `ecossistemaKey` só em `useState` local. | FATO / LACUNA | Volátil | Alta |
| `HUB-04` | Hub 3D | Performance | 271 hexes individuais | `MapWorld.jsx:161-212,403-422,506-636,1574-1594` | Sem `InstancedMesh`, ~810 `useFrame` em `always`, anéis duplicados em `y=0.21`. | FATO / RISCO | Ativo | Alta |
| `HUB-05` | Hub 3D | Bug visual | Shaders / `dayProgress` | `MapWorld.jsx:788-998,1537` | `setDayProgress` nunca chamado; uniforms errados em `WorldBackground`; `BaseRing` opacidade 0. | FATO / RISCO | Quebrado | Média |
| `HUB-06` | Hub 3D | UX / Lacuna | HUD, clusters e Sede | `MapWorld.jsx:1213-1250,1546-1572,1909`, `Buildingmodels.jsx:2458-2512` | `MapStats` coberto por sidebar; sem imóveis base no 3D; ignora satélites na contagem; falta `"Empreendimento Individual"` em `MODELOS_SEDE`. | FATO / LACUNA | Parcial | Alta |
| `HUB-07` | Hub 3D | Higiene | `visualEffectsBus` | `visualEffectsBus.ts:6-21` | `"building:spawned"` e `"day:turned"` sem emissor nem assinante. | FATO / LACUNA | Desconectado | Baixa-Média |
| `BLD-01` | Construção | Bug | `comprarCard` offline vs backend | `cardsModal.jsx:559-561,630-631,689-710`, `buildings.ts:162-277` | Passa string `'edificiosFinais'` a `verificarLimites`; append duplicado na carteira; sanção monopólio UI-only. | FATO / RISCO | Online OK / Off bug | Alta |
| `BLD-02` | Construção | UX / Hotkey | `Buy` (`buy.jsx`) | `buy.jsx:29-32,487-496,510-562`, `statistic.jsx:14-15` | `q/w/e/r` ativas em inputs; preço unitário vs total no Terreno pós-269; constante inicial de preços. | FATO / RISCO | Online OK / UX bug | Alta |
| `BLD-03` | Construção | Divergência | `SellModal` preview vs backend | `SellModal.jsx:53-67,111,131-196,312`, `buildings.ts:282-306` | Preview omite `recursoDeConstrução` e inclui terrenos embutidos; áudio duplicado; offline sem atualizar patrimônio. | FATO / RISCO | Parcial | Crítica |
| `BLD-04` | Construção | Bug | `Offers` / `ListCards` / `cards.jsx` | `Offers.jsx:39-40`, `cards.jsx:38-41` | Constante inicial `0`; grava na raiz do store; sem backend. | FATO / RISCO | Quebrado | Alta |
| `BLD-05` | Construção | Bug | `licenseModal` / `LicenseNec` / Global | `licenseModal.jsx:144-147`, `dadosEstáticos.js:2-7`, `Dashboard.jsx:642,805`, `licenseNec.jsx:39` | `tPC/pPC/mPC/gPC = 0`; scroll `licenca-item-*` inexistente; Licença Global morta; `LicenseNec` crashável. | FATO / RISCO | Parcial / Morto | Média-Alta |
| `BLD-06` | Construção | Inconsistência | `BusinessLicence` (Porte) | `BusinessLicence.jsx:138-145`, `SidebarCards.jsx:229-232`, `dadosEconomyGlobal.jsx:42-138` | `SLOT_BONUS` 2/4 vs real 3/6; 3 modais duplicados; `textoLiberacao` contradiz limites numéricos. | FATO / RISCO | Parcial | Alta |
| `BLD-07` | Construção | Bug | `RaffledBuildings` & `Sorteio` | `RaffledBuildings.jsx:30-31,854-876,972`, `Sorteio.jsx:279,316-338` | Vitória impossível (lê constante inicial `0`); sorteio no render; estado local volátil; sem backend. | FATO / RISCO | Quebrado | Alta |
| `PRD-01` | Cadeias | Integração | Pipelines no tick online | `nextDay.jsx:175-215,273`, `advanceDay.ts:50-125` | `executarPipelinesHoje` nunca roda online; ausente no engine/API. | FATO / RISCO | Offline-only | Crítica |
| `PRD-02` | Cadeias | Persistência | `carregarPipelines` | `PipelineContext.jsx:110,476-482` | Salvo em `econoGame_pipelines`, mas nunca carregado no boot. | FATO / RISCO | Quebrado | Alta |
| `PRD-03` | Cadeias | Lógica | `edges` ignoradas | `pipelineExecutor.js:614-670` | Execução itera `steps[]` e ignora arestas React Flow. | FATO | Visual-only | Alta |
| `PRD-04` | Cadeias | Bug | `EtapaArbitragem` | `CadeiaProdutiva.jsx:74-92,2088,2092` | Chama `getEdsTipo` com 2 args em vez de 3 → sempre `[]`. | FATO / RISCO | Quebrado | Média-Alta |
| `PRD-05` | Cadeias | Bug | `calcularStorageGlobal` | `CadeiaProdutiva.jsx:332,626,2738-2743`, `GameContext.jsx:697-732` | Passa objeto sem `.nome` ou sem `.quantidade` → `{}` e falsos gargalos. | FATO / RISCO | Quebrado | Alta |
| `PRD-06` | Cadeias | Bugs | `pipelineExecutor` | `pipelineExecutor.js:210-218,254-260,321,339,425,550`, `PipelineContext.jsx:376,438` | Nível 1 fixo, `capTotal` ignorado, `input` em vez de `output`, mults errados, `startSale` fora de deps, botão delete vazio. | FATO / RISCO | Parcial | Alta |
| `PRD-07` | Cadeias | UX | Status de atividade hardcoded | `HubManagement.jsx:151`, `HubSell.jsx:137` | `isProducing={false}` e `isSelling={false}` fixos. | FATO | Stub | Média-Alta |
| `PRD-08` | Cadeias | Divergência | Slots simultâneos offline | `GameContext.jsx:1599-1642`, `production.ts:37-54` | Backend valida `maxAcoesSimultaneasPorNivel`; offline ignora. | FATO / RISCO | Divergente | Média |
| `PRD-09` | Cadeias | Bug / React | `getOuGerarContratos` & `SellCard` | `ManagerSellPanel.jsx:76`, `GameContext.jsx:916-945`, `salesContractsConfig.jsx:128`, `SellCard.jsx:85-86` | `setState` durante render; omite `buildingCount`/`level`; preço estático; re-assinatura offline. | FATO / RISCO | Divergente | Alta |
| `PRD-10` | Cadeias | Stub / Lacuna | Overflow & manutenção armazém | `GameContext.jsx:654-666,1748-1769`, `storage.ts:200-226` | Overflow stub no offline; manutenção nunca debitada do saldo (online/offline). | FATO / LACUNA | Parcial | Alta |
| `PRD-11` | Cadeias | Órfãos | Telas de fila/logística | `Dashboard.jsx:54,60-61,64-65`, `StorageInterface.jsx` | 5 componentes importados sem renderização. | FATO / LACUNA | Órfão | Alta |
| `PRD-12` | Cadeias | Lacuna | `initialDurationDays` | `stateAdapter.ts:210`, `production.ts:76-83` | Jobs do backend não guardam duração original → progresso visual `0%`. | FATO / LACUNA | Parcial | Baixa-Média |
| `CRT-01` | Carteira | Bug | `calcROI` (4 bugs) | `Dashboard.jsx:650-710` | Objeto `economiaSetores` como chave; falta `.edificios`; custo base errado; dep ausente. | FATO / RISCO | Quebrado | Crítica |
| `CRT-02` | Carteira | Bug | `totaisFinanceiros`/`snapshotDados` | `Dashboard.jsx:314-330,737-753,1078-1092` | Falta `.edificios` → sempre `0`; strip financeiro comentado. | FATO | Quebrado | Alta |
| `CRT-03` | Carteira | Bug | `cardLocalization.jsx` | `cardLocalization.jsx:209-210,292-346,518-520` | `recursoDeConstrução` no objeto errado; constante estática no modal de power-ups. | FATO / RISCO | Quebrado | Alta |
| `CRT-04` | Carteira/Bancos | Mock | `cardData` & `cashbackData` | `BankInterface.jsx:209-217,891-899,2369-2582` | Valores hardcoded em produção; botão "Resgatar Cashback" sem `onClick`. | FATO / RISCO | Mockado | Crítica |
| `CRT-05` | Carteira/Bancos | Bug | Pagamento empréstimo offline | `BankInterface.jsx:90-104,504-561,649-676` | Não valida saldo em quitação antecipada; não desbloqueia `despesasEmprestimo` (soft-lock). | FATO / RISCO | Divergente | Alta |
| `CRT-06` | Carteira/Bancos | Exploit | Investimentos offline + `prompt` | `BankInterface.jsx:305,692-743,808-875` | Juros retroativos no aporte; taxa do contrato atual no resgate; `window.prompt` nativo. | FATO / RISCO | Divergente | Alta |
| `CRT-07` | Carteira/Bancos | Conformidade | Limite crédito e juros (ADR-002) | `bankingRules.js:5-45`, `banking.ts:18-57,145-210` | `0.1x`/`0.2x`/`0.3x` × patrimônio, revisão 120d; taxas alinhadas (float vs `BigInt` cents). | FATO | Funcional | Baixa |
| `CRT-08` | Carteira/Impostos | Bug | `PayTexes` power-ups offline | `PayTexes.jsx:242-267`, `buildings.ts:38-68` | Falta `.edificios` em `ef[s]?.[idxRel]` → sempre `0%` offline. | FATO / RISCO | Divergente | Média |
| `CRT-09` | Carteira/Impostos | Divergência | Bloqueio imposto anual | `nextDay.jsx:226-246`, `advanceDay.ts:75-81` | Offline não bloqueia dia 360 sem imposto anual pago. | FATO / RISCO | Divergente | Média |
| `CRT-10` | Carteira/Eco | Bug | `TablePrice` normalização | `TablePrice.jsx:559-601`, `economy.ts:33-74` | Falta `"recessao"` sem acento (cai em `1.0`). | FATO / RISCO | Divergente | Média |
| `CRT-11` | Carteira | Órfãos | `PatrimonioInterface` / `Office` / `CarteiraLocalizador` | `interface.jsx:357`, `Dashboard.jsx:23,43` | Sem escritor de `vision="financas"`; 2 imports mortos. | FATO / LACUNA | Órfão | Média-Alta |
| `CRT-12` | Carteira/Est.1 | Cálculo | `statistic.jsx` | `statistic.jsx:14-26` | `terrenos.preçoConstrução * 2` reduz ROI exibido pela metade. | FATO / INFERÊNCIA | Ativo | Baixa-Média |
| `CRT-13` | Carteira | Lacuna | `ledger` (Fluxo de Caixa) | `banking.ts:263`, `taxes.ts:39`, `sales.ts:164` | Registrado no backend em centavos, zero UI no frontend. | FATO / LACUNA | Backend-only | Crítica |
| `CRT-14` | Carteira | Lacuna | `faturamentoMensal` online | `stateAdapter.ts:432-732`, `SidebarFinancas.jsx:219-225` | `stateAdapter.ts` não hidrata `faturamento.faturamentoMensal` → lucro líquido falso na sidebar direita. | FATO / RISCO | Parcial | Alta |
| `MKT-01` | Mercado | Regra | Liquidação D+10 | `TradeModal.jsx:51-84`, `GameContext.jsx:1177-1209`, `market.ts:35-156` | Compra debita saldo na hora (estoque D+10); venda deduz estoque na hora (saldo D+10). | FATO | Funcional | Alta |
| `MKT-02` | Mercado | Integração | `GET /market/prices` ocioso | `market.routes.ts:16-50`, `useGameApi.ts:90-100`, `MercadoGlobal.jsx:40-46` | UI calcula preço local (`Math.round`), sem oferta/demanda dinâmica; risco de divergência em centavos. | RISCO | Desconectado | Alta |
| `MKT-03` | Mercado | Deep-link | Sinais mortos do Mercado | `useCentralStore.js:1032-1034`, `MercadoGlobal.jsx:30-37` | `produtoSolicitado` sem emissor; `filtroSetorMercado`/`abaMercado` sem uso. | FATO | Desconectado | Média-Alta |
| `MKT-04` | Mercado | Bug | Ordem `industria`/`comercio` | `economyHelpers.js:7`, `dadosEconomyGlobal.jsx:8`, `stateAdapter.ts:17-24` | Índices 2 e 3 invertidos no helper vs `carteiraAtual`. | RISCO | Parcial | Média |
| `MKT-05` | Mercado | UX | `OportunidadesPanel` | `OportunidadesPanel.jsx:15-57,71,81,114` | Usa catálogo estático (não edifícios do jogador) e ignora `slotsEmTransito`. | RISCO | Parcial | Alta |
| `MKT-06` | Mercado | UX / Bug | `SimuladorRentabilidade` | `SimuladorRentabilidade.jsx:38-41,149,184-188` | Trunca `<500` em `0K`, renderiza literal `0` quando estoque=0, sem CTA de compra, ignora trânsito. | FATO / RISCO | Parcial | Alta |
| `MKT-07` | Mercado | Divergência | Capacidade variável | `GameContext.jsx:1260-1349,1435-1525`, `storage.ts:43-80` | Soma armazéns incompatíveis / double-counting no front vs alocação correta no backend. | RISCO | Parcial | Alta |
| `MKT-08` | Mercado | UX | Ordens D+10 & `.slice(0,5)` | `AnaliseEstoque.jsx:78`, `SideInformations.jsx:111-160` | Ordens em trânsito invisíveis dentro do Mercado; lista truncada em 5 itens sem aviso. | FATO | Parcial | Alta |
| `MKT-09` | Mercado | Consistência | Pipelines no Mercado | `PipelineContext.jsx:289-344`, `pipelineExecutor.js:485-557` | Offline compra/vende a preço-base (sem economia) e sem API. | RISCO | Offline-only | Média |
| `AIA-01` | Assistente IA | Arquitetura | Zero LLM/IA real | `AssinstentIA.jsx:1-950`, `package.json` | 100% heurístico local, sem `useGame()`, sem botões de ação/deep-link. | FATO | Funcional (heurístico) | Alta |
| `AIA-02` | Assistente IA | Layout | Aba `grafico` no dia 270 | `Dashboard.jsx:277,432-619,978-1000` | Chart.js e `<AssistenteIA />` renderizam juntos no dia 270; `chartRefSetores` morto. | FATO / RISCO | Quebrado (dia 270) | Alta |
| `AIA-03` | Assistente IA | Bug crítico | `calcFin()` | `AssinstentIA.jsx:118-138,413-424,562-624,777-781` | 1 dia de receita (`×1`) vs 30 dias de imposto fixo (`sem ×qtd`), mults errados (`0.8..1.2`), falha p/ `"declinio"`. | FATO | Quebrado | Crítica |
| `AIA-04` | Assistente IA | Heurística | `calcFluxo()` & `calcEfic()` | `AssinstentIA.jsx:174-213,683-727` | `venda = q * 1.5` hardcoded; ignora consumo industrial, estoque e filas; não-produtores 100%. | FATO / RISCO | Parcial | Crítica |
| `AIA-05` | Assistente IA | Bug crítico | `pressaoEstoque` | `AssinstentIA.jsx:163-167,263-279,629-678` | Erro dimensional (slots ÷ unidades/dia), ignora `stock`, rotula fábricas como "armazém externo". | FATO | Quebrado | Alta |
| `AIA-06` | Assistente IA | Bug | Dupla contagem `sangramento` | `AssinstentIA.jsx:394-402,890-897,915` | `sangramento` contado 2× no Score de Saúde (`-13/item`) e no badge `Gargalos`; ícone vazio no header. | FATO | Quebrado | Média-Alta |
| `DEP-01` | Hub 3D / Shell | Navegação | Deep-links 3D ocultos | `MapWorld.jsx:1817-1900`, `interface.jsx:55-62,338-358` | Mesmo achado cruzado de `HUB-02`. | FATO / RISCO | Quebrado | Crítica |
| `DEP-02` | Shell / Dashboard | Sincronia | `ativo` vs `setorAtivo` | `Dashboard.jsx:276-278`, `buy.jsx:500-501` | Reload dessincroniza painel central (`agricultura`) e sidebar esquerda (`setorAtivo` persistido). | FATO / RISCO | Inconsistente | Alta |
| `DEP-03` | Shell / Modais | CSS Stacking | Containing block `transform` | `interface.jsx:351,367`, `licenseButton.jsx:52` | ~12 modais sem `createPortal` ficam presos em `z-panel: 10` / `z-sidebar: 20`. | FATO / RISCO | Bug ativo | Crítica |
| `DEP-04` | Global | Hotkeys | `enableOnTags` + `algumModalAberto` | `buy.jsx:487-496`, `PayTexes.jsx:90-114`, `notificação.jsx:159-168`, `useCentralStore.js:1207-1217` | `q/w/e/r`, `s`, `f` disparam em inputs; 11 modais locais fora de `algumModalAberto()`. | FATO / RISCO | Bug ativo | Crítica |
| `DEP-05` | Shell / Top Bar | Ciclo de Vida | Lógica headless na Top Bar | `interface.jsx:169,180-182,270`, `nextDay.jsx:348-353` | Top Bar ocultada só via CSS mantém efeitos offline e `day:request-advance` ativos. | FATO / RISCO | Acoplado | Crítica |
| `DEP-06` | Global | Progressão | Gate Dia 270 | 14 arquivos (ver §12.2) | 7 operadores divergentes (`<269`..`>270`); `events.jsx` pula dia 270; campanhas dia 400. | FATO / RISCO | Fragmentado | Alta |
| `DEP-07` | Gerenciamento / Mercado | Sinais | Sinais não limpos / órfãos | `useCentralStore.js:1031-1034`, `GerenciamentoHub.jsx:10-20` | `abaGerenciamentoSolicitada` nunca é limpo; sinais do mercado incompletos. | FATO / LACUNA | Incompleto | Média |
| `DEP-08` | Compra | Bug runtime | `LicenseNec` | `licenseNec.jsx:39-47`, `cardsModal.jsx:1292-1300` | `setorAtivo` recebe objeto inteiro do store (`TypeError` se ativado). | FATO / RISCO | Quebrado (morto) | Média |
| `DEP-09` | Documentação | Drift | Docs vs código real | `DESIGN_SYSTEM.md`, `ADR-004`, `CHANGELOG-REFACTOR.md`, `ModalInfo.jsx` | 7 divergências comprovadas entre documentação e código atual (ver §12.3). | FATO | Desatualizado | Média |
