import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * SimulatedBadge — every simulated integration (KYC, payments, GPS, smart lock,
 * insurance, SMS, AI) renders this visible marker. Engineering rule §1.6.
 * A consistent, unmistakable label so no reviewer mistakes a simulation for a
 * live integration.
 */
export function SimulatedBadge({
  label = "Simulated",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border border-warning/25 bg-warning-tint px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-warning",
        className,
      )}
      title="This integration is simulated for the portfolio demo — no live provider is connected."
    >
      <FlaskConical className="size-3" aria-hidden />
      {label}
    </span>
  );
}
