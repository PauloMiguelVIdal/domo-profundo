# ADR-004: Limpeza Integral de Código Morto, Ativos Ociosos e Consolidação do Mercado Global

**Status:** Aprovado  
**Data:** 2026-12-22

## Contexto
A auditoria demonstrou que:
- O build de produção estava quebrado por referências ao contexto legado comentado `src/centralDeDadosContext.jsx`.
- 36,6% dos arquivos em `src/` e 81,1% dos arquivos em `public/models/` não eram utilizados, além de existirem duas interfaces paralelas de Mercado Global (`MarketInterface.jsx` e `MercadoGlobal/`) e dois catálogos divergentes (`ProductCatalog.jsx` e `TablePrice.jsx`).

## Decisão
1. Remover integralmente da branch `migration/architecture` todos os arquivos de código morto, comentados, vazios, mocks de demonstração e ativos (`public/models/`, `public/outrasImagens/`, `public/sounds/`, `public/buildings/`) comprovadamente não referenciados por nenhum import estático, import dinâmico ou carregamento por caminho em runtime.
2. Consolidar o Mercado Global exclusivamente em `src/components/MercadoGlobal/`, removendo `MarketInterface.jsx`, `QuantityModal.jsx` e o catálogo duplicado `ProductCatalog.jsx` (migrando todos os consumidores para a fonte única `TablePrice.jsx` até a extração para `packages/game-engine`).
3. Preservar no histórico Git (e documentar no `docs/baseline.md`) qualquer contexto útil das implementações removidas — nunca como código morto no repositório ativo.

## Consequências
- Restaura o build de produção (`vite build`), reduz drasticamente o ruído para agentes e humanos e elimina >30 MB de ativos 3D órfãos.
- Elimina a divergência entre dois catálogos de produtos (ex.: `couro.slotSize` 20 vs 0.2 e itens duplicados como `Silício Puro`).
