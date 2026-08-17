"use client";

import { motion, useReducedMotion } from "motion/react";

/** Booking-confirmed checkmark that draws its stroke (§3.5). */
export function ConfirmationBanner({ reference }: { reference: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="mb-6 flex items-center gap-4 rounded-lg bg-success-tint p-5">
      <svg viewBox="0 0 52 52" className="size-11 shrink-0">
        <circle
          cx="26"
          cy="26"
          r="24"
          fill="none"
          stroke="var(--success)"
          strokeWidth="3"
          opacity="0.35"
        />
        <motion.path
          d="M16 27 L23 34 L37 19"
          fill="none"
          stroke="var(--success)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? { opacity: 0 } : { pathLength: 0 }}
          animate={reduce ? { opacity: 1 } : { pathLength: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </svg>
      <div>
        <p className="text-h3 text-ink">Booking confirmed</p>
        <p className="text-body-compact text-ink-secondary">
          {reference} · payment captured, deposit held. A receipt is on your
          trips list.
        </p>
      </div>
    </div>
  );
}
