# Design Playbook — domo-ui-anti-slop

Referência detalhada para o workflow de `SKILL.md`. Valores marcados como **(proposta)** precisam de aprovação (ADR em `docs/decisions/`) antes de virarem token oficial; não os introduza como se já existissem.

---

## 1. Tokens

### 1.1 Camadas de token
| Camada | Exemplo | Quem usa |
| --- | --- | --- |
| **Primitivo** (paleta da marca) | `roxo`, `roxoForte`, `marinho`, `laranja`, `laranjaFraco`, `laranjaSuperFraco` (já em `apps/web/tailwind.config.js`) | Só o arquivo de tokens |
| **Semântico** | `surface-panel`, `text-muted`, `accent`, `state-locked`, `money-negative` | Componentes |
| **Componente** (raro) | `card-border-hover` | Só quando o semântico não basta, documentado |

Componentes consomem **somente** tokens semânticos. Hex/rgb/hsl literal em `.jsx/.tsx` é violação (exceto o arquivo de tokens).

### 1.2 Tokens semânticos (proposta)
Definidos uma vez como CSS variables no CSS global e expostos no Tailwind:

```css
/* apps/web/src/index.css — topo, antes de @tailwind */
:root {
  /* superfícies: elevação por luminância, não por sombra */
  --surface-base:    26 18 70;    /* marinho #1A1246 */
  --surface-panel:   36 27 92;    /* (proposta) */
  --surface-card:    46 35 112;   /* (proposta) */
  --surface-overlay: 12 8 34;     /* (proposta) usado com alpha no backdrop */
  --border-subtle:   255 255 255; /* usado com /10 */
  --text-primary:    255 255 255;
  --text-muted:      196 190 230; /* (proposta) validar contraste ≥ 4.5:1 sobre panel/card */
  --accent:          242 116 5;   /* laranja #F27405 */
  --accent-strong:   100 17 217;  /* roxo #6411D9 */
  --state-locked:    140 134 170; /* (proposta) neutro, nunca vermelho */
  --state-active:    52 199 120;  /* (proposta) */
  --money-positive:  52 199 120;  /* (proposta) */
  --money-negative:  239 83 80;   /* (proposta) */
}
```

```js
// apps/web/tailwind.config.js — theme.extend
colors: {
  surface: {
    base: 'rgb(var(--surface-base) / <alpha-value>)',
    panel: 'rgb(var(--surface-panel) / <alpha-value>)',
    card: 'rgb(var(--surface-card) / <alpha-value>)',
    overlay: 'rgb(var(--surface-overlay) / <alpha-value>)',
  },
  fg: { DEFAULT: 'rgb(var(--text-primary) / <alpha-value>)', muted: 'rgb(var(--text-muted) / <alpha-value>)' },
  accent: { DEFAULT: 'rgb(var(--accent) / <alpha-value>)', strong: 'rgb(var(--accent-strong) / <alpha-value>)' },
  state: { locked: 'rgb(var(--state-locked) / <alpha-value>)', active: 'rgb(var(--state-active) / <alpha-value>)' },
  money: { pos: 'rgb(var(--money-positive) / <alpha-value>)', neg: 'rgb(var(--money-negative) / <alpha-value>)' },
},
zIndex: { base: '0', raised: '10', hud: '20', dropdown: '30', backdrop: '40', modal: '50', popover: '60', toast: '70' },
borderRadius: { sm: '4px', md: '8px', lg: '12px' },
boxShadow: {
  none: 'none',
  sm: '0 1px 2px rgb(0 0 0 / 0.25)',
  md: '0 2px 6px rgb(0 0 0 / 0.30)',        // card em hover/selecionado
  overlay: '0 8px 24px rgb(0 0 0 / 0.40)',  // somente modal/popover
},
```

> Ao trocar `boxShadow`/`borderRadius` em `theme` (não `extend`), confirme antes que classes existentes não quebrem. Em dúvida, use `extend` com nomes novos.

