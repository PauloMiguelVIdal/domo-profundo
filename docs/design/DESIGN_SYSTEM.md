# Design System — Domo Profundo

**Data do registro:** 2026-12-26  
**Aplicação alvo:** `apps/web` (`@domo/web` — React 18 + Vite 5 + Tailwind CSS 3)  
**Escopo auditado:** `101` arquivos em `apps/web/src/` + configurações globais (`apps/web/index.html`, `apps/web/tailwind.config.js`, `apps/web/postcss.config.js`) + ativos estáticos em `apps/web/public/`  
**Documentos correlatos:** [Baseline Pré-Migração](../baseline.md) · [Changelog de Refatoração](../CHANGELOG-REFACTOR.md) · [ADR-001](../decisions/ADR-001-arquitetura-monorepo-e-stack.md) · [ADR-004](../decisions/ADR-004-limpeza-codigo-morto-e-consolidacao-mercado.md)

Este documento cataloga **exclusivamente** os tokens, variáveis CSS, escalas, padrões visuais, componentes e ativos efetivamente definidos e utilizados no código-fonte atual de **Domo Profundo**, registrando ao final uma auditoria técnica das inconsistências e valores *hardcoded* remanescentes da base pré-migração.

---

## 1. Visão Geral & Stack de Estilização

O frontend de **Domo Profundo** opera sobre um tema escuro de alta densidade informacional (roxos profundos `#120826`–`#6411D9` com acento laranja `#F27405` e codificação cromática para os 6 setores econômicos), projetado como um *HUD* de tela cheia (`100vw × 100vh`) sobreposto a um mundo hexagonal 3D interativo.

Atualmente, a camada visual encontra-se em **transição arquitetural**: a infraestrutura de tokens semânticos (`:root` em `index.css` + `tailwind.config.js`) já foi implantada, coexistindo com classes utilitárias Tailwind, primitivos de marca (`laranja`, `roxo`, `roxoForte`) e objetos `style={{ ... }}` inline em módulos complexos.

### 1.1 Ferramentas e Bibliotecas Identificadas (`apps/web/package.json`)

| Categoria | Tecnologia / Pacote | Versão | Uso Real no Projeto |
| --- | --- | --- | --- |
| **Motor CSS Utilitário** | `tailwindcss` + `postcss` + `autoprefixer` | `^3.4.3` / `^8.4.38` / `^10.4.19` | Estilização utilitária, tokens de marca/semânticos com suporte a `<alpha-value>` e escala de `z-index`. |
| **CSS Global & Custom Properties** | CSS nativo (`index.css`) | — | Variáveis `:root`, classes utilitárias legadas (`.fonteBold`, `.fonteLight`, `.sombra`, `.scrollbar-custom`), `@keyframes` e regra `prefers-reduced-motion`. |
| **Animação Declarativa** | `framer-motion` | `^12.4.3` | Transições de entrada/saída de modais (`AnimatePresence`), *flip* 3D de cartões, *springs* de hover/tap e listas escalonadas (`19` arquivos, `173` ocorrências). |
| **Ícones Vetoriais** | `lucide-react` | `^0.544.0` | Biblioteca oficial de ícones de interface/chrome (`25` componentes consumidores). |
| **Mundo 3D & Overlays Espaciais** | `three` + `@react-three/fiber` + `@react-three/drei` | `^0.160.1` / `^8.18.0` / `^9.122.0` | Tabuleiro hexagonal 3D (`MapWorld.jsx`, `Buildingmodel.jsx`, `Buildingmodels.jsx`) com `OrbitControls`, `ContactShadows` e tooltips/HUD via `<Html>`. |
| **Grafos / Supply Chain** | `reactflow` | `^11.11.4` | Editor e visualizador de nós de cadeia produtiva (`CadeiaProdutiva.jsx` + `reactflow/dist/style.css`). |
| **Visualização de Dados** | `chart.js` + `react-chartjs-2` | `^4.4.8` / `^5.3.0` | Gráficos financeiros com preenchimento em gradiente Canvas 2D (`App.jsx`, `Dashboard.jsx`). |
| **Tooltips** | `react-tooltip` | `^5.29.1` | Tooltips informativos de HUD e cartões (`14` arquivos + `react-tooltip/dist/react-tooltip.css`). |
| **Feedback Sonoro & Atalhos de UI** | `use-sound` / `react-hotkeys-hook` | `^5.0.0` / `^5.2.1` | Micro-interações sonoras de clique/abertura/construção (`19` arquivos) e atalhos de teclado (`4` arquivos). |

> **Nota histórica:** `@mui/material`, `@emotion/react` e `@emotion/styled` existiam apenas em `buy.jsx` no baseline original e foram **integralmente removidos** na Fase 0 (`[F0-05]`), migrando o componente para Tailwind CSS puro. Não há CSS Modules (`.module.css`), Styled Components, Sass/Less ou GSAP no projeto.

### 1.2 Localização dos Arquivos Principais de Tema e Layout

| Arquivo | Papel na Arquitetura Visual |
| --- | --- |
| `apps/web/index.html` | Carregamento global das fontes Google Fonts (`Inter` e `Rajdhani`) com `preconnect` e `lang="pt-BR"`. |
| `apps/web/tailwind.config.js` | Definição de tokens de cor (primitivos e semânticos), famílias tipográficas (`sans`, `display`), escala `fontSize`, escala `zIndex` e `boxShadow.overlay`. |
| `apps/web/src/theme/setores.ts` | **Fonte única oficial da paleta dos 6 setores produtivos** (`SETOR_PALETA`, `SETORES_LISTA`, `SETOR_IDS`, `getSetorPaleta`, `SetorId`). |
| `apps/web/postcss.config.js` | Pipeline PostCSS com `tailwindcss` e `autoprefixer`. |
| `apps/web/src/index.css` | Único arquivo `.css` autoral do repositório: declara variáveis `:root` (RGB e `z-index`), diretivas `@tailwind`, scrollbar customizada, classes utilitárias globais e acessibilidade de movimento. |
| `apps/web/src/main.jsx` | Ponto de entrada React que importa `./index.css` e monta `<App />`. |
| `apps/web/src/App.jsx` | Container raiz `100vw × 100vh` (`bg-gray-900`), providers globais, registro do `Chart.js` e controle flutuante de tela cheia (`z-topbar`). |
| `apps/web/src/interface.jsx` | Shell estrutural da aplicação: posiciona o canvas 3D ao fundo, a topbar fixa (`64px`), as duas sidebars retráteis (`20vw`), o painel central e os portais/modais globais. |

---

## 2. Paleta de Cores (Tokens & Hexadecimais)

As variáveis de cor em `apps/web/src/index.css` utilizam canais RGB separados por espaço (`R G B`) para permitir modificadores nativos de opacidade do Tailwind (`rgb(var(--token) / <alpha-value>)`).

> **Legenda de status de adoção:**  
> - **Ativo (Token):** Definido em `tailwind.config.js` / `:root` e consumido nos componentes.  
> - **Provisionado (0 usos diretos):** Definido oficialmente em `:root` e `tailwind.config.js`, porém ainda não referenciado por classe nos componentes (que ainda utilizam o hex literal equivalente).  
> - **Recorrente (Literal):** Valor *hardcoded* amplamente padronizado na prática entre múltiplos componentes, mas ainda fora do arquivo de tokens.

### 2.1 Cores Principais (Primary / Brand)

| Nome / Token | Código Hex / RGB / HSL | Onde / Como é usada |
| --- | --- | --- |
| `roxo` / `--accent-strong` / `accent-strong` | `#6411D9` · `rgb(100 17 217)` | **Ativo (Fase 1 Lote 1).** Roxo primário da marca: cartões em `cards.jsx`/`ListCards.jsx`, bordas de `ModalAlert.jsx`, steppers e badges de `buy.jsx`, topo do gradiente do painel central em `interface.jsx` e botões primários. |
| `roxoEscuro` / `--surface-panel` / `surface-panel` | `#350973` · `rgb(53 9 115)` | **Ativo (Fase 1 Lote 1 — `interface.jsx`, `Dashboard.jsx`).** Cor institucional mais presente da UI: fundo da topbar (`rgb(var(--surface-panel) / 0.97)`), modais (`ModalAlert`, `ModalExcesso`, `SellModal`, `ModalFalencia`), rail lateral do `Dashboard.jsx` e texto escuro sobre pills brancos do HUD (`day.jsx`, `Informations.jsx`). |
| `roxoForte` | `#331B8C` · `rgb(51 27 140)` | **Ativo (1 uso em `cards.jsx` via `text-roxoForte`).** Roxo índigo escuro para estado "adquirido" sobre overlay claro. |
| `--brand-electric` / `brand-electric` | `#6A00FF` · `rgb(106 0 255)` | **Ativo (Fase 1 Lote 1 — `Dashboard.jsx`, `MercadoGlobal/*`, `index.css`).** Cor base das visões `mercado`, `ecossistema`, `grafico`, cabeçalho e painéis do `MercadoGlobal.jsx`, container de `HubManagement.jsx` e thumb da `.scrollbar-custom`. |
| `--brand-shell` / `brand-shell` | `#4C14A9` · `rgb(76 20 169)` | **Ativo (Fase 1 Lote 1 — `interface.jsx`, `Dashboard.jsx`).** Par inicial do gradiente dos botões ativos e alças (*handles*) das sidebars em `interface.jsx` e botão "Evoluir empresa" em `Dashboard.jsx`. |
| `--brand-vivid` / `brand-vivid` | `#934CFF` · `rgb(147 76 255)` | **Ativo (Fase 1 Lote 1 — `interface.jsx`, `Dashboard.jsx`, `index.css`).** Divisores roxos do shell, `carteira.cor4` e `:hover` da `.scrollbar-custom`. |
| *(Literal recorrente)* Roxo Profundo Imóveis | `#290064` · `rgb(41 0 100)` | **Recorrente (`6` usos em 5 arquivos).** Superfície dos cards de imóveis base em `buy.jsx` (`CardImovelCompacto`) e estado vazio de `LoanCarousel.jsx`. |

### 2.2 Cores Secundárias, Destaque e Identidade Setorial (Secondary / Accent)

| Nome / Token | Código Hex / RGB / HSL | Onde / Como é usada |
| --- | --- | --- |
| `laranja` / `--accent` / `accent` | `#F27405` · `rgb(242 116 5)` | **Ativo (`laranja` + `accent` na Fase 1 Lote 1).** Cor primária de CTA, botões de ação/fechamento, destaques monetários (`SellModal.jsx`), sublinhados e indicadores ativos no mapa 3D. |
| `--accent-hover` / `accent-hover` | `#E56100` · `rgb(229 97 0)` | **Ativo (Fase 1 Lote 1 — `Dashboard.jsx`).** Estado `:hover` padrão de botões `bg-accent`/`bg-laranja` e par final do CTA de `SellModal.jsx`. |
| *(Literal recorrente)* Laranja Alerta / Onboarding | `#FF8A00` · `rgb(255 138 0)` | **Recorrente (`7` usos hex + `13` `rgba(255,138,0,…)`).** Destaques, bordas de validação e CTA do `ModalFalencia` e modais tutoriais em `notificação.jsx`. |
| `--accent-kpi` / `accent-kpi` | `#C87AFF` · `rgb(200 122 255)` | **Ativo (Fase 1 Lote 1 — `MercadoGlobal/*`).** Destaque para preços unitários, faturamento líquido e payback em `MercadoGlobal/*`, `AssinstentIA.jsx`, `cardsModal.jsx` e `cardLocalization.jsx`. |
| `--accent-lavender` / `accent-lavender` | `#C79FFF` · `rgb(199 159 255)` | **Ativo (Fase 1 Lote 1 — `interface.jsx`).** Bordas de botões/handles do shell, ticks de eixos Chart.js (`Dashboard.jsx`) e `MERCADO_CONFIG.cor4`. |
| *(Literal recorrente)* Lavanda UI / Power-up | `#8F5ADA` | **Recorrente (`18` usos).** Power-up Nv1, divisores de `inputName.jsx` e `ModalInfo.jsx`. |
| *(Literal recorrente)* Violeta Pipeline | `#7C3AED` / `#A78BFA` | **Recorrente (`CadeiaProdutiva.jsx` e `ListaNegociacao.jsx`).** Identidade de nós de produção no React Flow e indicador lateral de produtos vinculados (`⚡ VINC`). |

