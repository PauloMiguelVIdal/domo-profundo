import React, { forwardRef } from "react";

export type ButtonVariant = "cta" | "shell" | "contrast" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  cta: "bg-accent hover:bg-accent-hover text-fg-primary shadow-md",
  shell: "bg-surface-panel hover:bg-brand-shell border border-border-subtle/20 text-fg-primary",
  contrast: "bg-white text-black hover:bg-white/90 shadow-lg",
  ghost: "bg-white/5 hover:bg-white/10 text-fg-primary border border-white/10",
  destructive: "bg-state-danger/20 hover:bg-state-danger/30 border border-state-danger/50 text-money-neg-soft",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2 text-sm rounded-xl gap-2",
  lg: "px-6 py-3 text-sm rounded-2xl gap-2",
  icon: "p-2 rounded-xl",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center font-bold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-deep";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "cta", size = "md", type = "button", className = "", ...props }, ref) => {
    const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
    return <button ref={ref} type={type} className={classes} {...props} />;
  }
);

Button.displayName = "Button";
