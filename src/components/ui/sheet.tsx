"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * Sheet — mobile modals slide up from the bottom with a grab handle and
 * rounded top corners; desktop shows a centered dialog with the same radii. §3.4.
 * Closes on Escape and scrim click, locks body scroll, respects reduced motion.
 *
 * Note: a full focus-trap is scheduled for the Phase 7 accessibility pass; this
 * ships Escape/scrim close, initial focus, and scroll lock.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: SheetProps) {
  const reduce = useReducedMotion();
  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onOpenChange]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <motion.div
            className="absolute inset-0 bg-scrim"
            onClick={() => onOpenChange(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={cn(
              "relative z-10 w-full bg-elevated shadow-3 outline-none",
              "rounded-t-xl sm:mx-4 sm:max-w-lg sm:rounded-xl",
              "max-h-[90vh] overflow-y-auto",
              className,
            )}
            initial={
              reduce ? { opacity: 0 } : { opacity: 0, y: "6%", scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduce ? { opacity: 0 } : { opacity: 0, y: "6%", scale: 0.98 }
            }
            transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {/* Grab handle (mobile) — 36×5px */}
            <div className="flex justify-center pt-3 sm:hidden">
              <span className="h-[5px] w-9 rounded-full bg-separator-bold" />
            </div>

            <div className="flex items-start justify-between gap-4 p-6 pb-2">
              <div>
                {title && <h2 className="text-h3 text-ink">{title}</h2>}
                {description && (
                  <p className="mt-1 text-body-compact text-ink-secondary">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
                className="rounded-md p-1.5 text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </div>

            {children && <div className="px-6 py-2">{children}</div>}

            {footer && (
              <div className="flex justify-end gap-3 p-6 pt-4">{footer}</div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