#### Paleta Oficial dos 6 Setores Produtivos (Codificação de Domínio)
Centralizada em `apps/web/src/theme/setores.ts` (`SETOR_PALETA`, `SETORES_LISTA`, `getSetorPaleta`) e consumida pelos 15 componentes de catálogo, HUD, cartões, modais, cadeia produtiva, assistente IA e mapa 3D:

| Setor | `cor1` (Fundo Escuro) | `cor2` (Superfície Média) | `cor3` (Cor Principal) | `cor4` (Destaque / Borda) |
| --- | --- | --- | --- | --- |
| **Agricultura** (`agricultura`) | `#003816` | `#1A5E2A` | `#0C9123` | `#4CAF50` |
| **Tecnologia** (`tecnologia`) | `#A64B00` | `#D45A00` | `#FF6F00` | `#FF8C42` |
| **Indústria** (`industria`) | `#1A1A1A` | `#4D4D4D` | `#808080` | `#B3B3B3` |
| **Comércio** (`comercio`) | `#660000` | `#A31919` | `#E60000` | `#FF4D4D` |
| **Imobiliário** (`imobiliario`) | `#000066` | `#1A1A8C` | `#3333CC` | `#6666FF` |
| **Energia** (`energia`) | `#665200` | `#A37F19` | `#E6B800` | `#FFD966` |

### 2.3 Cores Neutras e Superfícies (Background, Surface, Cards, Modais)

| Nome / Token | Código Hex / RGB / HSL | Onde / Como é usada |
| --- | --- | --- |
| `--surface-base` / `surface-base` | `#120826` · `rgb(18 8 38)` | **Provisionado (`index.css` + `tailwind.config.js`, 0 usos diretos).** Superfície base planejada da aplicação. |
| `--surface-panel` / `surface-panel` | `#350973` · `rgb(53 9 115)` | **Ativo (Fase 1 Lote 1).** Superfície de painéis, topbar e modais padrão. |
| `--surface-card` / `surface-card` | `#221343` · `rgb(34 19 67)` | **Provisionado (`index.css` + `tailwind.config.js`, 0 usos diretos).** Superfície semântica para cartões interativos. |
| `--surface-overlay` / `surface-overlay` | `#0C0822` · `rgb(12 8 34)` | **Provisionado (`index.css` + `tailwind.config.js`, 0 usos diretos).** Base para backdrops translúcidos de modais. |
| `--surface-deep` / `surface-deep` | `#0B0717` · `rgb(11 7 23)` | **Ativo (Fase 1 Lote 1 — `MercadoGlobal.jsx`).** Superfície ultra-escura do shell de Mercado Global. |
| `--surface-modal-dark` / `surface-modal-dark` | `#1A0E2E` · `rgb(26 14 46)` | **Ativo (Fase 1 Lote 1 — `TradeModal.jsx`).** Superfície de modal escuro de negociação. |
| `--surface-header-dark` / `surface-header-dark` | `#2A1450` · `rgb(42 20 80)` | **Ativo (Fase 1 Lote 1 — `MercadoGlobal.jsx`).** Base do gradiente do header do Mercado Global. |
| `bg-gray-900` | `#111827` · `rgb(17 24 39)` | **Ativo (`App.jsx:71`, `interface.jsx:79`).** Fundo do container raiz de viewport e *fallback* do `<Suspense>` enquanto o canvas 3D carrega. |
| *(Inline)* Glass Sidebars | `rgba(30, 8, 60, 0.55)` / `rgba(20, 6, 50, 0.65)` | **Ativo (`interface.jsx:206, 285`).** Fundos translúcidos com `blur(16px)` das sidebars esquerda (`Buy`) e direita (`SidebarFinancas`). |
| *(Inline)* Outras Superfícies Ultra-Escuras | `#1A0538` / `#1A053D` | **Ativo.** `#1A0538/90` (pill `BackendSyncBridge.tsx`), `#1A053D` (base escura de `SellModal.jsx` e `ModalFalencia`). |
| *(Inline)* Superfícies React Flow | `#07041A` / `#0F0B2A` / `#160E38` | **Ativo (`CadeiaProdutiva.jsx:40`).** Paleta `C.bg`, `C.bg2`, `C.bg3` do canvas e painéis laterais de pipelines. |
| `bg-white/5` · `bg-white/10` · `bg-white/20` | `rgba(255, 255, 255, 0.05..0.20)` | **Ativo (`51` usos Tailwind + centenas de `rgba(255,255,255,.04..08)` inline).** Superfície padrão de cards translúcidos (`ProductionCard`, `SellModal`, `StorageInterface`, tabs inativas). |
| `bg-black/20` · `bg-black/30` | `rgba(0, 0, 0, 0.20..0.30)` | **Ativo (`20` usos Tailwind + inline).** Sub-caixas rebaixadas (áreas de input/output dentro de cards, seções de accordion em `SidebarFinancas.jsx`). |
| `bg-white` / `#FFFFFF` | `#FFFFFF` · `rgb(255 255 255)` | **Ativo (`32` usos `bg-white`).** Pills de alto contraste na topbar (`day.jsx`, `Informations.jsx`, `Info.jsx`), tooltips `react-tooltip`, tabs selecionadas (`HubManagement`, `GerenciamentoHub`) e modais bancários claros em `BankInterface.jsx` (`bg-white`, `bg-gray-50`, `bg-gray-100`, `bg-gray-200`). |

### 2.4 Cores de Texto (Principal, Secundário, Muted, Disabled)

| Nome / Token | Código Hex / RGB / HSL | Onde / Como é usada |
| --- | --- | --- |
| `--text-primary` / `fg` | `#FFFFFF` · `rgb(255 255 255)` | **Provisionado (`fg`: 0 usos) / Ativo (`text-white`: 270 usos em 42 arquivos + `#fff`/`#FFFFFF`: 156 usos).** Cor de texto primária em toda a interface escura. |
| `--text-muted` / `fg-muted` | `#C4BEE6` · `rgb(196 190 230)` | **Provisionado (`fg-muted`: 0 usos).** Lavanda suave definida em `:root` para textos secundários. |
| *(Literal)* Texto Lavanda Pipeline | `#E8E4FF` / `rgba(232, 228, 255, 0.45)` | **Ativo (`CadeiaProdutiva.jsx:42`).** Texto primário (`C.text`) e secundário (`C.muted`) do editor de cadeia produtiva. |
| `text-white/70` · `text-white/60` · `text-white/50` | `rgba(255, 255, 255, 0.50..0.70)` | **Ativo (`40` usos Tailwind + inline).** Subtítulos, descrições operacionais e abas inativas. |
| `text-white/40` · `text-white/30` · `text-white/20` | `rgba(255, 255, 255, 0.20..0.40)` | **Ativo (`67` usos Tailwind + inline).** Micro-labels uppercase, placeholders, contadores auxiliares, rodapés e estados desabilitados (`text-white/20`). |
| `text-[#350973]` | `#350973` · `rgb(53 9 115)` | **Ativo (`7` usos Tailwind + `14` inline).** Texto primário escuro sobre superfícies brancas (pills de Dia, Saldo, Tooltips e abas ativas). |
| `text-gray-800` / `text-gray-700` / `text-gray-600` / `text-gray-500` | `#1F2937` / `#374151` / `#4B5563` / `#6B7280` | **Ativo (`98` usos combinados, concentrados em `BankInterface.jsx`).** Hierarquia textual dos sub-modais e telas bancárias de fundo claro. |
| `--state-locked` / `state-locked` | `#8C86AA` · `rgb(140 134 170)` | **Provisionado (`index.css` + `tailwind.config.js`, 0 usos diretos).** Cor neutra para itens bloqueados. |

### 2.5 Cores de Borda e Divisores

| Nome / Token | Código Hex / RGB / HSL | Onde / Como é usada |
| --- | --- | --- |
| `--border-subtle` / `border-subtle` | `255 255 255` *(RGB base)* | **Ativo (Fase 1 Lote 1).** Exposto em `tailwind.config.js` (`borderColor.subtle`) e usado em `interface.jsx`, `MercadoGlobal.jsx` e `index.css` com canal alpha (`/0.05`, `/0.1`, `/0.15`). |
| `border-white/10` | `rgba(255, 255, 255, 0.10)` | **Ativo (`34` usos Tailwind em 19 arquivos + inline `rgba(255,255,255,.07..12)`).** Borda estrutural padrão de cards, painéis, inputs e divisores horizontais. |
| `border-white/5` · `border-white/20` | `rgba(255, 255, 255, 0.05)` / `0.20` | **Ativo (`19` usos cada).** `white/5` para sub-containers internos (`ProductionCard`); `white/20` para badges flutuantes e painéis com `backdrop-blur-xl` (`HubManagement`). |
| *(Inline)* Divisores Roxos do Shell | `rgba(147, 76, 255, 0.20..0.30)` / `rgba(199, 159, 255, 0.35..0.40)` | **Ativo (`interface.jsx:113, 151, 209, 229, 288`).** Bordas da topbar, sidebars retráteis e botões ativos do cabeçalho. |
| `border-laranja/20` · `border-laranja/30` · `border-[#F27405]` | `rgba(242, 116, 5, 0.20..1.0)` | **Ativo (`9` usos).** Contorno de modais de destaque (`SellModal.jsx`, `ModalPerson.jsx`, `notificação.jsx`) e badge de posse em `buy.jsx`. |
| `border-roxo` · `border-[#350973]` · `border-purple-400/30` | `#6411D9` / `#350973` / `rgba(192, 132, 252, 0.30)` | **Ativo.** `border-roxo` em `ModalAlert.jsx`; `border-[#350973]` em tooltips e `Dashboard.jsx`; `border-purple-400/30` em `BackendSyncBridge.tsx`. |

### 2.6 Cores Semânticas / Feedback (Success, Warning, Error, Info & Macroeconomia)

