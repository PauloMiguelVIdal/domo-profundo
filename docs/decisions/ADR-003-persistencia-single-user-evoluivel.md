# ADR-003: Persistência Autoritativa Single-User Evoluível

**Status:** Aprovado  
**Data:** 2026-12-22

## Contexto
Atualmente a persistência é dividida entre `localStorage` (`central-dados` no Zustand e `econoGame_economy` via debounce de 300ms), enquanto `GameContext` (estoque, filas de produção/venda, ordens de mercado) não é persistido e `PipelineContext` nunca é hidratado.

## Decisão
1. O backend inicial (`apps/api` + PostgreSQL + Prisma) operará em modo **single-user**, sem autenticação JWT, cadastro de contas ou gerenciamento multiusuário nesta etapa.
2. O modelo de dados será estruturado em torno da entidade `GameSave` (com `id`, `userId` opcional/default `"local-player"`, `version` para optimistic locking e `FinancialLedger` imutável), usando **IDs estáveis de domínio** (`buildingId`, `productId`, `licenseId`, `bankId`) em vez de índices posicionais de array.
3. Todas as operações econômicas e o avanço de dia (`advanceDay`) serão executados dentro de transações ACID (`prisma.$transaction`).

## Consequências
- **Positivas:** Entrega persistência real confiável muito mais rápido, sem antecipar complexidade de Auth/IAM, mas permitindo adicionar `User` + múltiplos slots de save futuramente apenas ativando autenticação e filtrando `GameSave` por `userId`.
