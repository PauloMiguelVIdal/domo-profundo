import React from "react";

export interface FormatMoneyOptions {
  compact?: boolean;
  decimals?: number;
  showSign?: boolean;
}

const COMPACT_UNITS: ReadonlyArray<{ threshold: number; suffix: string }> = [
  { threshold: 1e12, suffix: "T" },
  { threshold: 1e9, suffix: "B" },
  { threshold: 1e6, suffix: "M" },
  { threshold: 1e3, suffix: "K" },
];

export function formatMoney(value: number, options: FormatMoneyOptions = {}): string {
  const { compact = false, decimals, showSign = false } = options;
  const safe = Number.isFinite(value) ? (value === 0 ? 0 : value) : 0;
  const isNegative = safe < 0;
  const abs = Math.abs(safe);
  const sign = isNegative ? "-" : showSign && safe > 0 ? "+" : "";

  if (compact) {
    for (const unit of COMPACT_UNITS) {
      if (abs >= unit.threshold) {
        const scaled = abs / unit.threshold;
        const maxDec = decimals ?? 2;
        const formatted = scaled.toFixed(maxDec);
        const normalized = decimals === undefined ? formatted.replace(/\.?0+$/, "") : formatted;
        return `${sign}R$ ${normalized.replace(".", ",")}${unit.suffix}`;
      }
    }
    const maxDec = decimals ?? 0;
    const formatted = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: decimals ?? 0,
      maximumFractionDigits: maxDec,
    }).format(abs);
    return `${sign}R$ ${formatted}`;
  }

  const dec = decimals ?? 0;
  const formatted = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(abs);
  return `${sign}R$ ${formatted}`;
}

export interface MoneyProps extends FormatMoneyOptions {
  value: number;
  colored?: boolean;
  className?: string;
}

export function Money({
  value,
  compact = false,
  decimals,
  showSign = false,
  colored = false,
  className = "",
}: MoneyProps) {
  const safe = Number.isFinite(value) ? (value === 0 ? 0 : value) : 0;
  const colorClass = colored
    ? safe > 0
      ? "text-money-pos"
      : safe < 0
        ? "text-money-neg-soft"
        : "text-fg-secondary"
    : "";

  return (
    <span className={`tabular-nums ${colorClass} ${className}`.trim()}>
      {formatMoney(safe, { compact, decimals, showSign })}
    </span>
  );
}
