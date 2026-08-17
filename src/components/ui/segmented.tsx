"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
}

export interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Unique id so multiple controls on one page animate independently. */
  name?: string;
  size?: "sm" | "md";
  className?: string;
  "aria-label"?: string;
}

/**
 * Segmented control — iOS-style. A white pill slides on a grey track,
 * spring-animated via a shared layout id. §3.4.
 * Used for the guest/host/admin switcher, pricing toggles, timeline filters.
 */
export function Segmented<T extends string>({
  options,
  value,
  onValueChange,
  name,
  size = "md",
  className,
  ...props
}: SegmentedProps<T>) {
  const reactId = React.useId();
  const layoutId = `segmented-${name ?? reactId}`;

  return (
    <div
      role="tablist"
      aria-label={props["aria-label"]}
      className={cn(
        "relative inline-flex rounded-md bg-subtle p-1",
        size === "sm" ? "gap-0.5" : "gap-1",
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "relative z-10 rounded-[8px] font-medium transition-colors duration-[180ms] ease-apple-out",
              size === "sm"
                ? "px-3 py-1 text-[13px]"
                : "px-4 py-1.5 text-[14px]",
              selected ? "text-ink" : "text-ink-secondary hover:text-ink",
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 -z-10 rounded-[8px] bg-elevated shadow-1"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