### 1.3 Regras de token
- Token novo → arquivo de tokens + nota no PR. Nunca "só desta vez" inline.
- Alpha é permitido via `/<alpha>` sobre token (`bg-surface-overlay/80`), não via hex de 8 dígitos.
- Cor de estado carrega significado: não use `state-active` como decoração.
- Raio: 3 valores. Sombra: 4 valores. Fora disso, justificar.

---

## 2. Superfícies e elevação

| Camada | Uso | Fundo | Borda | Sombra | z-index |
| --- | --- | --- | --- | --- | --- |
| **base** | fundo da app, canvas 3D | `surface-base` | — | `none` | `base` (0) |
| **panel** | sidebars, HUD, seções | `surface-panel` | `border-white/10` | `none` | `raised` / `hud` |
| **card** | item interativo (edifício, produto, oferta) | `surface-card` | `border-white/10` → `border-accent/60` em foco/seleção | `sm` → `md` em hover | herda do panel |
| **overlay** | modal, drawer, popover, toast | `surface-panel` sobre backdrop `surface-overlay/80` | `border-white/10` | `overlay` | `backdrop`/`modal`/`popover`/`toast` |

Regras:
- Elevação = luminância + borda de 1px. Sombra grande só no overlay.
- Uma camada não pode "pular" outra: card não fica direto sobre overlay sem panel.
- Escala de z-index é fechada. Problema de empilhamento → corrigir contexto (`isolation: isolate`, portal), nunca subir número.
- Modais renderizam em **um** root via portal; modal aninhado empilha pela ordem de abertura, não por z maior.
- `react-tooltip`/popovers → `popover` (60). Toasts → `toast` (70). Canvas R3F → `base`; HUD DOM sobre ele → `hud`.

---

## 3. Ícones — três tiers, sem mistura

| | **A — Chrome/UI** | **B — Assinatura de ativo/edifício** | **C — Badge/sprite de catálogo** |
| --- | --- | --- | --- |
| Função | ação, navegação, status de interface | identidade de edifício/setor | identidade de produto/item do catálogo |
| Fonte | `lucide-react` via `<Icon />` (ou SVG próprio no mesmo contrato) | registro único `buildingId → assinatura` com fallback por `sector` | campo `icon` do catálogo (P0, emoji hoje) via `<CatalogBadge />` |
| Cor | `currentColor` (herda do texto) | token de setor + neutros, ≤ 3 cores | nativa do emoji/sprite |
| Tamanho | 16 / 20 / 24 px | 24 / 48 / 96 px | 16 / 20 / 24 / 32 px em caixa fixa |
| `viewBox` | `0 0 24 24`, stroke fixo | `0 0 48 48` (proposta) | n/a (caixa quadrada) |
| Permitido em | botões, nav, HUD, títulos de modal, inputs, toasts | cards de edifício, mapa, nós de pipeline de edifício | listas de produto, receitas, inventário, linhas de mercado, nós de produto |
| Proibido em | — | botões genéricos, nav | **qualquer chrome**: nav, CTA, HUD, título de modal, alertas |

### 3.1 Contrato `<Icon />` (tier A)
```tsx
import type { LucideIcon } from 'lucide-react';

type IconSize = 16 | 20 | 24;

interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  /** Obrigatório quando o ícone é o único conteúdo do controle. */
  label?: string;
}

export function Icon({ icon: Glyph, size = 20, label }: IconProps) {
  return (
    <Glyph
      width={size}
      height={size}
      strokeWidth={size === 16 ? 2 : 1.75}
      color="currentColor"
      focusable="false"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
```
- Lucide já usa `viewBox="0 0 24 24"`. SVG próprio deve seguir o mesmo grid, `fill="none"`, `stroke="currentColor"`.
- Nunca passar `className="text-[#...]"` ao ícone; a cor vem do pai via token.
- Botão só-ícone: `label` obrigatório + alvo de toque ≥ 32px.

### 3.2 Assinatura de edifício (tier B)
- Registro único (ex.: `apps/web/src/lib/buildingSignatures.ts`) indexado pelo `id` do catálogo; fallback por `sector`. Nunca resolver ícone de edifício inline no componente.
- Silhueta reconhecível a 24px: sem texto, sem detalhe < 2px a 24px, contraste de silhueta ≥ 3:1 com `surface-card`.
- Mesma assinatura em card, mapa e pipeline — consistência > variedade.

