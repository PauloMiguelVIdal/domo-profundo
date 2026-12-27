import React from "react";

export type BadgeVariant =
  | "neutral"
  | "accent"
  | "purple"
  | "positive"
  | "negative"
  | "warning"
  | "info";

export type BadgeSize = "sm" | "md";

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  tabular?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-white/10 border-white/15 text-fg-primary",
  accent: "bg-accent/20 border-accent/40 text-accent",
  purple: "bg-accent-strong/20 border-accent-strong/40 text-accent-lavender",
  positive: "bg-money-pos/15 border-money-pos/40 text-money-pos",
  negative: "bg-money-neg-soft/15 border-money-neg-soft/40 text-money-neg-soft",
  warning: "bg-signal-warning/15 border-signal-warning/40 text-signal-warning",
  info: "bg-signal-info/15 border-signal-info/40 text-signal-info",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "text-[10px] px-1.5 py-0.5",
  md: "text-[11px] px-2.5 py-1",
};

export function Badge({
  variant = "neutral",
  size = "sm",
  tabular = false,
  className = "",
  style,
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-bold leading-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${tabular ? "tabular-nums" : ""} ${className}`.trim()}
      style={style}
    >
      {children}
    </span>
  );
}
