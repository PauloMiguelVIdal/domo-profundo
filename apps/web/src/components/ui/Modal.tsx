import React, { useEffect, useId } from "react";
import { X } from "lucide-react";

export type ModalSize = "sm" | "md" | "lg" | "xl";

export interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  size?: ModalSize;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeLabel?: string;
  panelClassName?: string;
  backdropClassName?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "w-full max-w-md",
  md: "w-full max-w-xl",
  lg: "w-full max-w-3xl",
  xl: "w-[85vw] max-w-[1100px]",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  showCloseButton = true,
  closeOnBackdrop = true,
  closeLabel = "Fechar",
  panelClassName = "",
  backdropClassName = "",
  children,
  footer,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open || !onClose) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && closeOnBackdrop && onClose) {
      onClose();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-modalBackdrop bg-black/80 flex items-center justify-center p-4 ${backdropClassName}`.trim()}
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={`relative z-modal ${SIZE_CLASSES[size]} bg-surface-panel border-2 border-accent-strong rounded-[20px] shadow-overlay p-6 flex flex-col gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${panelClassName}`.trim()}
      >
        {(title || description || (showCloseButton && onClose)) && (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {title && (
                <h2 id={titleId} className="text-fg-primary text-2xl font-bold leading-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="text-fg-secondary text-sm mt-1">
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && onClose && (
              <button
                type="button"
                aria-label={closeLabel}
                onClick={onClose}
                className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-fg-primary transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className="min-h-0 flex-1">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-3 pt-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
