---
name: domo-ui-anti-slop
description: >-
  Use ao criar, refatorar ou revisar UI em apps React/Vite de simulação ou jogo
  tycoon (Domo Profundo): cards de edifício/produto, HUD, modais, painéis, ícones,
  tokens de cor/tipografia/z-index, ou ao auditar um PR/lote de UI contra "AI slop"
  (gradientes neon, glassmorphism sem função, hex soltos, emojis no chrome,
  botões para estados inexistentes). Não use para regras de economia, engine ou backend.
---

# domo-ui-anti-slop

Garante identidade visual segmentada e verificável sem tocar contratos de domínio P0.

**P0 (intocável sem aprovação explícita):** IDs/campos de catálogo (`packages/game-engine/src/catalogs/*`, inclusive `icon` de produtos), enums/schemas de `packages/contracts`, regras de `packages/game-engine`, valores monetários em centavos (`bigint`), contratos de API. UI apenas **lê** esses dados.

## Quando NÃO usar
- Mudança de regra de negócio, fórmula, liquidação, crédito → siga `AGENTS.md`/ADRs, não esta skill.
- Cena 3D (materiais, iluminação, shaders Three.js) — só se aplica ao overlay DOM/HUD sobre ela.
- Protótipo descartável explicitamente pedido como tal pelo usuário.
- Refactor visual amplo de várias telas sem plano aprovado → pare e proponha plano primeiro.

## Workflow (execute em ordem)
1. **Inventariar.** Leia o componente alvo e seus vizinhos. Liste: dados consumidos (origem P0), helpers/modais já existentes que fazem o mesmo, tokens disponíveis (`tailwind.config.js`, CSS global). Rode a auditoria de baseline:
   `node .agents/skills/domo-ui-anti-slop/scripts/audit-ui.mjs <arquivos-ou-pastas> --json > <scratch>/ui-baseline.json`
2. **Gate de contrato e estados (bloqueante).** Antes de propor layout, produza a tabela *estado real → origem no código → affordance*. Inclua o **modo de execução** de cada ação (local/UI, mutação no backend com pending/erro, liquidação diferida D+10). Estado sem origem no domínio = sem botão, sem badge. Ambiguidade → documente e pergunte.
3. **Segmentar.** Classifique cada elemento visual em uma camada de superfície (`base`, `panel`, `card`, `overlay`) e cada ícone em um tier: **A chrome** (`<Icon />`), **B assinatura de ativo/edifício**, **C badge/sprite de catálogo**. Ver [design-playbook.md](references/design-playbook.md) §2–§3.
4. **Compor com tokens.** Use só tokens semânticos (cor, raio, sombra, z-index, fonte). Precisa de token novo? Adicione-o na fonte de tokens, nunca inline. Reuse o primitivo de modal/card/formatador existente; se houver dois, consolide só com aprovação.
5. **Implementar** o menor diff que entregue o escopo. Valores financeiros/contadores com `tabular-nums` e formatador único. Sem dependências novas.
6. **Verificar.** Legibilidade a 24px, contraste sobre fundos reais, viewports alvo, estados (incluindo pending/erro/vazio). Rode a auditoria com `--compare` contra o baseline do passo 1. Rode `lint`, `typecheck`, `test`, `build` do workspace afetado.
7. **Relatar** com o template de [anti-slop-checklist.md](references/anti-slop-checklist.md): cada item `APROVADO` ou `BLOQUEADO` com evidência (arquivo:linha, saída de comando, razão de contraste, screenshot).

## Hard gates (qualquer falha = BLOQUEADO)
- Alterou campo/ID/enum P0 ou duplicou regra de domínio na UI.
- Botão, badge ou estado visual sem estado correspondente no domínio.
- Emoji de domínio (tier C) em chrome: navegação, botões de ação, HUD, títulos de modal.
- Ícone de chrome fora do contrato: sem `currentColor`, tamanho fora de 16/20/24, `viewBox` ≠ `0 0 24 24`.
- Hex/rgb/hsl literal novo fora do arquivo de tokens; `z-[NNN]`/`zIndex` numérico fora da escala semântica.
- Gradiente, glow, blur ou sombra difusa sem função documentada (hierarquia, estado, foco).
- Valor monetário/contador sem `tabular-nums`; fonte carregada fora do shell global.
- Novo helper de formatação ou novo modal quando já existe equivalente.
- `--compare` acusa aumento de violações nos arquivos tocados (regra "não piorar").
- Sem evidência de verificação a 24px, contraste e viewports alvo.

## Referências
- [design-playbook.md](references/design-playbook.md) — tokens, camadas, z-index, tiers de ícone, anatomia de cards, evitar vs. adotar, baseline do Domo.
- [anti-slop-checklist.md](references/anti-slop-checklist.md) — auditoria rápida de PR/lote com veredito.
- [scripts/audit-ui.mjs](scripts/audit-ui.mjs) — contagem heurística de violações (sem dependências). Resultados são **candidatos**: confirme manualmente antes de bloquear.