| Nome / Token | Código Hex / RGB / HSL | Onde / Como é usada |
| --- | --- | --- |
| `--state-active` / `state-active` | `#34C778` · `rgb(52 199 120)` | **Provisionado (`index.css` + `tailwind.config.js`, 0 usos via classe).** Token para indicador de estado ativo. |
| `--money-positive` / `money-pos` | `#7AFF9A` · `rgb(122 255 154)` | **Ativo (recalibrado na Fase 1 — Opção A, antes `#34C778`).** Lucro positivo, ROI ≥ 10%, venda no `MercadoGlobal` e barra de capacidade saudável (`Dashboard.jsx`). |
| `--money-negative` / `money-neg` | `#FF6B6B` · `rgb(255 107 107)` | **Ativo (recalibrado na Fase 1 — Opção A, antes `#EF5350`).** Prejuízo, alertas de capacidade crítica e retorno negativo (`MercadoGlobal/*`). |
| `--money-negative-soft` / `money-neg-soft` | `#FF9090` · `rgb(255 144 144)` | **Ativo (Fase 1 Lote 1).** Custo, erro de API suave e badge ROI negativo (`MercadoGlobal/*`, `Dashboard.jsx`). |
| `--signal-info` / `signal-info` | `#7AC8FF` · `rgb(122 200 255)` | **Ativo (Fase 1 Lote 1).** Ordens de compra (`lado === 'buy'`), saldo suficiente e filtro "Com estoque" (`MercadoGlobal/*`). |
| `--signal-warning` / `signal-warning` | `#FFD700` · `rgb(255 215 0)` | **Ativo (Fase 1 Lote 1).** Prazo de liquidação **10 dias** (`TradeModal.jsx`), ocupação 70–89% e ROI neutro (`Dashboard.jsx`). |
| `--state-danger` / `state-danger` | `#FF0000` · `rgb(255 0 0)` | **Ativo (Fase 1 Lote 1).** Ação destrutiva crítica (botão de falência em `interface.jsx`) e estado macro `recessão` (`Dashboard.jsx`). |
| **Success (Outros literais remanescentes)** | `#34D399` (`12` usos) · `#10B981` (`34` usos hex/rgba) · `green-400` / `emerald-400` / `emerald-500` | Status "Ativo" (`BuildingCard.jsx`), saúde de estoque e status `API online` (`BackendSyncBridge.tsx`). |
| **Warning (Outros literais remanescentes)** | `#FFD966` (`28` usos) · `#F59E0B` (`15` usos hex/rgba) · `yellow-400` / `amber-500` | Alertas de armazenamento e status `API offline` (`bg-amber-500`). |
| **Error / Danger (Outros literais remanescentes)** | `#FF4D4D` (`30` usos) · `#EF4444` (`44` usos hex/rgba) · `#F52623` (`4` usos) · `red-300..700` | Gargalos, ocupação ≥ `90%` em `Dashboard.jsx`, falta de insumos/saldo e banners de erro de API. |
| **Info (Outros literais remanescentes)** | `#60A5FA` (`12` usos hex/rgba) · `#3B82F6` (`3` usos) | Indicadores de previsão de produção (`StorageInterface.jsx`). |
| **Ciclos Macroeconômicos (`ECO_CONFIG`)** | Recessão `#FF0000` (dot `#FF6666`) · Declínio `#FF6B00` (dot `#FFAA55`) · Estável `#EEAD2D` (dot `#FFE08A`) · Progressiva `#7BC142` (dot `#B8E06A`) · Aquecida `#00843D` (dot `#4DD890`) | **Ativo (`SidebarFinancas.jsx:52-61`, `EconomyGlobal.jsx`).** Semáforo oficial de 5 estágios do ciclo econômico global e setorial. |

### 2.7 Gradientes Utilizados

| Contexto | Sintaxe CSS / Tailwind Completa | Onde é aplicado |
| --- | --- | --- |
| **Topbar Global** | `linear-gradient(180deg, rgba(53,9,115,0.97) 0%, rgba(53,9,115,0.85) 100%)` | `interface.jsx:111` |
| **Painel Central (Shell)** | `linear-gradient(to bottom, #6411D9, #350973)` | `interface.jsx:264` |
| **Botões & Handles do Shell** | `linear-gradient(135deg, #4C14A9, #6411D9)` | `interface.jsx:150, 171, 228, 306`, `Dashboard.jsx:1191`, `MapWorld.jsx` |
| **Header Mercado Global** | `linear-gradient(135deg, #2a1450 0%, #6A00FF 100%)` | `MercadoGlobal/MercadoGlobal.jsx:64` |
| **Superfície Modais Escuros** | `bg-gradient-to-br from-[#350973] to-[#1a053d]` / `linear-gradient(160deg, #350973, #1a053d)` | `SellModal.jsx:214`, `notificação.jsx:35` (`ModalFalencia`) |
| **Superfície Onboarding** | `linear-gradient(160deg, #0d0a1f 0%, #120829 50%, #0a0718 100%)` | `inputName.jsx:301` |
| **Superfície Centro de Logística** | `linear-gradient(180deg, #0d001f 0%, #060010 100%)` | `StorageInterface.jsx:72` |
| **CTA Laranja Principal** | `bg-gradient-to-r from-laranja to-[#E56100]` / `linear-gradient(135deg, #E56100, #FF8A00)` | `SellModal.jsx:323`, `notificação.jsx:85` |
| **CTA Marca (Roxo → Laranja)** | `linear-gradient(135deg, #6411D9, #F27405)` / `bg-gradient-to-l from-laranja to-roxo` | `inputName.jsx:375` (submit), `ModalExcesso.jsx:59` (barra divisora) |
| **Cards Operacionais por Setor** | `linear-gradient(135deg, ${setorInfo.cor1} 0%, ${setorInfo.cor4} 100%)` (card) e `linear-gradient(135deg, ${setorInfo.cor3} 0%, ${setorInfo.cor1} 100%)` (ícone) | `BuildingCard.jsx:42, 49`, `BuildSellCard.jsx`, `Dashboard.jsx:1152` |
| **Card Colecionável (Nível Ouro / Roxo)** | `linear-gradient(135deg, #7a5500 0%, #b8870b 20%, #F27405 40%, #FFD700 60%, #F27405 80%, #7a5500 100%)` e `linear-gradient(135deg, #350973 0%, #6411D9 25%, #8F5ADA 50%, #6411D9 75%, #350973 100%)` | `cardLocalization.jsx`, `cardsModal.jsx` |
| **Botão Multi-Setor Ecossistema** | `linear-gradient(135deg, #4CAF50 0%, #D45A00 25%, #4D4D4D 45%, #A31919 55%, #1A1A8C 75%, #A37F19 100%)` | `Dashboard.jsx:942` |
| **Cartões Bancários (5 Variantes)** | `linear-gradient(45deg\|135deg, ...)`, `radial-gradient(circle at top right, ...)`, `conic-gradient(from 0deg, ...)` + chip `linear-gradient(135deg, #f5c518, #e8a000)` | `SidebarCards.jsx:25-138`, `ModalBank.jsx`, `BankInterface.jsx` |
| **Brilho Ambiental (Pulse)** | `radial-gradient(circle at 50% 50%, rgba(242, 116, 5, 0.2) 0%, transparent 70%)` | `Dashboard.jsx:986` |

---

## 3. Tipografia

### 3.1 Famílias de Fonte e Carregamento

