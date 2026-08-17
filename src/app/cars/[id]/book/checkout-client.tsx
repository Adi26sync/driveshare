"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { Button, Segmented, SimulatedBadge } from "@/components/ui";
import { VehicleVisual } from "@/components/vehicle/vehicle-visual";
import { createBookingAction } from "@/modules/booking/actions";
import type { Quote } from "@/modules/pricing/quote";
import type { PaymentScenario } from "@/modules/payments/provider";
import type { AppRole } from "@/db/schema";
import { formatPaiseExact } from "@/lib/money";
import { formatDateTime } from "@/lib/format";

export function CheckoutClient({
  vehicleId,
  vehicleTitle,
  colorHex,
  start,
  end,
  quote,
  kycVerified,
  role,
}: {
  vehicleId: string;
  vehicleTitle: string;
  colorHex: string;
  start: string;
  end: string;
  quote: Quote;
  kycVerified: boolean;
  role: AppRole | null;
}) {
  const router = useRouter();
  // Stable idempotency key for this checkout — double-clicking Pay reuses it.
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `k-${Date.now()}-${Math.random()}`,
  );
  const [scenario, setScenario] = useState<PaymentScenario>("success");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const notGuest = role !== "guest";

  async function pay() {
    setError(null);
    setPending(true);
    const result = await createBookingAction({
      vehicleId,
      start,
      end,
      idempotencyKey,
      scenario,
    });
    if (result.ok) {
      router.push(`/trips/${result.reference}?new=1`);
      return;
    }
    setError(result.error);
    setPending(false);
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      {/* Steps */}
      <div className="space-y-5">
        {notGuest && (
          <div className="flex items-start gap-2 rounded-lg bg-warning-tint p-4 text-body-compact text-warning">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            You&apos;re viewing as {role ?? "a visitor"}. Switch to the{" "}
            <strong>Guest</strong> role in the top bar to complete a booking.
          </div>
        )}

        {/* Identity */}
        <section className="rounded-lg bg-elevated p-6 shadow-1">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-h3 text-ink">
              <ShieldCheck className="size-5 text-accent" /> Identity
            </h2>
            <SimulatedBadge label="Simulated KYC" />
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-md bg-sunken p-4">
            <CheckCircle2
              className={`size-5 ${kycVerified ? "text-success" : "text-ink-tertiary"}`}
            />
            <div>
              <p className="text-body-compact font-medium text-ink">
                {kycVerified
                  ? "Driving licence verified"
                  : "Identity verification required"}
              </p>
              <p className="text-caption text-ink-secondary">
                {kycVerified
                  ? "Licence + selfie check passed (simulated)."
                  : "A real flow would collect licence + selfie here."}
              </p>
            </div>
          </div>
        </section>

        {/* Payment */}
        <section className="rounded-lg bg-elevated p-6 shadow-1">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-h3 text-ink">
              <CreditCard className="size-5 text-accent" /> Payment
            </h2>
            <SimulatedBadge label="Simulated payment" />
          </div>
          <div className="mt-4 rounded-md bg-sunken p-4">
            <p className="text-body-compact text-ink">Demo card •••• 4242</p>
            <p className="text-caption text-ink-secondary">
              No real charge is made. Pick a scenario to demo the payment paths:
            </p>
            <div className="mt-3">
              <Segmented
                name="scenario"
                size="sm"
                aria-label="Payment scenario"
                value={scenario}
                onValueChange={(v) => setScenario(v as PaymentScenario)}
                options={[
                  { value: "success", label: "Success" },
                  { value: "failure", label: "Decline" },
                  { value: "timeout", label: "Timeout" },
                ]}
              />
            </div>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-danger-tint p-4 text-body-compact text-danger"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Payment not completed</p>
              <p>{error}</p>
              <p className="mt-1 text-caption">
                No booking was created — you can safely try again.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Order summary */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-lg bg-elevated p-6 shadow-2">
          <div className="mb-4 overflow-hidden rounded-md bg-subtle">
            <VehicleVisual colorHex={colorHex} className="aspect-[16/10]" />
          </div>
          <p className="text-body-compact font-semibold text-ink">
            {vehicleTitle}
          </p>
          <p className="mt-1 text-caption text-ink-secondary">
            {formatDateTime(start)} → {formatDateTime(end)}
          </p>

          <div className="mt-4 space-y-2 border-t border-separator pt-4 text-body-compact">
            <Row
              label={`Base rental · ${quote.days} day${quote.days === 1 ? "" : "s"}`}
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
              label="Refundable deposit (hold)"
              value={formatPaiseExact(quote.depositPaise)}
              muted
            />
          </div>

          <Button className="mt-5 w-full" isLoading={pending} onClick={pay}>
            {pending
              ? "Processing…"
              : `Pay ${formatPaiseExact(quote.totalPaise)}`}
          </Button>
          <p className="mt-3 text-center text-caption text-ink-tertiary">
            Availability is re-checked atomically at booking.
          </p>
        </div>
      </aside>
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