### 3.3 Badge de catálogo (tier C)
```tsx
// Renderiza o dado P0 sem alterá-lo; nome sempre visível ao lado ou em tooltip.
export function CatalogBadge({ icon, size = 20 }: { icon: string; size?: 16 | 20 | 24 | 32 }) {
  return (
    <span
      aria-hidden="true"
      className="inline-grid place-items-center shrink-0 leading-none select-none"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.85) }}
    >
      {icon}
    </span>
  );
}
```
- Não editar o campo `icon` do catálogo (P0). Troca de emoji por sprite = mudança de contrato → aprovação.
- Emoji renderiza diferente por SO; nunca dependa dele para comunicar estado.

---

## 4. Tipografia e números

- Fontes carregadas **uma vez no shell global**: `<link rel="preconnect">` + `<link rel="stylesheet">` em `apps/web/index.html`, ou `@import` no topo do CSS global. Nunca em CSS/JSX de componente.
- Carregue só os pesos usados. Peso usado e não carregado = negrito sintético (bug visual).
- Família via token (`font-sans`, `font-display`); no máximo 2 famílias + mono opcional.
- **Todo** valor monetário, quantidade, contador, dia, percentual e timer: `tabular-nums` (Tailwind) ou `font-variant-numeric: tabular-nums`. Alinhe colunas numéricas à direita.
- Um formatador por tipo de grandeza (moeda, quantidade, percentual). Moeda formata a partir de centavos (`bigint`) — não recalcular valores em float na UI.
- Hierarquia por tamanho/peso/cor (`fg` vs `fg-muted`), não por gradiente em texto.

---

## 5. Gate de contrato, estados e modo de execução

### 5.1 Tabela obrigatória (antes de layout)
| Estado | Origem no código (arquivo:símbolo) | Badge | CTA primário | Modo de execução |
| --- | --- | --- | --- | --- |

### 5.2 Exemplo — card de edifício
> **Exemplo a validar.** Confirme nomes e condições em `packages/game-engine/src/modules/buildings.ts`, `catalogs/buildings.data.ts` (`unlockingLicenseId`), `catalogs/licenses.data.ts` e no store/API antes de usar. Não crie estados que não estejam lá.

| Estado | Origem (verificar) | Badge | CTA | Modo |
| --- | --- | --- | --- | --- |
| bloqueado por licença | `unlockingLicenseId` ∉ licenças do jogador e licença não adquirível agora | "Requer licença" + `Lock` (A) | nenhum, ou link para fluxo de licença **se existir** | — |
| desbloqueável | licença adquirível (requisitos atendidos) | "Licença disponível" | "Adquirir licença" (fluxo existente) | backend / mutação |
| comprável | licença ok, caixa ≥ custo | — | "Construir" | backend / mutação |
| sem saldo | licença ok, caixa < custo | — | "Construir" desabilitado + motivo visível | — |
| ativo | edifício possuído | "Ativo" (`state-active`) | "Gerenciar" | local (abre painel) |
| pendente | mutação em voo | — | CTA desabilitado com spinner (A) | backend |
| erro | mutação falhou | — | mensagem + "Tentar novamente" | backend |

### 5.3 Modos de execução
| Modo | Exemplo | UI exigida |
| --- | --- | --- |
| Local/UI | abrir painel, filtrar lista | resposta imediata |
| Mutação backend (autoritativo) | construir, contratar empréstimo | estados pending/erro/sucesso via TanStack Query; sem update otimista de dinheiro sem aprovação |
| Liquidação diferida | Mercado Global compra/venda (D+10) | mostrar débito/baixa imediata **e** data prevista de entrega/crédito; item "em trânsito" distinto de "em estoque" |

Regras:
- Ação que existe mas está impedida → **desabilitada com motivo**. Ação que não existe no estado → **não renderiza**.
- Um CTA primário por card. Secundárias como ghost/link.

---

## 6. Anatomia de componentes