As fontes web são carregadas uma única vez no `<head>` de `apps/web/index.html` via Google Fonts (`display=swap`):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Rajdhani:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
```

| Token / Seletor | Família e Fallbacks | Pesos Carregados | Uso Efetivo no Código |
| --- | --- | --- | --- |
| `font-sans` (`tailwind.config.js`) | `'Inter', system-ui, sans-serif` | `300, 400, 500, 600, 700, 800, 900` | Aplicada automaticamente como fonte padrão do `<body>` pelo Preflight do Tailwind; pesos `800`/`900` reais carregados na **Fase 3** (Opção A) para eliminar *faux bold* em `font-black`/`font-extrabold`. |
| `font-display` (`tailwind.config.js`) | `'Rajdhani', 'Inter', sans-serif` | `500, 600, 700` | **`84` usos via classe `font-display`** (após **Fase 3**; `0` declarações `fontFamily` inline restantes). Como a Google Font `Rajdhani` só existe até o peso `700`, todos os usos em `font-display` foram limitados ao intervalo honesto `500–700`. |
| `font-mono` | Stack monoespaçada padrão do Tailwind | — | **`9` usos** em numeração de cartões de crédito bancários (`BankInterface.jsx`, `ModalBank.jsx` e `SidebarCards.jsx`). |

> **Nota (Fase 3 — 2026-12-26):** As classes legadas `.fonteBold` (`76` usos) e `.fonteLight` (`6` usos) foram migradas para `font-bold` / `font-light` do Tailwind e removidas de `apps/web/src/index.css`. As fontes fantasmas `'Nunito'`, `'serif'` e `'Segoe UI'` manual foram removidas.

### 3.2 Escala Tipográfica Configurada vs. Praticada

#### Escala declarada em `apps/web/tailwind.config.js` (`theme.extend.fontSize`)
O projeto sobrescreve parcialmente a escala padrão do Tailwind (mantendo os defaults do Tailwind v3 para `xs: 0.75rem / 12px` e `lg: 1.125rem / 18px`, que não foram redeclarados):

| Token Tailwind | Valor Configurado | Equivalente (`16px` root) | Frequência (`className`) |
| --- | --- | --- | --- |
| `text-xs` *(default TW)* | `0.75rem` | `12px` | `101` usos (14 arquivos) |
| `text-sm` *(custom)* | `0.8rem` | `12.8px` | `112` usos (16 arquivos) |
| `text-base` | `1rem` | `16px` | `17` usos (6 arquivos) |
| `text-lg` *(default TW)* | `1.125rem` | `18px` | `25` usos (14 arquivos) |
| `text-xl` | `1.25rem` | `20px` | `27` usos (11 arquivos) |
| `text-2xl` *(Major Third 1.25×)* | `1.563rem` | `~25px` | `18` usos (9 arquivos) |
| `text-3xl` | `1.953rem` | `~31.25px` | `20` usos (11 arquivos) |
| `text-4xl` | `2.441rem` | `~39.05px` | `6` usos (3 arquivos) |
| `text-5xl` | `3.052rem` | `~48.8px` | `1` uso (`1` arquivo) |
| `text-6xl` | `3.125rem` | `50px` | `0` usos |

#### Hierarquia Semântica Encontrada nos Componentes (`h1`–`caption`)

| Papel Tipográfico | Tamanhos Predominantes | Pesos & Estilo | Exemplos Reais |
| --- | --- | --- | --- |
| **Display / Hero KPI** | `36px`–`40px` (`text-4xl`, `text-[40px]`, `fontSize: 38`) | `700`–`900` (`fonteBold`, `font-black`, `font-extrabold`) | Títulos de modais de licenças (`Dashboard.jsx:874`), título de `SellModal.jsx:223`, score de saúde em `AssinstentIA.jsx:427`, total de venda (`text-4xl font-black`). |
| **Título de Modal / Empresa (`h1`)** | `28px`–`32px` (`text-3xl`, `text-[30px]`, `fontSize: 32`) | `700`–`900` | Nome da empresa na topbar (`Informations.jsx:40`), cabeçalho de `ModalAlert.jsx:33`, `ModalExcesso.jsx:55`, `NewStage.jsx`, `inputName.jsx:319`. |
| **Título de Painel / Valor Principal (`h2`)** | `18px`–`25px` (`text-xl`, `text-2xl`, `text-[20px]`, `fontSize: 18..22`) | `700`–`900` | Saldo e Dia no HUD (`text-[20px] fonteBold`), header do `MercadoGlobal.jsx` (`fontSize: 18, fontWeight: 800`), subtítulos de modais. |
| **Título de Card / Seção (`h3`)** | `13px`–`16px` (`text-sm`, `text-base`, `fontSize: 13..15`) | `700`–`900` | Nome do edifício em `BuildingCard.jsx` (`text-sm font-bold`), título de receita em `ProductionCard.jsx` (`text-base font-black uppercase`), header do `StorageInterface.jsx` (`fontSize: 13, fontWeight: 900`). |
| **Corpo de Texto & Tabelas (`body`)** | `11px`–`14px` (`text-xs`, `text-sm`, `fontSize: 11..13`) | `300`–`700` | Linhas de negociação do `MercadoGlobal` (`11px`–`12px`), tooltips (`14px`, peso `600`), textos explicativos (`13px`, `lineHeight: 1.55–1.65`). |
| **Micro-Labels, Captions & Badges** | **`10px`–`11px`** (piso mínimo obrigatório ≥ `10px` aplicado na **Fase 3**) | `600`–`700` + `uppercase` | Rótulos de métricas, cabeçalhos de tabela, tags de setor/status e mini-atributos de cartões colecionáveis (`0` ocorrências abaixo de `10px` após Fase 3). |

### 3.3 Pesos, Alturas de Linha, Espaçamento entre Letras e Números

- **Pesos (`font-weight`):** Forte predominância de pesos altos para legibilidade sobre fundos escuros e translúcidos — Tailwind `font-bold` (`700`: `164` usos), `font-semibold` (`600`: `65` usos), `font-black` (`900`: `59` usos), `font-medium` (`500`: `47` usos), `font-light` (`300`: `10` usos); inline `700` (`284` usos), `800` (`86` usos), `600` (`41` usos) e `900` (`25` usos).
- **Altura de linha (`line-height`):**
  - Valores numéricos compactos e badges: `leading-none` / `lineHeight: 1` (`10` usos Tailwind + displays em `Rajdhani`).
  - Títulos de cards truncados: `leading-tight` (`1.25`).
  - Parágrafos descritivos e alertas: `leading-relaxed` (`1.625`) ou inline `1.55`–`1.65` (`SellModal.jsx`, `AssinstentIA.jsx`, `ModalFalencia`).
- **Espaçamento entre letras (`letter-spacing`):**
  - Micro-labels e botões `uppercase`: `tracking-widest` (`0.1em`, `38` usos), `tracking-wider` (`0.05em`, `8` usos), `tracking-[0.2em]` (`8` usos), `tracking-[0.3em]` (`2` usos) e inline `.06em`–`.15em` (`146` ocorrências de `letterSpacing` em `17` arquivos).
  - Grandes cifras e títulos densos: `tracking-tight` (`-0.025em`) e `tracking-tighter` (`-0.05em`, ex.: valor total em `SellModal.jsx:314`).
- **Alinhamento Numérico (`tabular-nums`):** Aplicado em contadores de dia, saldo, preços, depreciação, impostos e parcelas (`37` ocorrências da classe `tabular-nums` em `22` arquivos + `11` ocorrências inline de `fontVariantNumeric: 'tabular-nums'` em `8` arquivos).

---

## 4. Espaçamento, Grid e Layout

### 4.1 Arquitetura do Shell Full-Viewport (`apps/web/src/interface.jsx`)

Diferente de páginas web roláveis convencionais, a aplicação utiliza um **layout fixo de viewport única (`100vw × 100vh`)** com rolagem confinada às áreas internas de cada painel:

```
┌──────────────────────────────────────────────────────────────────────────┐
│ TOPBAR FIXA (height: 64px · padding: 0 12px · z-topbar: 30)          [⛶] │
├───────────────┬──────────────────────────────────────────┬───────────────┤
│ SIDEBAR ESQ.  │  PAINEL CENTRAL FLUTUANTE (z-panel: 10)  │ SIDEBAR DIR.  │
│ (width: 20vw) │  top: 72px · bottom: 8px                 │ (width: 20vw) │
│ z-sidebar: 20 │  left/right: calc(20vw + 8px) ou 8px     │ z-sidebar: 20 │
│               │  borderRadius: 20px                      │               │
│ <Buy />       │  <Dashboard /> ou <PatrimonioInterface/> │ <Sidebar      │
│               ╠═╗ (handle 20×60px)     (handle 20×60px)╔═╣  Financas />  │
├───────────────┴─╨──────────────────────────────────────╨─┴───────────────┤
│ [API Sync Pill]       CANVAS 3D (<MapWorld /> · fixed inset: 0 · z: 0)   │
└──────────────────────────────────────────────────────────────────────────┘
```

- **Canvas 3D (`MapWorld.jsx`):** `position: fixed; inset: 0; zIndex: var(--z-base)`. Permanece interativo quando o usuário recolhe o painel central através do botão **Painel** na topbar (`opacity: 0`, `pointerEvents: 'none'`, `scale(0.97)`).
- **Sidebars Retráteis:** Largura fixa relativa de `20vw` (`0` quando fechadas), ancoradas em `top: 64px; bottom: 0`, com alças verticais centralizadas (`top: 50%`, `20px × 60px`).
- **Containers de Modais (Larguras Máximas):**
  - Diálogos compactos / alertas: `w-[40vw] h-[25vh]` (`ModalAlert.jsx`), `w-[45vw] min-h-[40vh]` (`ModalExcesso.jsx`), `width: 380, maxWidth: '92vw'` (`TradeModal.jsx`), `min(420px, 92%)` (`ModalFalencia`), `min(520px, 90%)` (`inputName.jsx`), `max-w-md w-full` (`BankInterface.jsx`).
  - Modais de catálogo / gestão: `w-[80vw] h-[80vh]` (licenças em `Dashboard.jsx`), `w-[85vw] max-w-[1100px] h-[80vh]` (`SellModal.jsx`), `max-w-6xl` (`BankInterface.jsx` / `ModalInfo.jsx`).

### 4.2 Sistema de Espaçamento e Grids Predominantes

- **Paddings internos de cards e painéis:**
  - Compacto (linhas, badges, chips, seções de sidebar): `p-1.5` (`6px`), `p-2` (`8px`), `p-3` (`12px`, `44` usos) ou inline `8px 11px` / `9px 11px`.
  - Padrão (cards de edifício/imóvel e containers de visão): `p-4` (`16px`, `53` usos), `p-5` (`20px`, `ProductionCard.jsx`), `p-6` (`24px`, `47` usos).
  - Amplo (headers e modais de destaque): `p-8` (`32px`, `10` usos, ex.: `SellModal.jsx`, `HubManagement.jsx` `px-8 py-6`) e `44px 40px 40px` (`inputName.jsx`).
- **Gaps de Flex/Grid:** `gap-2` (`8px`, `57` usos — o mais frequente), `gap-3` (`12px`, `48` usos), `gap-4` (`16px`, `23` usos), `gap-1` (`4px`, `20` usos), `gap-6` (`24px`, `14` usos) e `space-y-4` (`17` usos).
- **Margens entre elementos:** `mb-1` (`44` usos), `mb-4` (`40` usos), `mb-2` (`34` usos), `mb-6` (`34` usos), `mt-1` (`22` usos) e `mt-4` (`20` usos).
- **Padrões de CSS Grid:**
  - Auto-fill de cartões colecionáveis (`Dashboard.jsx:1163`): `grid-cols-[repeat(auto-fill,minmax(220px,1fr))]` com `gap-y-[20px]`.
  - Hub de Produção / Vendas (`HubManagement.jsx:144`, `HubSell.jsx`): `grid-cols-1 xl:grid-cols-2 gap-4`.
  - Split-view de exploração (`MercadoGlobal.jsx:97`): `gridTemplateColumns: '1.2fr 1fr'`, `gap: 14`.
  - Tabela virtualizada em grid (`ListaNegociacao.jsx:97`): `gridTemplateColumns: '1fr 100px 80px 130px'`, `gap: 8`.

### 4.3 Escala Oficial de Empilhamento (`z-index`)

Definida em `:root` (`apps/web/src/index.css:19-27`) e mapeada em `apps/web/tailwind.config.js:50-60`:

| Variável CSS | Classe Tailwind | Valor | Camada / Uso no Projeto |
| --- | --- | --- | --- |
| `--z-base` | `z-base` | `0` | Canvas 3D `<MapWorld />` (`interface.jsx:81`). |
| `--z-panel` | `z-panel` | `10` | Painel central (`interface.jsx:256`) e botões internos sobrepostos em modais (`ModalAlert`, `ModalInfo`, `licenseButton`). |
| `--z-sidebar` | `z-sidebar` | `20` | Sidebars retráteis esquerda/direita e seus *handles* (`interface.jsx:197, 227, 276, 305`). |
| `--z-topbar` | `z-topbar` | `30` | Topbar fixa (`interface.jsx:106`), botão de Tela Cheia (`App.jsx:79`) e pill `BackendSyncBridge.tsx:133`. |
| `--z-modal-backdrop` | `z-modalBackdrop` | `40` | Backdrops escuros de modais (`ModalAlert`, `ModalInfo`, `ModalPerson`, `Offers`, `notificação.jsx`). |
| `--z-modal` | `z-modal` | `50` | Containers de diálogo modal (`18` usos via classe + `4` via `var(--z-modal)`). |
| `--z-popover` | `z-popover` | `60` | Sub-camadas sobre modais (`ModalBank.jsx`, `RaffledBuildings.jsx`). |
| `--z-tooltip` | `z-tooltip` | `70` | Tooltips em portal/inline via `zIndex: "var(--z-tooltip)"` (`BankModel`, `Dashboard`, `EconomyGlobal`, `TaxesYear`, `cardLocalization`, `cardsModal`). |
| `--z-toast` | `z-toast` | `80` | Reservado para notificações toast (`0` usos atuais). |

### 4.4 Breakpoints de Responsividade

Nenhum breakpoint customizado é sobrescrito em `tailwind.config.js`; vigoram os **breakpoints padrão do Tailwind CSS v3**:
- `sm`: `640px` · `md`: `768px` · `lg`: `1024px` · `xl`: `1280px` · `2xl`: `1536px`.

Como o jogo opera primariamente em **desktop landscape**, o uso de prefixos responsivos é pontual (`73` ocorrências totais), concentrado em `buy.jsx` (`w-[90vw] sm:w-[60vw] md:w-[30vw] lg:w-[20vw]`), `HubManagement.jsx` / `HubSell.jsx` (`md:flex-row`, `xl:grid-cols-2`, `hidden sm:inline`) e `licenseButton.jsx`. Em modais modernos, a adaptação ocorre via funções CSS fluidas (`min(520px, 90%)`, `min(420px, 92%)`, `maxWidth: '92vw'`).

---

## 5. Bordas, Sombras e Efeitos Visuais

### 5.1 Raios de Borda (`border-radius`)

`tailwind.config.js` mantém a escala padrão do Tailwind, mas o código combina classes padrão e valores arbitrários recorrentes:

| Categoria de Elemento | Classes / Valores Aplicados | Equivalente em Pixels |
| --- | --- | --- |
| **Badges internos e micro-barras** | `rounded`, `rounded-[5px]`, `rounded-[6px]` / `borderRadius: 4..6` | `4px` – `6px` |
| **Inputs, selects, botões compactos e tooltips** | `rounded-lg` (`97` usos), `rounded-[10px]` (`91` usos), `borderRadius: 8` (`88` usos) | `8px` – `10px` |
| **Sub-painéis, accordions e miniaturas** | `rounded-xl` (`65` usos), `borderRadius: 12` (`29` usos), `borderRadius: 14` (`16` usos) | `12px` – `14px` |
| **Cards principais, shell central e modais padrão** | `rounded-2xl` (`33` usos / `16px`), `rounded-[20px]` (`62` usos), `rounded-[1.5rem]` (`24px`, `ProductionCard`) | `16px` – `24px` |
| **Cartões de crédito e modais hero** | `rounded-3xl` (`18` usos / `24px`), `rounded-[32px]` (`SellModal.jsx`) | `24px` – `32px` |
| **Pills, indicadores de status e CTAs arredondados** | `rounded-full` (`67` usos), `rounded-[40px]` (`ModalAlert`, `ModalExcesso`), `borderRadius: 99` (`16` usos) | `40px` – `9999px` |

### 5.2 Espessuras e Estilos de Borda

- **Padrão estrutural (`1px solid`):** `border` (`98` usos) combinado com `border-white/10`, `border-white/5` ou `border-white/20` para delimitar elevação sobre fundos escuros.
- **Destaque e foco (`2px`–`4px solid`):** `border-2` / `border-[2px]` (`23` usos) em modais de alerta (`border-roxo`), contadores de posse (`border-[#F27405]`) e miniaturas de setor; `border-4` (`10` usos) em ornamentos geométricos de cartões bancários.
- **Indicador de vínculo lateral (`3px solid`):** `borderLeft: '3px solid #7c3aed'` nas linhas vinculadas de `ListaNegociacao.jsx:114`.
- **Tracejado (`dashed`):** `border-dashed` (`2` usos) para slots vazios ou áreas de encaixe.

### 5.3 Sombras (`box-shadow`) e Glows

- **Token oficial (`tailwind.config.js`):**
  - `shadow-overlay`: `0 8px 24px rgb(0 0 0 / 0.40)` *(provisionado, `0` usos diretos via classe)*.
- **Classe utilitária ativa em `apps/web/src/index.css`:**
  - `.sombra` (`7` usos nos chips de cabeçalho da carteira em `Dashboard.jsx`): `0 2px 5px rgba(60, 64, 67, 0.1), 0 1px 3px rgba(60, 64, 67, 0.08)`.
- **Utilitários Tailwind recorrentes:** `shadow-lg` (`55` usos), `shadow-2xl` (`25` usos), `shadow-xl` (`12` usos), `shadow-md` (`9` usos), `shadow-inner` (`4` usos), `drop-shadow-sm` (`5` usos) e `drop-shadow-md` (`3` usos em PNGs de edifícios).
- **Sombras profundas de shell e modais (inline/arbitrárias):**
  - Topbar: `0 2px 20px rgba(0,0,0,0.5)` (`interface.jsx:114`).
  - Painel central: `0 8px 40px rgba(0,0,0,0.6)` (`interface.jsx:265`).
  - Modais dramáticos: `shadow-[0_40px_100px_rgba(0,0,0,0.8)]` (`SellModal.jsx:214`) e `0 0 0 1px rgba(143,90,218,0.15), 0 30px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(143,90,218,0.2)` (`inputName.jsx:305`).
- **Glows semânticos e setoriais:**
  - Barras de progresso e dots de status: `boxShadow: 0 0 5px ${dot}` (`SidebarFinancas.jsx`) e `0 0 8px ${corBarra}88` (`Dashboard.jsx`).
  - Seleção de cartão bancário: `0 0 0 3px #fff, 0 8px 32px ${cartao.cor2}88` (`SidebarCards.jsx:27`).
  - Seleção/hover no mapa 3D: `0 0 9px rgba(100,17,217,0.35)` e `0 0 16px rgba(242,116,5,0.38)` (`MapWorld.jsx`).
  - CTA laranja elevado: `shadow-[0_20px_40px_rgba(229,97,0,0.2)]` (`SellModal.jsx:323`).

### 5.4 Desfoque (`backdrop-filter` / Glassmorphism) e Overlays

- **Camadas de desfoque do Shell (`interface.jsx`):**
  - Topbar: `backdropFilter: 'blur(12px)'`.
  - Sidebars esquerda e direita: `backdropFilter: 'blur(16px)'` + `-webkit-backdrop-filter: blur(16px)` sobre fundo roxo translúcido (`0.55` e `0.65` alpha).
- **Componentes internos:** `backdrop-blur-sm` (`14` usos em back/overlays e controles de carrossel), `backdrop-blur-md` (`7` usos em `ProductionCard`, `BackendSyncBridge`), `backdrop-blur-xl` (`7` usos em `HubManagement`, `HubSell`), `blur(20px)` no gráfico de `Dashboard.jsx` e `blur-[120px] opacity-10` como halo ambiental de cor setorial atrás do `SellModal.jsx:208`.
- **Estados de Backdrop de Modal:**
  - Leve: `bg-black/70` (`ModalAlert.jsx`).
  - Padrão: `rgba(0,0,0,0.85)` (`TradeModal.jsx`) e `bg-black/90` (`Dashboard.jsx`, `SellModal.jsx` + `backdrop-blur-sm`).
  - Crítico / Imersivo: `rgba(0,0,0,0.92)` (`ModalFalencia`) e `bg-black/95` (`ModalExcesso.jsx`).

---

## 6. Componentes de UI Padrão

A partir da **Fase 4 (2026-12-26)**, os primitivos atômicos reutilizáveis residem em **`apps/web/src/components/ui/`** (TypeScript strict, 100% baseados em tokens semânticos — `0` `#hex` literais):

| Primitivo | Arquivo | Variantes / Recursos |
| --- | --- | --- |
| `<Button />` | `components/ui/Button.tsx` | `variant`: `cta` (laranja), `shell` (roxo), `contrast` (branco), `ghost`, `destructive`; `size`: `sm`, `md`, `lg`, `icon`; `type="button"` padrão e anel `focus-visible`. |
| `<Modal />` | `components/ui/Modal.tsx` | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, tecla `Escape`, fechamento por backdrop, botão fechar único (`<X />` com `aria-label`), `size`: `sm`, `md`, `lg`, `xl`, slot `footer`. |
| `<Stepper />` | `components/ui/Stepper.tsx` | Unifica os 3 formatos (`size`: `compact`, `md`, `lg`); suporte a `editable`, `onMax`/`maxLabel`, `subLabel`, `tooltipPrefix`, `tabular-nums`, `disabled` nos limites e `aria-label` nos botões `-`/`+`. |
| `<Badge />` | `components/ui/Badge.tsx` | `variant`: `neutral`, `accent`, `purple`, `positive`, `negative`, `warning`, `info`; `size`: `sm` (`10px`) e `md` (`11px`); prop `tabular`. |
| `<Money />` / `formatMoney()` | `components/ui/Money.tsx` | Formatador único em `R$` (`pt-BR`), `tabular-nums`, sinal antes de `R$` (`-R$ 1.250`), normalização de `-0`/`NaN`/`Infinity`, modo `compact` (`K`/`M`/`B`/`T`), `showSign` e `colored`. |

Barrel: `apps/web/src/components/ui/index.ts`. Cobertura de testes: `apps/web/src/__tests__/uiPrimitives.test.tsx` (`11` testes).

### 6.1 Botões

| Variante | Estilo & Classes Característicos | Estados (Hover / Active / Disabled) | Exemplo de Referência |
| --- | --- | --- | --- |
| **Primário CTA (Laranja)** | `bg-laranja text-white fonteBold` com `rounded-[40px]` (modais clássicos), `rounded-[10px]` (HUD `50×50px`) ou `bg-gradient-to-r from-laranja to-[#E56100] rounded-2xl py-5 font-black uppercase tracking-widest` (modais novos). | `hover:bg-[#E56100]`, `hover:scale-105` / `hover:scale-[1.05]`, `active:scale-95`; disabled: `bg-[#ebac75ff]` ou `bg-[#F4CCB6]` + `cursor-not-allowed`. | `ModalAlert.jsx:44`, `SellModal.jsx:323`, `nextDay.jsx`, `business.jsx` |
| **Primário Shell (Roxo)** | `background: linear-gradient(135deg, #4C14A9, #6411D9)`, `border: 1px solid rgba(199,159,255,0.4)`, `borderRadius: 8`, `padding: 6px 10px`, `Rajdhani 11px bold`. | Quando inativo, cai para `rgba(255,255,255,0.1)` com borda `rgba(255,255,255,0.15)`. | `interface.jsx:149-182`, `Dashboard.jsx:1191` |
| **Primário Alto Contraste (Branco)** | `bg-white text-black rounded-2xl py-3 font-bold text-xs uppercase tracking-[0.15em] shadow-lg`. | `hover:bg-white/90`; bloqueado: `bg-white/5 text-white/20 border border-white/5 cursor-not-allowed` exibindo motivo + `<AlertCircle size={14} />`. | `ProductionCard.jsx:237-253` |
| **Negociação Compra / Venda** | Compra: `background: rgba(122,200,255,.2..3)`, `border: 1px solid #7ac8ff`, `color: #7ac8ff`. Venda: `background: rgba(122,255,154,.2..3)`, `border: 1px solid #7aff9a`, `color: #7aff9a`. | Disabled: `opacity: 0.4` quando `qtd > max`, `max === 0` ou `isPending`. | `ListaNegociacao.jsx:183-192`, `TradeModal.jsx:168-176` |
| **Secundário / Ghost / Filtro** | `bg-white/5 border border-white/10 text-white/60 rounded-xl` (ou inline `rgba(255,255,255,.06)`). | `hover:bg-white/10 hover:text-white`; ativo em tabs: `bg-white text-[#350973] shadow-md`. | `HubManagement.jsx:126-131`, `TradeModal.jsx:159-164` |
| **Destrutivo** | `background: #FF0000` (ação de falência na topbar) ou `bg-red-600 text-white rounded-xl font-semibold` (`BankInterface.jsx`). | `hover:bg-red-700` ou `scale(1.08)`; disabled: `bg-gray-300 text-gray-500 cursor-not-allowed`. | `interface.jsx:128-144`, `BankInterface.jsx` |
| **Fechar Modal** | Clássico: `bg-laranja absolute top-[-20px] right-[-20px] w-[40px] h-[40px] rounded-[10px]` com `fechar.png`. Moderno: `<X className="w-8 h-8" />` `text-white/20 hover:text-laranja`. | Clássico: `hover:bg-[#E56100] active:scale-95`. Moderno: `whileHover={{ scale: 1.1, rotate: 90 }}`. | `Dashboard.jsx:864` vs. `SellModal.jsx:227` |

### 6.2 Inputs, Seletores e Formulários

- **Inputs de Busca e Quantidade Escuros (`MercadoGlobal`, `StorageInterface`, `CadeiaProdutiva`):**
  - `background: rgba(0,0,0,.3..35)`, `border: 1px solid rgba(255,255,255,.12..15)`, `borderRadius: 8`, `padding: '8px 12px'` (busca) ou `'10px 14px'` (numérico), `color: '#fff'`, `outline: 'none'`.
- **Input Hero de Onboarding (`inputName.jsx:357-370`):**
  - `height: 52px`, `borderRadius: 12px`, `padding: '0 18px'`, `background: rgba(100,17,217,0.12)`, `border: 1px solid rgba(100,17,217,0.35)`, `fontSize: 17`, `fontWeight: 600`.
- **Input com Validação Crítica (`ModalFalencia` em `notificação.jsx:60-74`):**
  - Alterna borda e texto dinamicamente de `rgba(255,138,0,0.25)` / `#fff` para `#FF8A00` ao digitar exatamente `"FALÊNCIA"`.
- **Steppers de Quantidade (`-` / valor / `+`):**
  1. *Compacto (`buy.jsx` — `SeletorQuantidade`):* botões `w-6 h-6 sm:w-7 sm:h-7 bg-[#6411D9] hover:bg-[#834EDB] rounded-[5px]` ladeando visor `bg-[#350973]`.
  2. *Card de Produção (`ProductionCard.jsx:199-228`):* barra `bg-black/30 rounded-2xl p-2 border border-white/5`, botões `<Minus size={18} />` / `<Plus size={18} />`, `<input type="number" className="bg-transparent text-white font-black text-2xl text-center w-20" />` e atalho `Máximo: {maximo}`.
  3. *Modal de Venda (`SellModal.jsx:286-307`):* container `bg-[#1a053d] border border-white/10 rounded-2xl p-2` com botões `w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10`.
- **Select Nativo (`ListaNegociacao.jsx:177-181`):** `background: rgba(0,0,0,.3)`, `border: 1px solid rgba(255,255,255,.12)`, `borderRadius: 8`, `padding: '8px 12px'`, `fontSize: 11`, `fontWeight: 600`.

### 6.3 Cards e Containers

1. **Card Compacto de Imóvel Base (`buy.jsx` — `CardImovelCompacto`):** `bg-[#290064] rounded-[20px] p-4 shadow-xl`, cabeçalho bipartido com título em `bg-[#F27405] rounded-[5px]` e contador de posse em `bg-[#6411D9] border-2 border-[#F27405] rounded-[10px]`, seletor de quantidade e botão de compra com suporte a atalhos de teclado.
2. **Card Colecionável 3D Flip (`cardLocalization.jsx`, `cardsModal.jsx`):** dimensões fixas `w-[220px] h-[320px] rounded-[20px]`, `transformStyle: "preserve-3d"`, rotação `rotateY: 180deg` entre frente (imagem do edifício, custo/faturamento, badge de categoria no canto inferior direito `rounded-tl-2xl rounded-br-2xl` com `blur(4px)`) e verso (sinergias e power-ups Nv1/Nv2/Nv3), com moldura metálica dourada ou roxa conforme o nível.
3. **Card Operacional de Hub (`BuildingCard.jsx`, `BuildSellCard.jsx`):** `p-3 rounded-2xl shadow-lg border border-white/10 hover:scale-[1.02]`, fundo em gradiente setorial `cor1 → cor4`, miniatura `72×72px rounded-xl` com badge circular `×N` (`bg-black/80`), indicador `Ativo`/`Ocioso` e resumo visual de insumos/produtos.
4. **Card Glassmórfico de Receita/Venda (`ProductionCard.jsx`, `SellCard.jsx`):** `p-5 bg-white/5 border border-white/10 rounded-[1.5rem] backdrop-blur-md`, sub-blocos `Entrada` e `Saída` (`bg-black/20 rounded-xl p-3 border border-white/5`) separados por `<ArrowRight size={14} />`.
5. **Cartões de Crédito Corporativos (`SidebarCards.jsx`, `ModalBank.jsx`, `BankInterface.jsx`):** `280×160px` (sidebar/modal) ou `350×200px` (interface do banco), `rounded-2xl`/`rounded-3xl`, 5 variantes geométricas parametrizadas pelas 4 cores de cada banco (`cor1`–`cor4`), chip metálico dourado e tipografia `font-mono tracking-widest`.
6. **Seções Colapsáveis de Sidebar (`SidebarFinancas.jsx`, `SideInformations.jsx` — `Section`):** `background: rgba(0,0,0,.22)`, `border: 1px solid rgba(255,255,255,.07)`, `borderRadius: 12`, cabeçalho clicável com dot luminoso (`7×7px`), título `9px uppercase` (`letterSpacing: .14em`), badge pill opcional e `<ChevronDown size={11} />` rotacionando `180deg`.

### 6.4 Badges, HUD, Tooltips, Modais e Navegação

- **Pills do HUD Superior (`Informations.jsx`, `day.jsx`, `TaxesYear.jsx`, `EconomyGlobal.jsx`):** blocos `bg-white text-[#350973] min-h-[50px] rounded-[10px]` com valores `tabular-nums`, acompanhados por botões de ação quadrados `h-[50px] aspect-square rounded-[10px]` (`NextDay`, `PayTexes`, `Business`, `InfoPage`, `RaffledBuildings`, `LicenceModalBusiness`).
- **Pill de Status do Backend (`BackendSyncBridge.tsx`):** `fixed bottom-2 left-2 z-topbar rounded-lg border border-purple-400/30 bg-[#1a0538]/90 px-2.5 py-1 text-[11px] backdrop-blur-md` com LED semântico (`bg-emerald-500` online, `bg-amber-500` offline, `bg-slate-400` conectando) e ações rápidas `Sync` / `Novo Jogo`.
- **Badges de Estado e Métrica:**
  - *Status ativo:* dot `w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse` + label `9px uppercase`.
  - *ROI flutuante (`Dashboard.jsx:1166`):* badge posicionado em `top: -8px; right: 10px` com fundo/borda semânticos (`#1a4a1a`/`#7aff9a` para ≥10%, `#2a2a1a`/`#FFD700` para ≥0%, `#4a1a1a`/`#ff9090` para <0%).
  - *Contadores circulares/pills:* `borderRadius: 99`, `fontSize: 8`, `fontWeight: 900`, `padding: '1px 6px'`.
- **Tooltips:**
  - *Padrão `react-tooltip`:* fundo `#FFFFFF`, texto `#350973`, `border: "1px solid #350973"`, `borderRadius: "6px"`, `padding: "6px 10px"`, `fontSize: "14px"`, `fontWeight: "600"`.
  - *Portal customizado (`cardLocalization.jsx`, `cardsModal.jsx`):* `createPortal` no `document.body` com o mesmo esquema visual branco/roxo e `zIndex: "var(--z-tooltip)"`.
- **Modais:** 15 implementações independentes (`ModalAlert`, `ModalExcesso`, `ModalFalencia`, `Notificação`, `SellModal`, `TradeModal`, `ModalBank`, `ModalInfo`, `ModalPerson`, `NewStage`, `Offers`, `Events`, `licenseModal`, `cardsModal`, `inputName`). Cinco componentes usam `createPortal(..., document.body)`, enquanto os demais são montados diretamente na árvore de `interface.jsx` ou do painel ativo com `fixed inset-0`.
- **Navegação:**
  - *Rail Vertical de Setores (`Dashboard.jsx:925-973`):* barra `w-[80px] bg-[#350973] rounded-[12px]` (exibida a partir de `dia >= 270`) dividida em dois grupos de botões `60×60px rounded-[20px]` — setores produtivos + ecossistema no topo; carteira, mercado, assistente IA (`grafico`) e gerenciamento na base. Estado ativo indicado por `ring-1`/`ring-2 ring-white scale-[1.1]`.
  - *Segmented Tabs:* `GerenciamentoHub.jsx` (Produção / Vendas), `HubManagement.jsx` (filtro por setor com ícones Lucide), `MercadoGlobal.jsx` (Explorar / Negociar / Análise), `AssinstentIA.jsx` (6 abas de diagnóstico) e `SidebarCards.jsx` (navegação interna da sidebar).
- **Scrollbars Customizadas (`index.css:156-174`):** classe `.scrollbar-custom` (`38` usos em `16` arquivos) estilizando WebKit com `8px` de largura/altura, `track` `rgba(255,255,255,0.05)` e `thumb` roxo translúcido `rgba(106,0,255,0.5)` (`hover: rgba(147,76,255,0.7)`).

---

## 7. Animações, Transições e Micro-interações

### 7.1 Durações e Curvas de Easing Padrão

| Escopo | Duração & Curva | Propriedades Animadas | Onde Ocorre |
| --- | --- | --- | --- |
| **Micro-interações de UI** | `150ms`–`200ms` (`duration-200`, `all .15s`, `all .2s`) | `background-color`, `color`, `border-color`, `transform` | Tabs do `MercadoGlobal`, `CadeiaProdutiva`, chevrons de accordion (`SidebarFinancas`), botões do HUD. |
| **Layout do Shell (Sidebars e Painel)** | `300ms` + `cubic-bezier(0.4, 0, 0.2, 1)` | `width`, `left`, `right`, `opacity`, `transform` | Abertura e recolhimento das sidebars de `20vw` e ajuste fluido do painel central em `interface.jsx:199, 237, 259, 278`. |
| **Hover / Press de Cards e Botões** | `300ms` (`duration-300`, `ease-in-out`) | `transform` (`hover:scale-105`, `hover:scale-[1.02]`, `active:scale-95`), `box-shadow` | `BuildingCard.jsx`, `ModalAlert.jsx`, `RaffledBuildings.jsx`, `buy.jsx`. |
| **Barras de Progresso e Cartões Bancários** | `400ms`–`500ms` (`width .4s ease`, `width .5s ease-out`, `duration-500`) | `width`, `transform` | Barras de capacidade (`Dashboard.jsx`, `SidebarFinancas.jsx`, `AssinstentIA.jsx`) e hover de cartões em `BankInterface.jsx`. |

### 7.2 Padrões Recorrentes com Framer Motion

- **Entrada e Saída de Modais (`12` arquivos):**
  `initial={{ opacity: 0, scale: 0.8..0.9, y?: 20 }}` → `animate={{ opacity: 1, scale: 1, y: 0 }}` → `exit={{ opacity: 0, scale: 0.8..0.9, y?: 10..20 }}` com `transition={{ duration: 0.3, ease: "easeOut" }}`.
- **Flip 3D de Card (`cardLocalization.jsx:595`, `cardsModal.jsx`):**
  `animate={{ rotateY: flipped ? 180 : 0 }}` com `transition={{ duration: 0.5, ease: "easeInOut" }}` e `style={{ transformStyle: "preserve-3d" }}`.
- **Física de Mola (*Spring*):**
  `transition={{ type: "spring", stiffness: 100, damping: 10 }}` no hover de cartões colecionáveis; `stiffness: 120..200` em `BusinessLicence.jsx` e `RaffledBuildings.jsx`.
- **Stagger de Listas:** `delay: i * 0.05` (`RaffledBuildings.jsx`) e `delay: i * 0.08` (`SidebarCards.jsx`).
- **Gestos em Botões (`motion.button`):** `whileHover={{ scale: 1.02..1.1, rotate?: 90, y?: -2 }}` e `whileTap={{ scale: 0.9..0.98 }}` (`SellModal.jsx`, `ModalInfo.jsx`).

### 7.3 Keyframes CSS e Acessibilidade de Movimento

- **Globais (`apps/web/src/index.css`):**
  - `@keyframes domo-ambient-pulse` (`opacity: 0.3 ↔ 0.6`, ciclo `4s ease-in-out infinite` em `Dashboard.jsx:986`).
  - `@keyframes cardFloat` *(definido em `index.css:176-181`, atualmente sem consumidores)*.
- **Locais via `<style>` inline:**
  - `rainbow-shift` (`filter: hue-rotate(0deg → 360deg)` em `2s infinite`) e `geometric-pulse` (`scale(1) rotate(0deg) ↔ scale(1.1) rotate(5deg)` em `1.5s ease-in-out infinite`) nos cartões bancários (`ModalBank.jsx`, `BankInterface.jsx`).
  - `cardFloatReal` (cartões flutuantes ao fundo da tela inicial em `inputName.jsx`).
  - `fadeUp` (transição de views em `AssinstentIA.jsx`) e `pulso-setor-${setorAtivo}` (`cardsModal.jsx`).
- **Utilitários Tailwind:** `animate-pulse` (`12` usos em LEDs de status ativo), `animate-ping` (`8` usos em indicadores de alerta/evento) e `animate-bounce` (`1` uso).
- **Redução de Movimento (`index.css` + `App.jsx` + `usePrefersReducedMotion.ts` — Fase 6):**
  - CSS: `@media (prefers-reduced-motion: reduce)` reduz durações de animações/transições CSS para `0.01ms`.
  - Framer Motion: `<MotionConfig reducedMotion="user">` na raiz de `apps/web/src/App.jsx` cobre os 17 componentes animados e o `SaleFloatLayer`.
  - Three.js (`MapWorld.jsx`): `usePrefersReducedMotion()` faz snap imediato na câmera contemplativa e spawn, troca pulsos móveis por conectores estáticos, mantém anel de falta de insumo sem piscar e suprime a varredura móvel da virada de dia.
- **Matriz Oficial de Bibliotecas de Animação (Fase 6 — 0 novas dependências):**
  - **Shell / HUD estrutural (`interface.jsx`):** CSS Transitions usando exclusivamente `transform: translate3d(...)` e `opacity` (zero animação de `width`/`left`/`right`).
  - **Micro-interações causais no DOM (`ContemplationHud.tsx`, `SaleFloatLayer.tsx`):** Framer Motion (`^12.4.3`, `transform`/`opacity` apenas).
  - **Mundo 3D (`MapWorld.jsx`, `Buildingmodel.jsx`):** Three.js nativo (`useFrame` sem `setState`, `<instancedMesh>` único para pulsos Bézier produtor→consumidor, `ShaderMaterial` aditivo para varredura de dia, `dpr={[1, 1.5]}`, `<ContactShadows frames={1} />` e geometria hex compartilhada).

---

## 8. Ícones e Assets Visuais

O projeto opera com **quatro fontes distintas de elementos gráficos**, conforme o contexto de interface e domínio:

### 8.1 Ícones Vetoriais de UI (`lucide-react`)
- **Pacote:** `lucide-react ^0.544.0`, consumido diretamente em `25` componentes (`~35` ícones distintos, incluindo `Factory`, `ShoppingBag`, `LayoutDashboard`, `Globe`, `Wheat`, `ShoppingCart`, `Cpu`, `Hammer`, `Zap`, `Home`, `CreditCard`, `DollarSign`, `BadgeDollarSign`, `CircleDollarSign`, `TrendingUp`, `TrendingDown`, `Wallet`, `Calendar`, `Clock`, `Package`, `Box`, `Database`, `Layers`, `Activity`, `ListChecks`, `Search`, `Info`, `AlertTriangle`, `AlertCircle`, `CircleHelp`, `Plus`, `Minus`, `Check`, `X`, `ArrowLeft`, `ArrowRight`, `ChevronDown`, `ChevronLeft`, `ChevronRight`).
- **Tamanhos praticados (`size={...}` ou `w-* h-*`):**
  - Micro-indicadores e accordions: `8px`–`14px` (`SideInformations`, `ManagerPanelInterface`, `StorageInterface`, `ProductionCard`).
  - Navegação, filtros e controles padrão: `15px`–`20px` (`18px` é o tamanho mais frequente, com `18` ocorrências em `HubManagement`, `HubSell`, `ProductionCard`; `20px` em `BankInterface` e `LoanCarousel`).
  - Destaque em cards/headers: `24px`–`32px` (`BankInterface`, `BuildSellCard`, `SellModal`, `LoanCarousel`).
  - Empty states e placeholders: `48px`, `56px` (`MisteryCard`) e `80px` (`HubManagement` / `HubSell` com `opacity-20`).
- **Helpers de domínio (`apps/web/src/components/ui/DomainIcons.tsx` — Fase 5):** `StorageCategoryIcon` (substitui os 4 mapas duplicados de categorias de armazenamento), `BankBadgeIcon` (chaves JSON-safe para bancos em `BankModel.jsx`) e `SectorIcon` (6 setores produtivos), todos renderizados via Lucide com `aria-hidden="true"`.
- **Emojis de chrome zerados (Fase 5 — 2026-12-26):** Todos os `977` emojis fora do catálogo de produtos em `38` arquivos foram substituídos por ícones Lucide (`aria-hidden="true"`) ou texto limpo; emojis permanecem **apenas** no catálogo de produtos (`TablePrice.jsx` e `dadosEstáticos.js`).

### 8.2 SVGs Inline Customizados
- `IconToggle` (`14×14`, `viewBox="0 0 24 24"`, `strokeWidth="2.5"`) e chevrons das alças laterais (`10×10`, `strokeWidth="3"`) em `interface.jsx:32-46, 241, 318`.
- Ícone triangular de avanço (`22×22`) no botão de criação da empresa (`inputName.jsx:380`).
- Ondas vetoriais decorativas (`viewBox="0 0 280 160"`) em `WavePatternsCard` (`SidebarCards.jsx:113`).

### 8.3 Ativos Rasterizados, Modelos 3D e Áudio (`apps/web/public/`)

| Diretório | Total de Arquivos | Formato & Convenção de Uso |
| --- | --- | --- |
| `public/imagens/` | `221` arquivos | `.png` — Ilustrações dos 161 edifícios finais e 53 licenças, resolvidas dinamicamente por nome (`/imagens/${nome}.png`). |
| `public/outrasImagens/` (inclui `setores/`) | `61` arquivos | `.png` — Ícones dos 6 setores (`agricultura.png`, `tecnologia.png`, `comercio.png`, `industria.png`, `imobiliario.png`, `torre-eletrica.png`, `grafico.png`), imóveis base (`terreno.png`, `lojaP.png`, `lojaM.png`, `lojaG.png`) e ícones legados de HUD (`fechar.png`, `tela cheia.png`, `reduzir tela.png`, `proximo.png`, `finish.png`, `martelo.png`, `simbolo-do-dolar.png`, `licença.png`, `back-button.png`, `chefe.png`). |
| `public/models/` e `public/buildings/` | `101` + `2` arquivos | `.glb` — Malhas 3D de edifícios e clusters hexagonais carregadas via `@react-three/drei` (`useGLTF`) em `Buildingmodels.jsx` e `Buildingmodel.jsx`. |
| `public/sounds/` | `15` arquivos | `.mp3` / `.wav` — Feedback sonoro de UI (`openAudio.mp3`, `closeAudio.mp3`, `constructAudio.mp3`, `payTerrainAudio.mp3`, `qtdAudio.mp3`, `alertAudio.mp3`, `changeSectoryAudio.mp3`, `walletOpenAudio.mp3`, `upInterpriseAudio.mp3`, `newEventAudio.mp3`). |

### 8.4 Emojis de Catálogo (Domínio P0)
- Os **240 produtos** do catálogo oficial (`packages/game-engine/src/catalogs/products.data.ts` e `apps/web/src/components/TablePrice.jsx`) utilizam emojis Unicode no campo `icon` como identificador visual rápido em linhas de mercado, receitas de produção, filas, inventário e nós de produto.

---

## 9. Inconsistências e Valores Hardcoded (Auditoria)

A varredura automatizada e manual sobre os `101` arquivos de `apps/web/src/` (apoiada pelo script `.agents/skills/domo-ui-anti-slop/scripts/audit-ui.mjs` e análise estática de AST/regex) identificou os seguintes pontos de divergência entre o sistema de tokens e a implementação atual:

### 9.1 Indicadores Quantitativos Globais (`apps/web/src/`)

| Métrica Auditada | Ocorrências | Concentração Principal |
| --- | --- | --- |
| Cores hexadecimais *hardcoded* fora de arquivos de token | `1.530` (`275` hex distintos) | `BankModel.jsx` (209), `Dashboard.jsx` (189), `AssinstentIA.jsx` (156), `MapWorld.jsx` (130), `cardLocalization.jsx` (79), `cardsModal.jsx` (78) |
| Funções `rgb()` / `rgba()` / `hsl()` inline | `862` | `CadeiaProdutiva.jsx` (157), `AssinstentIA.jsx` (88), `MapWorld.jsx` (84), `cardsModal.jsx` (70), `SideInformations.jsx` (50) |
| Gradientes inline ou com paradas arbitrárias | `254` | `MapWorld.jsx` (31), `cardsModal.jsx` (25), `cardLocalization.jsx` (18), `BankModel.jsx` (17), `Dashboard.jsx` (14) |
| Glows e sombras pesadas (`shadow-xl`, `shadow-2xl`, `shadow-[...]`) | `86` glows / `47` sombras pesadas | `MapWorld.jsx`, `cardsModal.jsx`, `BankInterface.jsx`, `ModalBank.jsx`, `RaffledBuildings.jsx`, `notificação.jsx` |
| `z-index` numérico arbitrário (`z-[N]` ou `zIndex: N`) | `40` (em `10` arquivos) + `32` `z-0/10/20/50` | `cardsModal.jsx` (10), `MapWorld.jsx` (7), `Dashboard.jsx` (6), `CadeiaProdutiva.jsx` (4), `inputName.jsx` (4), `licenseModal.jsx` (4) |
| Emojis no código JSX/JS | `1.319` | `ModalInfo.jsx` (523), `TablePrice.jsx` (253 — catálogo P0), `CadeiaProdutiva.jsx` (188), `AssinstentIA.jsx` (73) |

### 9.3 Evolução — Fase 1 (Lotes 1–3) e Fase 2 (2026-12-26)

Critério único de auditoria: ocorrências de `#hex` (3, 4, 6 e 8 dígitos) em `apps/web/src` excluindo `__tests__/`, `*.test.*`, snapshots e `public/`.

| Métrica | Baseline | Fase 1 (Lote 3) | Após Fase 2 | Delta Total |
| --- | ---: | ---: | ---: | ---: |
| `#hex` em código JS/JSX/TS/TSX | `1.497` (`280` dist.) | `961` (`270` dist.) | **`690`** (`270` dist.) | **`-807`** (`-53,9%`) |
| `#hex` em código CSS (`index.css`) | `2` | `0` | **`0`** | **`-2`** |
| `#hex` em comentários *(separado)* | `46` | `52` | `52` | `+6` (anotações `:root`) |
| `rgba()` / `hsla()` em código JS/TS *(separado)* | `842` | `783` | `783` | **`-59`** |
| `rgba()` / `hsla()` em código CSS *(separado)* | `23` | `2` | `2` | **`-21`** |
| Subconjunto 3D (`MapWorld.jsx` / `Buildingmodel*`) | `133` | `133` | **`115`** | **`-18`** |

**Fase 2 — Paleta de setores centralizada (`src/theme/setores.ts`):**
- `15` consumidores migrados: `AssinstentIA.jsx`, `BuildingCard.jsx`, `BuildSellCard.jsx`, `CadeiaProdutiva.jsx`, `cardLocalization.jsx`, `cardsModal.jsx`, `Dashboard.jsx`, `inputName.jsx`, `licenseModal.jsx`, `licenseNec.jsx`, `ManagerPanelInterface.jsx`, `ManagerSellPanel.jsx`, `MapWorld.jsx`, `ProductionQueueCard.jsx`, `SellModal.jsx`.
- Teste unitário adicionado: `apps/web/src/__tests__/setoresTheme.test.ts` (`4` testes).
- Divergências corrigidas: `Dashboard.jsx` (`agricultura.cor2`: `#4CAF50` → `#1A5E2A`), `licenseNec.jsx` (21 strings com espaços residuais nos hexes de `tecnologia`, `industria`, `comercio`, `imobiliario`, `energia`, além de `grafico` → `brand-electric`) e `licenseButton.jsx` (`cor1: "#360974 "` → `"#360974"`).

**Fase 3 — Tipografia honesta (2026-12-26):**
- **Estratégia de pesos (Opção A aprovada):** `Inter` atualizada em `apps/web/index.html` para `wght@300;400;500;600;700;800;900` (pesos reais, eliminando *faux bold*); `Rajdhani` mantida em `wght@500;600;700` (máximo oficial do Google Fonts) com todos os `800`/`900` ajustados para `700` e `400` → `500` em `BusinessLicence.jsx`.
- **`fontFamily` inline:** `153` → **`0`** (`font-display`: `0` → **`84`** usos; `font-mono`: **`9`** usos; removidos `'Nunito'`, `'serif'`, `'Segoe UI'` manual e `'inherit'`). Bloco morto comentado de `inputName.jsx` (160 linhas) removido.
- **Piso tipográfico ≥ `10px`:** `280` ocorrências sub-`10px` em `26` arquivos → **`0`**.
- **Classes legadas removidas de `index.css`:** `.fonteBold` (`76` → **`0`**, migrado para `font-bold`) e `.fonteLight` (`6` → **`0`**, migrado para `font-light`).
- **Auditoria `#hex` mantida:** `690` em JS/TS e `0` em CSS (nenhum `#hex` novo introduzido).

**Fase 4 — Primitivos de UI (2026-12-26):**
- **Pasta criada:** `apps/web/src/components/ui/` (`Button.tsx`, `Modal.tsx`, `Stepper.tsx`, `Badge.tsx`, `Money.tsx`, `index.ts`) — TypeScript strict, `0` `#hex` literais, `11` testes em `src/__tests__/uiPrimitives.test.tsx`.
- **Migrados:** `ModalAlert.jsx` (`<Modal>` + `<Button>`), `ModalExcesso.jsx` (`<Modal>` + `<Button>` + `<Money>`, corrigindo `$` → `R$`), `buy.jsx` (`<Stepper size="compact">`), `ProductionCard.jsx` (`<Stepper size="md" editable>`), `SellModal.jsx` (`<Stepper size="lg">` + `<Money>` + `aria-label` no fechar).
- **Classes Tailwind inválidas e JIT corrigidos (`0` restantes):** `animate-in`/`fade-in` (`BankInterface`, `ManagerPanelInterface`, `ManagerSellPanel`), `text-shadow-lg` (`BankInterface`, `ModalBank`), `drop-shadow-xs` (`cardLocalization`, `cardsModal`), `bg-grid-white/[0.02]` (`SellModal`), `perspective` solto (`cardLocalization`, `cardsModal`) e ``bg-[${setorAtivo.cor2}]`` + `rounded-[0px]` conflitante (`Dashboard.jsx:964`).
- **Acessibilidade:** `aria-label` e `focus-visible` adicionados em botões só-ícone de `Dashboard.jsx`, `SellModal.jsx`, `BankInterface.jsx`, `cardLocalization.jsx` e `cardsModal.jsx`.
- **Auditoria `#hex`:** `690` → **`687`** em JS/TS (`0` em CSS e `0` em `components/ui/`).
- **Ainda não migrados (para etapas seguintes):** demais modais independentes (`ModalFalencia`/`Notificação`, `TradeModal`, `ModalBank`, `ModalInfo`, `ModalPerson`, `NewStage`, `Offers`, `licenseModal`, `cardsModal`, `inputName`, modais de `Dashboard`/`CadeiaProdutiva`/`cardLocalization`); demais formatadores locais (`formatarNumero` em 7 arquivos, `fmt`, `fmtBRL`, `formatMoney` local, `fmtK`); adoção gradual de `<Button>`/`<Badge>`.

**Fase 5 — Unidade de clima e ícones (2026-12-26):**
- **Tema escuro no módulo bancário e telas claras:** `BankInterface.jsx` (`151` linhas migradas, **preservando os 5 cartões de crédito**), `Office.jsx`, `PatrimonioInterface.jsx`, `ModalBank.jsx` e `LoanCarousel.jsx` migrados para os tokens escuros da Fase 1 (`0` classes `bg-gray-*`/`text-gray-*`/`border-gray-*` restantes nessas telas).
- **Ícones Lucide padronizados:** criado `apps/web/src/components/ui/DomainIcons.tsx` (`StorageCategoryIcon`, `BankBadgeIcon`, `SectorIcon`, cobertos em `uiPrimitives.test.tsx`). Emojis de chrome fora de `TablePrice.jsx`/`dadosEstáticos.js`: `977` → **`0`** (`38` arquivos limpos).
- **`react-tooltip.css` global único:** `9` imports duplicados → **`1`** (somente `apps/web/src/main.jsx`).
- **Deduplicação de `<style>` inline:** os `9` blocos `<style>` repetidos de `@keyframes rainbow-shift` / `geometric-pulse` (`4` em `BankInterface.jsx` + `5` em `ModalBank.jsx`) foram removidos e definidos **1×** em `apps/web/src/index.css`.
- **Auditoria `#hex`:** `687` em JS/TS e `0` em CSS (`#FF8A00` em `notificação.jsx` convertido para `rgb(var(--accent))`).

**Fase 6 — Imersão (2026-12-26):**
- **Fundação & performance 3D (`6.1`):** `dpr={[1, 1.5]}`, `<ContactShadows frames={1} />`, geometrias hexagonais/esfera/anéis compartilhadas, lookups `O(1)` (`hexByKey`/`edificiosById`), `AnimationDemandController`, `DynamicLights` com `ref`s conectados, `usePrefersReducedMotion.ts`, `visualEffectsBus.ts`, `spatialChainFeedback.ts` e `<MotionConfig reducedMotion="user">` em `App.jsx`.
- **Modo Contemplação (`6.2`):** `contemplationMode` em `uiStore.ts`, `ContemplationHud.tsx` (saldo com `data-hud-balance-anchor`, dia, próximo evento, botão `Dia +1` e sair), atalho `C`/`Esc`, botão **Mapa** na topbar, sidebars/topbar migradas para `transform: translate3d(...)` (sem *layout thrashing*) e `CameraRig` panorâmico suave em `MapWorld.jsx`.
- **Feedback espacial (`6.3`):** `ProductionPulseLayer` (1 único `<instancedMesh>` em curvas Bézier produtor → consumidor), dimming reversível em `Buildingmodel.jsx` (`dimmed`), anel de alerta e linha diagnóstica `"Sem insumo: ..."` no `InfoPanel`.
- **Micro-interações causais (`6.4`):** surgimento/upgrade de edifício no hex (`BuildingSpawnEffect`), `SaleFloatLayer.tsx` (chip `+R$ ...` subindo até o saldo após crédito em `SellModal.jsx`/`GameContext.jsx`) e `DayLightSweep` (`ShaderMaterial` aditivo ao avançar o dia).
- **Zero novas dependências** (sem GSAP, sem React Spring).

**Principais pendências para as próximas fases (`687` hex restantes):**
- *Cores dinâmicas de bancos/cartões:* `BankModel.jsx` (`209`).
- *Cena 3D / overlays espaciais:* `MapWorld.jsx` (`115`).
- *Outros componentes (Fase 3 em diante):* `Dashboard.jsx` (gráficos Chart.js/céu), `CadeiaProdutiva.jsx`, `cardsModal.jsx`, `cardLocalization.jsx`, `licenseModal.jsx`, `SidebarFinancas.jsx`, `ModalInfo.jsx`.

### 9.2 Achados Estruturais Detalhados

1. **Tokens Semânticos Definidos, Porém Ainda Sem Consumo Total nos Componentes:**
   - Após o Lote 1 da Fase 1, `surface-panel`, `surface-deep`, `surface-modal-dark`, `surface-header-dark`, `brand-electric`, `brand-shell`, `brand-vivid`, `border-subtle`, `accent`, `accent-hover`, `accent-strong`, `accent-kpi`, `accent-lavender`, `state-danger`, `signal-info`, `signal-warning`, `money-pos`, `money-neg` e `money-neg-soft` passaram a ser consumidos no shell, `MercadoGlobal/*` e `Dashboard.jsx`, mas os demais componentes ainda usam hex literais.
   - `surface-base`, `surface-card`, `surface-overlay`, `fg-muted`, `state-locked`, `state-active`, `roxoEscuro`, `font-sans`, `font-display`, `shadow-overlay` e `z-toast` seguem com `0` usos diretos.

2. **Regras CSS Mortas em `apps/web/src/index.css`:**
   - **Removidas na Fase 1 (Lote 1):** `.largura`, `.altura`, `.box`, `.box2`, `.box3`, `.box4`, `.box5`, `.fonteRegular`, `.linkTexto`, `.navbarHover`, `@keyframes cardFloat` e o bloco comentado legado de `.scrollbar-custom`.

3. **Duplicação e Divergência da Paleta de Setores em ~18 Arquivos:**
   - **Resolvido na Fase 2 (2026-12-26):** Todos os `15` consumidores de `cor1`–`cor4` dos 6 setores agora importam `apps/web/src/theme/setores.ts` (`SETOR_PALETA` / `SETORES_LISTA` / `getSetorPaleta`). Divergências corrigidas: `Dashboard.jsx` (`agricultura.cor2`: `#4CAF50` → `#1A5E2A`), `licenseNec.jsx` (21 hexes com espaços residuais) e `licenseButton.jsx` (`cor1: "#360974 "` → `"#360974"`).
   - Permanecem apenas hexes de 8 dígitos em `Dashboard.jsx` (`#7c7879ff`) e `buy.jsx`/`nextDay.jsx`/`PayTexes.jsx` (`#ebac75ff`).

4. **Inconsistências Tipográficas (Fontes Não Importadas e Pesos Sintéticos):**
   - **Resolvido na Fase 3 (2026-12-26):** `Inter` carrega pesos reais `300–900` e `Rajdhani` (`font-display`) opera apenas nos pesos oficiais `500–700`. Foram zeradas todas as `153` declarações `fontFamily` inline (removendo `'Nunito'`, `'serif'`, `'Segoe UI'` e `'inherit'`), todas as `280` ocorrências `< 10px` em `26` arquivos e as classes legadas `.fonteBold`/`.fonteLight`.

5. **Classes Tailwind Inválidas, Conflitantes ou com Interpolação Dinâmica:**
   - **Resolvido na Fase 4 (2026-12-26):** `animate-in fade-in`, `text-shadow-lg`, `drop-shadow-xs`, `bg-grid-white/[0.02]`, `perspective` solto e ``bg-[${setorAtivo.cor2}]`` + `rounded-[0px]` foram todos corrigidos (`0` ocorrências restantes).
   - **Sobrescrita `className` vs. `style` no mesmo elemento:** permanece para revisão futura em `interface.jsx:129-134` e `Dashboard.jsx:858-860, 893-895`.

6. **Coexistência de Tema Claro Isolado no Módulo Bancário:**
   - **Resolvido na Fase 5 (2026-12-26):** `BankInterface.jsx`, `Office.jsx`, `PatrimonioInterface.jsx`, `ModalBank.jsx` e `LoanCarousel.jsx` foram migrados para superfícies escuras com os tokens da Fase 1, mantendo intactos os 5 designs de cartões de crédito.

7. **Fragmentação de Formatadores Monetários, `<style>` Repetidos e Lacunas de Acessibilidade:**
   - **Formatadores duplicados:** Existem implementações locais independentes de `formatarNumero` (`7` arquivos, variando entre `toFixed(1)` e `toFixed(2)`), `fmt` (`AssinstentIA.jsx`, `CadeiaProdutiva.jsx`), `fmtBRL` (`SidebarFinancas.jsx`), `formatMoney` / `fmtK` (`StorageInterface.jsx`) e chamadas diretas a `toLocaleString()`, além de um prefixo `$` em vez de `R$` em `ModalExcesso.jsx:75`. Três componentes visuais com cifras (`PatrimonioInterface.jsx`, `SalesQueueCard.jsx`, `StorageInterface.jsx`) ainda não aplicam `tabular-nums`.
   - **Injeção duplicada de estilos (Resolvido na Fase 5):** `import "react-tooltip/dist/react-tooltip.css"` agora ocorre uma única vez em `apps/web/src/main.jsx` (`9` duplicatas removidas), e os `9` blocos `<style>` de `rainbow-shift` / `geometric-pulse` foram unificados em `apps/web/src/index.css`.
   - **Emojis em chrome de interface (Resolvido na Fase 5):** todos os `977` emojis fora do catálogo de produtos foram removidos/substituídos por Lucide (`aria-hidden="true"`). Restam apenas os emojis legítimos dos 240 produtos em `TablePrice.jsx` e `dadosEstáticos.js`.
   - **Semântica de diálogo e foco:** Nenhum dos modais ou botões só-ícone de `apps/web/src/` declara `role="dialog"`, `aria-modal="true"`, `aria-label` ou anéis de foco `focus-visible:*` consistentes.
