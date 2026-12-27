# Anti-slop Checklist — auditoria rápida de PR/lote

Uso: para cada item, marque `APROVADO`, `BLOQUEADO` ou `N/A` **com evidência** (arquivo:linha, saída de comando, razão de contraste, screenshot). Sem evidência = `BLOQUEADO`. Itens com ⛔ são hard gates.

Pré-requisito: `node .agents/skills/domo-ui-anti-slop/scripts/audit-ui.mjs <arquivos tocados> --compare <baseline.json>` (baseline gerado antes da mudança, ou a partir do commit base).

## C — Contrato e estados
| ID | Verificação | Como checar |
| --- | --- | --- |
| C1 ⛔ | Nenhum campo/ID/enum P0 alterado (catálogos, `packages/contracts`, `packages/game-engine`, centavos) | `git diff --stat` não inclui `packages/**` sem aprovação |
| C2 ⛔ | Tabela estado → origem → affordance → modo de execução entregue | presente no PR/relatório |
| C3 ⛔ | Todo botão/badge mapeia um estado real; nenhum CTA para estado inexistente | cruzar JSX com a tabela C2 |
| C4 | Ação impedida = desabilitada com motivo; ação inexistente = não renderizada | revisão do JSX |
| C5 | Pending, erro e vazio tratados para mutações backend; D+10 exibido onde há liquidação diferida | revisão + screenshot |
| C6 | Nenhuma regra de domínio duplicada na UI (cálculo de preço, elegibilidade) | grep por fórmulas no componente |

## S — Superfícies e tokens
| ID | Verificação | Como checar |
| --- | --- | --- |
| S1 ⛔ | Nenhum hex/rgb/hsl literal novo fora do arquivo de tokens | script: `hex`, `rgbFn` não aumentaram |
| S2 ⛔ | z-index só da escala semântica; nada de `z-[N]`/`zIndex: N` novo | script: `zIndex` não aumentou |
| S3 | Cada elemento pertence a uma camada (base/panel/card/overlay) e não pula camada | revisão |
| S4 | Sombra/raio só dos tokens; sombra grande só em overlay | script: `shadowHeavy` |
| S5 | Modal via primitivo único com portal, focus trap, `Esc`, `aria-modal` | revisão + teste de teclado |

## I — Ícones
| ID | Verificação | Como checar |
| --- | --- | --- |
| I1 ⛔ | Nenhum emoji de domínio (tier C) em chrome (nav, CTA, HUD, título de modal, alerta) | script: `emoji` por arquivo + revisão das linhas |
| I2 ⛔ | Ícones de chrome via `<Icon />`: `currentColor`, tamanho 16/20/24, `viewBox 0 0 24 24` | revisão; grep `size=\{(1[48]\|2[28])` |
| I3 | Assinatura de edifício vem do registro único (por `id`, fallback `sector`) | grep de mapeamentos inline |
| I4 | Badge de catálogo em caixa fixa, com nome visível/tooltip, sem alterar o dado | revisão |
| I5 | Botão só-ícone tem `aria-label` e alvo ≥ 32px | revisão |
| I6 | Nenhuma lib de ícones nova | `git diff package.json` |

## T — Tipografia e números
| ID | Verificação | Como checar |
| --- | --- | --- |
| T1 ⛔ | Valores monetários/contadores/dias/% com `tabular-nums`, alinhados à direita em colunas | script: `moneyNoTabular` + revisão |
| T2 ⛔ | Fonte carregada só no shell global; pesos usados = pesos carregados | script: `fontImport` |
| T3 | Formatador único por grandeza; moeda a partir de centavos | grep `toLocaleString`/`toFixed` no diff |
| T4 | Hierarquia sem gradiente/glow em texto | script: `gradient`, `glow` |

## A — Anti-slop
| ID | Verificação | Como checar |
| --- | --- | --- |
| A1 ⛔ | Sem gradiente neon/decorativo gratuito | script: `gradient` não aumentou; cada gradiente restante tem função escrita |
| A2 ⛔ | Sem vidro/metal genérico (`backdrop-blur`, brilhos) sem função | script: `blur` |
| A3 | Sem glow/sombra colorida empilhada | script: `glow`, `shadowHeavy` |
| A4 ⛔ | Sem helper/modal duplicado | busca por componente/helper equivalente antes de criar |
| A5 | Animação só como feedback de estado; `prefers-reduced-motion` respeitado | revisão |
| A6 | Copy específica do domínio (sem "Unlock your potential", "Boost", placeholders genéricos) | revisão |

## V — Verificação visual
| ID | Verificação | Evidência exigida |
| --- | --- | --- |
| V1 ⛔ | Ícones A/B/C novos identificáveis a 24px em `surface-base`, `surface-card` e overlay do mapa; também em escala de cinza | screenshot + "identificável: sim" |
| V2 ⛔ | Contraste: texto ≥ 4.5:1 (grande ≥ 3:1), ícones/bordas de controle ≥ 3:1, medido no fundo real (pior caso) | pares de cor + razão |
| V3 ⛔ | Viewports 1280×720, 1366×768, 1920×1080, 2560×1440 + zoom 125%: sem overflow, sobreposição HUD/CTA ou corte | screenshots ou nota por viewport |
| V4 ⛔ | `lint`, `typecheck`, `test`, `build` do workspace afetado | saída exata dos comandos |

---

## Template de relatório
```markdown
### Auditoria anti-slop — <PR/lote>
**Veredito:** APROVADO | BLOQUEADO (<n> hard gates)
**Escopo:** <arquivos>
**Baseline vs. depois (audit-ui --compare):** <resumo; "sem aumento" ou regras/arquivos que pioraram>

| ID | Status | Evidência |
| --- | --- | --- |
| C1 | APROVADO | `git diff --stat` sem `packages/**` |
| I1 | BLOQUEADO | `HubSell.jsx:88` — `🏭` dentro de `<button>` de ação |
| V2 | APROVADO | `fg-muted` sobre `surface-card` = 5.1:1 |
| ... | | |

**Bloqueios a resolver:** <lista objetiva>
**Ambiguidades de domínio (perguntar, não decidir):** <lista>
**Fora de escopo observado (não corrigido):** <lista>
```
