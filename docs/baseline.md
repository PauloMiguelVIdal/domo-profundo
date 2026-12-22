# Baseline Pré-Migração — Domo Profundo

**Data do registro:** 2026-12-22  
**Commit de referência (`main`):** `b151272` (`adicioando novos componentes e remodelando mercado global`)  
**Branch de migração:** `migration/architecture`

## 1. Inventário Quantitativo no Baseline
- **Arquivos em `src/`:** 134 arquivos (`108.708 linhas` totais).
  - Código morto / comentado / vazio identificado na auditoria: 37+ arquivos (`~42.245 linhas`, ~36,6% de `src/`).
  - Catálogo estático (`src/stores/dadosEstáticos.js`): 27.492 linhas (~1,18 MB).
- **Arquivos em `public/`:** 1.854 arquivos:
  - `public/models/`: 1.533 arquivos (`37,63 MB`) — 101 usados (`7,11 MB`), 1.432 ociosos (`30,51 MB`).
  - `public/imagens/`: 221 arquivos (carregados dinamicamente por nome de edifício/licença).
  - `public/outrasImagens/`: 81 arquivos (20 não referenciados).
  - `public/sounds/`: 16 arquivos (1 não referenciado: `mixkit-gold-coin-prize-1999.wav`).
  - `public/buildings/`: 3 arquivos (1 não referenciado: `building-type-m.glb`).
- **Domínio mapeado:**
  - 6 setores jogáveis, 161 edifícios finais, 4 imóveis base, 53 licenças setoriais, 10 portes empresariais.
  - 240 produtos no catálogo principal (`TablePrice.jsx`), 245 preços base (3 produtos sem preço, 8 órfãos).
  - 48 edifícios produtores (`176` receitas), 14 edifícios comerciais (`38` fórmulas), 88 perfis de armazenamento (`16` categorias físicas).
  - 14 bancos, 39 campanhas, mapa 3D com 271 hexágonos e 220 definições de modelos.

## 2. Estado de Build, Lint e Testes no Baseline
- **`vite build`:** **QUEBRADO** em `9,11s` — `src/components/employees.jsx (3:9): "CentraldeDadosContext" is not exported by "src/centralDeDadosContext.jsx"`.
- **`eslint src --ext js,jsx`:** **2.054 problemas** (`no-unused-vars`, `react/prop-types`, `react-refresh/only-export-components`).
- **Testes automatizados:** `0` arquivos de teste, nenhum framework instalado.
- **TypeScript:** `0` arquivos `.ts/.tsx`.

## 3. Dependências no Baseline (`package.json`)
- React `^18.2.0`, Vite `^5.2.0`, Tailwind CSS `^3.4.3`, Zustand `^5.0.12`, Immer `^11.1.4`
- Three.js `^0.160.1`, `@react-three/fiber ^8.18.0`, `@react-three/drei ^9.122.0`, `honeycomb-grid ^4.1.5`
- `reactflow ^11.11.4`, `chart.js ^4.4.8`, `react-chartjs-2 ^5.3.0`, `framer-motion ^12.4.3`, `lucide-react ^0.544.0`, `react-hotkeys-hook ^5.2.1`, `react-tooltip ^5.29.1`, `use-sound ^5.0.0`
- `@mui/material ^7.1.1` + `@emotion/react ^11.14.0` + `@emotion/styled ^11.14.0` (utilizados apenas em `buy.jsx`)
- `@types/three ^0.183.1` (desalinhado em 23 minor versions de `three ^0.160.1`)

## 4. Erros Conhecidos Documentados na Auditoria
- 17 arquivos importando `CentraldeDadosContext` (100% comentado).
- 3 imports case-sensitive (`./BuildingModel`, `./buildingModels`) incompatíveis com Linux/CI.
- Nova partida inicializando em Dia 1000 com R$ 100 bilhões e `Mega Holding`.
- 2 implementações de Mercado Global (`MarketInterface.jsx` vs `MercadoGlobal/`) e 2 catálogos divergentes (`ProductCatalog.jsx` vs `TablePrice.jsx`).
- 3 fórmulas conflitantes de limite de crédito bancário.
- `GameContext` sem persistência; `PipelineContext` gravado mas nunca hidratado.
- Bug de acento `"declinio"` vs `"declínio"` em preços e liquidação de edifícios.
- Sinergias `RecebeMelhoraEficiencia` sempre `0%` em `PayTexes.jsx:233`.
- Exploits: juros retroativos infinitos em pós-fixado, vendas sem estoque em `startSale`, divisão por zero em 3 produtos sem preço.
