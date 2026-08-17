"use client";

import { motion, useReducedMotion } from "motion/react";
import { VehicleVisual } from "@/components/vehicle/vehicle-visual";
import { SimulatedBadge } from "@/components/ui";
import { formatPaiseExact } from "@/lib/money";

export interface Finding {
  component: string;
  classification: string;
  aiConfidenceBps: number;
  estimatePaise: number;
  bbox: { x: number; y: number; w: number; h: number } | null;
}

/**
 * Before/after AI comparison (build-prompt §5). The "after" frame gets a
 * scanning sweep, then each detected region fades in as a rounded bounding box
 * with a confidence chip. Findings below the review threshold are labelled for
 * human review — AI is an evidence signal, never a binding decision.
 */
export function AiComparison({
  colorHex,
  findings,
}: {
  colorHex: string;
  findings: Finding[];
}) {
  const reduce = useReducedMotion();

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Frame label="Before trip" colorHex={colorHex} angle={1} />
        <div>
          <div className="relative overflow-hidden rounded-lg bg-subtle shadow-1">
            <VehicleVisual
              colorHex={colorHex}
              angle={1}
              className="aspect-[16/10]"
            />
            {!reduce && (
              <motion.span
                className="pointer-events-none absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-accent/25 to-transparent"
                initial={{ x: "-30%" }}
                animate={{ x: "430%" }}
                transition={{ duration: 1.4, ease: "easeInOut" }}
              />
            )}
            {findings.map((f, i) =>
              f.bbox ? (
                <motion.div
                  key={i}
                  className="absolute rounded-md border-2 border-danger"
                  style={{
                    left: `${f.bbox.x * 100}%`,
                    top: `${f.bbox.y * 100}%`,
                    width: `${f.bbox.w * 100}%`,
                    height: `${f.bbox.h * 100}%`,
                  }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: reduce ? 0 : 1.3 + i * 0.15 }}
                >
                  <span className="absolute -top-6 left-0 whitespace-nowrap rounded bg-danger px-1.5 py-0.5 text-[11px] font-medium text-white">
                    {f.classification} · {Math.round(f.aiConfidenceBps / 100)}%
                  </span>
                </motion.div>
              ) : null,
            )}
          </div>
          <p className="mt-2 flex items-center gap-2 text-caption text-ink-tertiary">
            After trip <SimulatedBadge label="Simulated AI" />
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {findings.map((f, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg bg-sunken p-4"
          >
            <div>
              <p className="text-body-compact font-medium text-ink">
                {f.component} — {f.classification}
              </p>
              <p className="text-caption text-ink-secondary">
                AI confidence {Math.round(f.aiConfidenceBps / 100)}%
                {f.aiConfidenceBps < 6000 ? " · flagged for manual review" : ""}
              </p>
            </div>
            <span className="tnum text-body-compact font-semibold text-ink">
              {formatPaiseExact(f.estimatePaise)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Frame({
  label,
  colorHex,
  angle,
}: {
  label: string;
  colorHex: string;
  angle: 0 | 1 | 2;
}) {
  return (
    <div>
      <div className="overflow-hidden rounded-lg bg-subtle shadow-1">
        <VehicleVisual
          colorHex={colorHex}
          angle={angle}
          className="aspect-[16/10]"
        />
      </div>
      <p className="mt-2 text-caption text-ink-tertiary">{label}</p>
    </div>
  );
}
