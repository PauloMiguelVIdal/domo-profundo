import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Money } from "./ui";
import { subscribeVisualEffect } from "../lib/visualEffectsBus";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface SaleFloatChip {
  id: number;
  amount: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

const MAX_ACTIVE_CHIPS = 6;
const CHIP_DURATION_MS = 820;

function resolveBalanceTarget(): { x: number; y: number } {
  if (typeof document === "undefined") {
    return { x: 240, y: 36 };
  }
  const contemplationEl = document.querySelector<HTMLElement>(
    '[data-hud-balance-anchor="contemplation"]'
  );
  const topbarEl = document.querySelector<HTMLElement>(
    '[data-hud-balance-anchor="topbar"]'
  );
  const el = contemplationEl || topbarEl;
  if (!el) {
    return { x: Math.round(window.innerWidth * 0.25), y: 32 };
  }
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

export function SaleFloatLayer() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [chips, setChips] = useState<SaleFloatChip[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;

    const unsubscribe = subscribeVisualEffect("sale:credited", (payload) => {
      const amount = Number(payload?.amount ?? 0);
      if (!Number.isFinite(amount) || amount <= 0) return;

      const target = resolveBalanceTarget();
      const startX = payload.origin?.x ?? target.x + (Math.random() - 0.5) * 32;
      const startY = payload.origin?.y ?? target.y + 84;
      const id = nextIdRef.current++;

      setChips((prev) => {
        const next = [
          ...prev,
          { id, amount, startX, startY, targetX: target.x, targetY: target.y },
        ];
        return next.length > MAX_ACTIVE_CHIPS ? next.slice(next.length - MAX_ACTIVE_CHIPS) : next;
      });

      const timerId = window.setTimeout(() => {
        timers.delete(timerId);
        setChips((prev) => prev.filter((chip) => chip.id !== id));
      }, CHIP_DURATION_MS + 120);
      timers.add(timerId);
    });

    return () => {
      unsubscribe();
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-toast overflow-hidden"
      aria-hidden="true"
    >
      <AnimatePresence>
        {chips.map((chip) => (
          <motion.div
            key={chip.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0, x: chip.targetX, y: chip.targetY + 18, scale: 1 }
                : { opacity: 0, x: chip.startX, y: chip.startY, scale: 0.88 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: [0, 1, 0], x: chip.targetX, y: chip.targetY + 18, scale: 1 }
                : {
                    opacity: [0, 1, 1, 0],
                    x: [chip.startX, (chip.startX + chip.targetX) / 2, chip.targetX],
                    y: [chip.startY, chip.targetY + 34, chip.targetY],
                    scale: [0.88, 1.06, 0.92],
                  }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.55 : CHIP_DURATION_MS / 1000, ease: "easeOut" }}
            style={{ position: "fixed", left: 0, top: 0, translateX: "-50%", translateY: "-50%" }}
            className="px-2.5 py-1 rounded-xl bg-surface-deep/90 border border-money-pos/40 shadow-overlay"
          >
            <Money
              value={chip.amount}
              compact
              showSign
              className="font-display font-bold text-sm text-money-pos"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