### 6.1 Card de edifício
```
┌─ card: surface-card · radius-md · border-white/10 ─────────────────┐
│ [B 48px]  Nome do edifício                         [badge estado]  │
│           Setor · Tier                     (fg-muted, text-sm)     │
├─ métricas: grid 2–3 col · label fg-muted · valor tabular-nums ─────┤
│ Custo        R$ 120.000,00     Produção    40/dia                  │
│ Manutenção   R$ 900,00/dia     Empregos    12                      │
├─ requisito (só em "bloqueado"): [A Lock 16] Licença X ─────────────┤
│                                   [secundária]   [CTA primário]    │
└────────────────────────────────────────────────────────────────────┘
```

### 6.2 Linha de produto / mercado
`[C 20px] Nome · categoria (muted) ········ qtd (tabular, dir.) · preço (tabular, dir.) · Δ% (money-pos/neg + seta A)`

### 6.3 Chip de HUD
`[A 16px] label (muted, sr-only se o ícone for óbvio) valor (tabular-nums, fg)` — fundo `surface-panel`, z `hud`, sem blur, sem emoji.

### 6.4 Modal
- Primitivo único (portal, focus trap, `Esc`, retorno de foco, `aria-modal`, `aria-labelledby`).
- Header: [A 20px opcional] título em texto + botão fechar (A `X`, com `label`).
- Body rolável; footer com ações alinhadas à direita, primária por último.
- Backdrop `surface-overlay/80`; sem `backdrop-blur` salvo se o conteúdo atrás competir com a leitura (justificar).

---

## 7. Evitar vs. adotar

| Evitar (slop) | Adotar |
| --- | --- |
| `bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400` em card | `bg-surface-card border border-white/10` |
| Texto com gradiente/brilho (`bg-clip-text`, `drop-shadow-[0_0_12px_...]`) | hierarquia por tamanho/peso, `text-fg` / `text-fg-muted` |
| `backdrop-blur-xl bg-white/10` em tudo ("vidro") | superfície sólida da camada; blur só em overlay com justificativa |
| `shadow-2xl`, sombras coloridas empilhadas (5 camadas) | `shadow-sm` / `shadow-md` em hover; `shadow-overlay` só em modal |
| `text-[#F27405]`, `style={{ color: '#FF8F2D' }}` | `text-accent` |
| `z-[9999]`, `zIndex: 1000` | `z-modal`, `z-popover`, portal |
| `<button>🏭 Construir</button>` | `<button><Icon icon={Hammer} size={16} /> Construir</button>` |
| ícones lucide com tamanhos 14/18/22/28 e cores soltas | `<Icon size={16\|20\|24} />` herdando `currentColor` |
| Botões "Upgrade", "Boost", "Coletar" sem ação no domínio | só ações presentes na tabela de estados |
| Terceiro `formatMoney` local | o formatador compartilhado existente |
| Novo `ModalXyz` copiando estrutura de outro | primitivo de modal + conteúdo |
| `R$ 1.234,5` com dígitos proporcionais pulando | `tabular-nums`, 2 casas fixas, alinhado à direita |
| animações em loop decorativas (pulse/float) em elementos estáticos | movimento só para feedback de estado; respeitar `prefers-reduced-motion` |
| `@import` de fonte dentro de componente | fonte no shell global |

### Exemplo — card antes/depois
```jsx
// Evitar
<div className="bg-gradient-to-br from-purple-600/40 to-fuchsia-500/30 backdrop-blur-xl shadow-2xl rounded-3xl p-6 z-[60]">
  <h3 className="text-[#FF8F2D] drop-shadow-[0_0_10px_#F27405]">🏭 {building.name}</h3>
  <p>R$ {building.cost.toFixed(2)}</p>
  <button className="bg-gradient-to-r from-orange-400 to-pink-500">⚡ Boost</button>
</div>
```
```tsx
// Adotar
<article className="bg-surface-card border border-white/10 rounded-md p-4 hover:shadow-md focus-within:border-accent/60">
  <header className="flex items-start gap-3">
    <BuildingSignature buildingId={building.id} size={48} />
    <div className="min-w-0 flex-1">
      <h3 className="text-fg font-semibold truncate">{building.name}</h3>
      <p className="text-fg-muted text-sm">{sectorLabel}</p>
    </div>
    <StateBadge state={state} />
  </header>
  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
    <dt className="text-fg-muted">Custo</dt>
    <dd className="text-right tabular-nums">{formatCents(building.costCents)}</dd>
  </dl>
  <footer className="mt-4 flex justify-end">{renderPrimaryAction(state)}</footer>
</article>
```
(`formatCents`, `StateBadge`, `BuildingSignature` = use os existentes; se não existirem, criar **um** de cada, no local compartilhado.)

