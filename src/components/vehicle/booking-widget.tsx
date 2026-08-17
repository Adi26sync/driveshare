"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { computeQuote } from "@/modules/pricing/quote";
import { formatPaise, formatPaiseExact } from "@/lib/money";

/** Default a booking to the coming Saturday 10:00 → Sunday 18:00. */
function defaultWindow() {
  const now = new Date();
  const day = now.getDay();
  const daysToSat = (6 - day + 7) % 7 || 7;
  const sat = new Date(now);
  sat.setDate(now.getDate() + daysToSat);
  sat.setHours(10, 0, 0, 0);
  const sun = new Date(sat);
  sun.setDate(sat.getDate() + 1);
  sun.setHours(18, 0, 0, 0);
  return { start: toLocal(sat), end: toLocal(sun) };
}

function toLocal(d: Date): string {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function BookingWidget({
  vehicleId,
  dailyRatePaise,
  depositPaise,
  cleaningFeePaise,
}: {
  vehicleId: string;
  dailyRatePaise: number;
  depositPaise: number;
  cleaningFeePaise: number;
}) {
  const router = useRouter();
  const [initial] = useState(defaultWindow);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);

  const valid = new Date(end) > new Date(start);
  const quote = useMemo(
    () =>
      valid
        ? computeQuote({
            dailyRatePaise,
            depositPaise,
            cleaningFeePaise,
            start,
            end,
          })
        : null,
    [valid, dailyRatePaise, depositPaise, cleaningFeePaise, start, end],
  );

  const inputClass =
    "h-11 w-full rounded-md border border-separator bg-sunken px-3 text-body-compact text-ink focus-ring";

  return (
    <div className="rounded-lg bg-elevated p-6 shadow-2">
      <div className="flex items-baseline justify-between">
        <span className="tnum text-h2 text-ink">
          {formatPaise(dailyRatePaise)}
        </span>
        <span className="text-caption text-ink-tertiary">per day</span>
      </div>

      <div className="mt-5 grid gap-3">
        <label className="text-caption font-medium text-ink-secondary">
          Trip start
          <input
            type="datetime-local"
            className={`mt-1 ${inputClass}`}
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label className="text-caption font-medium text-ink-secondary">
          Trip end
          <input
            type="datetime-local"
            className={`mt-1 ${inputClass}`}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>

      {quote && (
        <div className="mt-5 space-y-2 border-t border-separator pt-4 text-body-compact">
          <Row
            label={`${formatPaise(dailyRatePaise)} × ${quote.days} day${quote.days === 1 ? "" : "s"}`}
            value={formatPaiseExact(quote.baseRentalPaise)}
          />
          <Row
            label="Cleaning fee"
            value={formatPaiseExact(quote.cleaningFeePaise)}
          />
          <Row
            label="Service fee"
            value={formatPaiseExact(quote.serviceFeePaise)}
          />
          <Row label="Taxes (GST)" value={formatPaiseExact(quote.taxPaise)} />
          <div className="flex justify-between border-t border-separator pt-2 font-semibold text-ink">
            <span>Total</span>
            <span className="tnum">{formatPaiseExact(quote.totalPaise)}</span>
          </div>
          <Row
            label="Refundable deposit"
            value={formatPaiseExact(quote.depositPaise)}
            muted
          />
        </div>
      )}

      <Button
        className="mt-5 w-full"
        disabled={!valid}
        onClick={() =>
          router.push(
            `/cars/${vehicleId}/book?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
          )
        }
      >
        Continue to book
      </Button>
      {!valid && (
        <p className="mt-2 text-caption text-danger">
          Trip end must be after the start.
        </p>
      )}
      <p className="mt-3 text-center text-caption text-ink-tertiary">
        You won&apos;t be charged yet · availability re-checked at booking
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${muted ? "text-ink-tertiary" : "text-ink-secondary"}`}
    >
      <span>{label}</span>
      <span className="tnum">{value}</span>
    </div>
  );
}
