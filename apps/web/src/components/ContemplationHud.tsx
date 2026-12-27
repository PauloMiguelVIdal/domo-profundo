import React, { useContext, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, EyeOff, FastForward } from "lucide-react";
import { useCentralStore } from "../stores/useCentralStore";
import { useUiStore } from "../stores/uiStore";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
import { useGame } from "./GameContext";
import { Badge, Money } from "./ui";
import { selectNextScheduledEvent } from "../lib/spatialChainFeedback";
import { emitVisualEffect } from "../lib/visualEffectsBus";

const TONE_TO_BADGE = {
  info: "info",
  warning: "warning",
  danger: "negative",
  accent: "purple",
} as const;

export function ContemplationHud() {
  const contemplationMode = useUiStore((s) => s.contemplationMode);
  const setContemplationMode = useUiStore((s) => s.setContemplationMode);
  const dia = useCentralStore((s) => s.dia);
  const eventoAtual = useCentralStore((s) => s.eventoAtual);
  const despesasPagas = useCentralStore((s) => s.despesas?.despesasPagas ?? false);
  const { economiaSetores } = useContext(DadosEconomyGlobalContext);
  const { marketTransactions } = useGame();

  const saldo = Number(economiaSetores?.saldo ?? 0);
  const bloqueadoPorDespesas = dia % 30 === 0 && !despesasPagas;

  const nextEvent = useMemo(
    () =>
      selectNextScheduledEvent({
        dia,
        eventoAtual,
        activeLoans: economiaSetores?.activeLoans,
        marketTransactions,
      }),
    [dia, eventoAtual, economiaSetores?.activeLoans, marketTransactions]
  );

  return (
    <AnimatePresence>
      {contemplationMode && (
        <motion.div
          key="contemplation-hud"
          initial={{ opacity: 0, y: -14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.98 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="fixed top-4 left-4 z-topbar flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-surface-deep/85 backdrop-blur-md border border-border-subtle/20 shadow-overlay"
          role="region"
          aria-label="HUD mínimo do modo contemplação"
        >
          <div
            data-hud-balance-anchor="contemplation"
            className="flex flex-col leading-none pr-1"
          >
            <span className="text-[10px] uppercase tracking-wider text-fg-secondary font-bold">
              Saldo
            </span>
            <Money
              value={saldo}
              compact
              className="font-display text-lg font-bold text-fg-primary"
            />
          </div>

          <div className="h-7 w-px bg-border-subtle/20" aria-hidden="true" />

          <div className="flex items-center gap-1.5 font-display text-sm font-bold text-fg-primary tabular-nums">
            <Calendar size={14} className="text-accent-lavender" aria-hidden="true" />
            <span>Dia {dia}</span>
          </div>

          <div className="h-7 w-px bg-border-subtle/20" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider text-fg-secondary font-bold">
              Próximo
            </span>
            <Badge variant={TONE_TO_BADGE[nextEvent.tone]} size="sm" tabular>
              <span>{nextEvent.label}</span>
              <span className="opacity-80">
                {nextEvent.daysRemaining === 0 ? "Hoje" : `${nextEvent.daysRemaining}d`}
              </span>
            </Badge>
          </div>

          <div className="h-7 w-px bg-border-subtle/20" aria-hidden="true" />

          <button
            type="button"
            disabled={bloqueadoPorDespesas}
            aria-label="Avançar para o próximo dia"
            title={
              bloqueadoPorDespesas
                ? "Pague as despesas mensais antes de avançar"
                : "Avançar dia (D)"
            }
            onClick={() => emitVisualEffect("day:request-advance", undefined)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-accent hover:bg-accent-hover text-fg-primary text-xs font-bold font-display transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <FastForward size={13} aria-hidden="true" />
            <span>Dia +1</span>
          </button>

          <button
            type="button"
            aria-label="Sair do modo contemplação"
            title="Sair do modo contemplação (C ou Esc)"
            onClick={() => setContemplationMode(false)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-border-subtle/20 text-fg-primary text-xs font-bold font-display transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <EyeOff size={13} aria-hidden="true" />
            <span>Sair (C)</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