---

## 8. Verificação

### 8.1 Legibilidade a 24px
1. Renderize cada ícone A, assinatura B e badge C novos/alterados a **24px** sobre `surface-base`, `surface-card` e sobre o overlay do mapa 3D (pior caso).
2. Identifique sem rótulo; repita em escala de cinza (estado não pode depender só de cor).
3. Evidência: screenshot ou story/página de teste + nota "identificável: sim/não".

### 8.2 Contraste (WCAG 2.2)
- Texto normal ≥ **4.5:1**; texto ≥ 18.66px bold / 24px ≥ **3:1**; ícones e bordas de controle ≥ **3:1**.
- Meça contra o fundo **real renderizado**. Fundo translúcido → meça o pior caso (sobre área clara do mapa/canvas).
- Evidência: par de cores + razão medida (DevTools, ferramenta de contraste).

### 8.3 Viewports alvo (padrão; confirme com o usuário se o projeto definir outros)
| Viewport | Motivo |
| --- | --- |
| 1280×720 | mínimo suportado |
| 1366×768 | notebook comum |
| 1920×1080 | referência |
| 2560×1440 | ultrawide/alta resolução |
Também: zoom do Windows 125%/150%. Verificar overflow, truncamento com `title`/tooltip, HUD sem sobrepor CTA, modais roláveis.

### 8.4 Comandos
```powershell
node .agents/skills/domo-ui-anti-slop/scripts/audit-ui.mjs apps/web/src/components/BuildingCard.jsx --compare <scratch>/ui-baseline.json
npm run lint -w @domo/web; npm run typecheck -w @domo/web; npm run test -w @domo/web; npm run build -w @domo/web
```
(Confira nomes reais dos scripts no `package.json` antes de rodar e reporte a saída exata.)

---

## 9. Baseline Domo Profundo (medido em 2026-12-25 — re-meça com o script)

Dívida herdada em `apps/web/src` (99 arquivos). Regra **"não piorar"**: arquivos tocados não podem aumentar contagens; reduzir é bem-vindo dentro do escopo.

Contagens do `audit-ui.mjs` (ocorrências, não linhas):

| Sinal (regra do script) | Total | Notas |
| --- | --- | --- |
| `hex` | 1530 | cores soltas em JS/JSX |
| `rgbFn` | 862 | `rgba()/hsl()` inline |
| `gradient` | 254 | |
| `glow` | 86 | |
| `shadowHeavy` | 47 | |
| `blur` | 36 | |
| `zIndex` (arbitrário) | 79 | inclui `z-[9999]`, `z-[130]`, `zIndex` inline |
| `emoji` | 1319 | concentrado em `ModalInfo.jsx`, `TablePrice.jsx`, `CadeiaProdutiva.jsx` |
| `moneyNoTabular` | 27 arquivos | `tabular-nums` não aparece em nenhum arquivo |
| `fontImport` | 1 | fonte carregada dentro de `AssinstentIA.jsx` (fora do shell) |
| Fontes no shell | `@import` Google Fonts em `src/index.css` (Inter 200/300/400/600, Fira Sans itálico, Noto Serif) | `.fonteBold` usa peso 700 **não carregado** → negrito sintético |
| Modais | `ModalAlert`, `ModalBank`, `ModalExcesso`, `ModalInfo`, `ModalPerson`, `licenseModal`, `cardsModal` | candidatos a primitivo único (consolidar só com plano aprovado) |
| Ícones | `lucide-react` já é dependência | usar como fonte do tier A; não adicionar outra lib |
| Catálogo | `products.data.ts` usa `icon` emoji (P0) | tier C |
