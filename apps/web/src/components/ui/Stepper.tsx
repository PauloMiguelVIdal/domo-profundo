import React from "react";
import { Minus, Plus } from "lucide-react";

export type StepperSize = "compact" | "md" | "lg";

export interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  onDecrement: () => void;
  onIncrement: () => void;
  onChange?: (next: number) => void;
  editable?: boolean;
  onMax?: () => void;
  maxLabel?: React.ReactNode;
  subLabel?: React.ReactNode;
  size?: StepperSize;
  decrementLabel?: string;
  incrementLabel?: string;
  valueLabel?: string;
  tooltipPrefix?: string;
  disabled?: boolean;
  className?: string;
}

export function Stepper({
  value,
  min = 1,
  max,
  onDecrement,
  onIncrement,
  onChange,
  editable = false,
  onMax,
  maxLabel,
  subLabel,
  size = "md",
  decrementLabel = "Diminuir quantidade",
  incrementLabel = "Aumentar quantidade",
  valueLabel = "Quantidade",
  tooltipPrefix,
  disabled = false,
  className = "",
}: StepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && (max === undefined || value < max);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!onChange) return;
    const raw = Number(event.target.value);
    const parsed = Number.isFinite(raw) ? Math.floor(raw) : min;
    const clamped = Math.max(min, max !== undefined ? Math.min(max, parsed) : parsed);
    onChange(clamped);
  };

  const decTooltipProps = tooltipPrefix
    ? { "data-tooltip-id": `${tooltipPrefix}-diminuir`, "data-tooltip-html": decrementLabel }
    : {};
  const valTooltipProps = tooltipPrefix
    ? { "data-tooltip-id": `${tooltipPrefix}-quantidade`, "data-tooltip-html": "Quantidade selecionada" }
    : {};
  const incTooltipProps = tooltipPrefix
    ? { "data-tooltip-id": `${tooltipPrefix}-aumentar`, "data-tooltip-html": incrementLabel }
    : {};

  if (size === "compact") {
    return (
      <div className={`flex items-center mt-1 ${className}`.trim()}>
        <div {...decTooltipProps}>
          <button
            type="button"
            aria-label={decrementLabel}
            onClick={onDecrement}
            disabled={!canDecrement}
            className="bg-accent-strong hover:bg-brand-vivid w-6 h-6 sm:w-7 sm:h-7 rounded sm:rounded-[5px] flex items-center justify-center text-fg-primary cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Minus className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>

        <div
          {...valTooltipProps}
          className="mx-2 bg-surface-panel w-6 h-6 sm:w-7 sm:h-7 rounded sm:rounded-[5px] flex items-center justify-center"
        >
          <span className="text-fg-primary font-bold text-xs sm:text-sm tabular-nums">{value}</span>
        </div>

        <div {...incTooltipProps}>
          <button
            type="button"
            aria-label={incrementLabel}
            onClick={onIncrement}
            disabled={!canIncrement}
            className="bg-accent-strong hover:bg-brand-vivid w-6 h-6 sm:w-7 sm:h-7 rounded sm:rounded-[5px] flex items-center justify-center text-fg-primary cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (size === "lg") {
    return (
      <div className={`flex items-center justify-between bg-surface-modal-dark border border-white/10 rounded-2xl p-2 ${className}`.trim()}>
        <button
          type="button"
          aria-label={decrementLabel}
          onClick={onDecrement}
          disabled={!canDecrement}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-fg-primary transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Minus className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="text-center" {...valTooltipProps}>
          {editable && onChange ? (
            <input
              type="number"
              aria-label={valueLabel}
              min={min}
              max={max}
              value={value}
              onChange={handleInputChange}
              disabled={disabled}
              className="bg-transparent text-fg-primary text-4xl font-black text-center w-24 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
            />
          ) : (
            <span className="text-fg-primary text-4xl font-black tabular-nums">{value}</span>
          )}
          {subLabel && <p className="text-fg-primary/40 text-[10px] mt-1">{subLabel}</p>}
        </div>

        <button
          type="button"
          aria-label={incrementLabel}
          onClick={onIncrement}
          disabled={!canIncrement}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-fg-primary transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-between bg-black/30 rounded-2xl p-2 border border-white/5 ${className}`.trim()}>
      <button
        type="button"
        aria-label={decrementLabel}
        onClick={onDecrement}
        disabled={!canDecrement}
        className="p-2 rounded-xl text-fg-primary/60 hover:text-fg-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Minus size={18} aria-hidden="true" />
      </button>

      <div className="flex flex-col items-center" {...valTooltipProps}>
        {editable && onChange ? (
          <input
            type="number"
            aria-label={valueLabel}
            min={min}
            max={max}
            value={value}
            onChange={handleInputChange}
            disabled={disabled}
            className="bg-transparent text-fg-primary font-black text-2xl text-center w-20 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
          />
        ) : (
          <span className="text-fg-primary font-black text-2xl tabular-nums">{value}</span>
        )}
        {maxLabel && (onMax ? (
          <button
            type="button"
            onClick={onMax}
            disabled={disabled}
            className="text-[10px] text-fg-primary/40 hover:text-signal-warning font-bold uppercase tracking-widest transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {maxLabel}
          </button>
        ) : (
          <span className="text-[10px] text-fg-primary/40 font-bold uppercase tracking-widest">
            {maxLabel}
          </span>
        ))}
        {subLabel && <span className="text-[10px] text-fg-primary/40 mt-0.5">{subLabel}</span>}
      </div>

      <button
        type="button"
        aria-label={incrementLabel}
        onClick={onIncrement}
        disabled={!canIncrement}
        className="p-2 rounded-xl text-fg-primary/60 hover:text-fg-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
