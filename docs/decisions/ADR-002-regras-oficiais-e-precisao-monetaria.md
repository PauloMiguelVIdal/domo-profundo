# ADR-002: Regras Oficiais de Domínio e Estratégia de Precisão Monetária

**Status:** Aprovado  
**Data:** 2026-12-22

## Contexto
A auditoria identificou contradições severas entre arquivos para valores iniciais de partida, regras do Mercado Global, fórmulas de limite de crédito bancário e uso generalizado de ponto flutuante IEEE-754 em operações financeiras.

## Decisão
Ficam estabelecidas como **regras oficiais de domínio**:

1. **Configuração de Nova Partida (parametrizável via `NewGameConfig`):**
   - **Dia inicial:** `1`
   - **Saldo bancário inicial:** `R$ 100.000`
   - **Porte inicial:** `Empreendimento Individual` (menor categoria disponível: `qtdMaxSetores: 2`, `edificiosUnicosMax: 3`, `qtdMaxDiversificar: 3`, `totalMaxEdificios: 5`)
   - A inicialização deve aceitar um objeto de configuração (`NewGameConfig`) para permitir futuramente uma interface de personalização de nova partida sem refatoração estrutural.

2. **Mercado Global (implementação única em `MercadoGlobal/`):**
   - **Compra:** débito imediato de saldo; entrega no estoque em **10 dias**.
   - **Venda:** débito imediato de estoque; crédito em saldo após **10 dias**.

3. **Limite de Crédito Bancário (regra centralizada):**
   - Calculado sempre como proporção do patrimônio da empresa:
     - `baixo`: **0,1x** patrimônio
     - `medio`: **0,2x** patrimônio
     - `alto`: **0,3x** patrimônio
   - Aplicado de forma única tanto na criação de contrato quanto nas atualizações periódicas (eliminando multiplicadores `1x–3x` e faixas fixas `10k–1,5M`).
   - **Base de patrimônio oficial:** o cálculo de `patrimonio` permanece restrito aos **edifícios finais** (pós-Dia 270), não incluindo imóveis base (`terrenos`/`lojasP/M/G`) nem saldo em caixa. Consequentemente, o limite de crédito pré-Dia 270 permanece `R$ 0` até a aquisição de edifícios finais.

4. **Precisão Monetária (para `packages/game-engine` e `apps/api`):**
   - Utilizar **inteiros em centavos (`BigInt`)** no `game-engine` e no PostgreSQL (`BIGINT`), com arredondamento explícito (`roundHalfUp`) para juros, impostos e multiplicadores econômicos.
   - Durante a Fase 0 (código legado JS), sanitizar validações (quantidades inteiras positivas, checagens de saldo/estoque e eliminação de `NaN`/`Infinity`) até a migração completa para o `game-engine`.

5. **Política de Correção de Bugs:**
   - Bugs evidentes e exploits devem ser corrigidos na extração e registrados em `docs/CHANGELOG-REFACTOR.md` com problema, comportamento anterior, correção e comportamento oficial.
   - Mecânicas cuja intenção não esteja clara devem ser documentadas e validadas antes de alteração.

## Consequências
- Elimina ambiguidades para testes de caracterização e unitários.
- Garante consistência financeira entre frontend, `game-engine` e backend.
