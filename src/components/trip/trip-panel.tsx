"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Camera,
  Lock,
  Unlock,
  Gauge,
  Clock,
  AlertCircle,
  CheckCircle2,
  ScanLine,
  Plus,
} from "lucide-react";
import { Button, SimulatedBadge } from "@/components/ui";
import {
  preInspectAction,
  unlockStartAction,
  extendAction,
  endTripAction,
  postInspectAction,
} from "@/modules/trip/actions";
import { formatPaiseExact } from "@/lib/money";
import { formatDateTime } from "@/lib/format";
import type { Booking } from "@/db/schema";

type Trip = {
  startOdometerKm: number | null;
  endOdometerKm: number | null;
  distanceKm: number | null;
} | null;

export function TripPanel({
  booking,
  trip,
  isOwner,
}: {
  booking: Booking;
  trip: Trip;
  inspections: unknown[];
  isOwner: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    setPending(true);
    const res = await fn();
    if (!res.ok) {
      setError(res.error ?? "Something went wrong.");
      setPending(false);
      return false;
    }
    router.refresh();
    setPending(false);
    return true;
  }

  if (!isOwner) {
    return (
      <Panel title="Trip">
        <p className="text-body-compact text-ink-secondary">
          You&apos;re viewing this booking as an observer. Switch to the Guest
          role that owns it to drive the trip.
        </p>
      </Panel>
    );
  }

  const s = booking.status;

  return (
    <Panel title="Your trip">
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md bg-danger-tint p-3 text-body-compact text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      {s === "confirmed" && (
        <Step
          icon={<Camera className="size-5 text-accent" />}
          title="Pre-trip inspection"
          body="Capture 6 exterior angles + interior to set the condition baseline. (Photos are simulated in the demo.)"
          badge={<SimulatedBadge label="Simulated capture" />}
          action={
            <Button
              isLoading={pending}
              onClick={() => run(() => preInspectAction(booking.id))}
            >
              Complete inspection
            </Button>
          }
        />
      )}

      {s === "pre_trip" && (
        <UnlockStep
          pending={pending}
          onUnlock={() => run(() => unlockStartAction(booking.id))}
        />
      )}

      {s === "trip_active" && (
        <ActiveTrip
          booking={booking}
          startOdo={trip?.startOdometerKm ?? 0}
          pending={pending}
          onExtend={() =>
            run(async () => {
              const r = await extendAction(booking.id, 2);
              return r;
            })
          }
          onEnd={(odo) => run(() => endTripAction(booking.id, odo))}
        />
      )}

      {s === "return_pending" && (
        <PostInspect
          pending={pending}
          onSubmit={() => run(() => postInspectAction(booking.id))}
        />
      )}

      {s === "inspection_pending" && (
        <p className="text-body-compact text-ink-secondary">
          AI inspection in progress…
        </p>
      )}

      {s === "dispute_open" && (
        <Step
          icon={<ScanLine className="size-5 text-warning" />}
          title="Damage detected by AI"
          body="Our inspection AI flagged a change between your before/after photos. A damage case is open and an operations agent will review it. Your deposit stays held until it's resolved."
          action={
            <Link
              href={`/trips/${booking.reference}/inspection`}
              className="text-body-compact text-accent hover:underline"
            >
              View the AI comparison →
            </Link>
          }
        />
      )}

      {s === "completed" && (
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-6 text-success" />
          <div>
            <p className="text-body-compact font-semibold text-ink">
              Trip complete
            </p>
            <p className="text-body-compact text-ink-secondary">
              No damage detected. Your deposit of{" "}
              {formatPaiseExact(booking.depositPaise)} was released and the host
              payout is scheduled.
            </p>
          </div>
        </div>
      )}

      {(s === "cancelled_by_guest" ||
        s === "cancelled_by_host" ||
        s === "cancelled_by_platform") && (
        <p className="text-body-compact text-ink-secondary">
          This booking was cancelled.
        </p>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------- sub-views */

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg bg-elevated p-6 shadow-1">
      <h2 className="mb-4 text-h3 text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Step({
  icon,
  title,
  body,
  badge,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  badge?: React.ReactNode;
  action: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{icon}</div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-body-compact font-semibold text-ink">{title}</p>
            {badge}
          </div>
          <p className="mt-1 text-body-compact text-ink-secondary">{body}</p>
        </div>
      </div>
      <div>{action}</div>
    </div>
  );
}

function UnlockStep({
  pending,
  onUnlock,
}: {
  pending: boolean;
  onUnlock: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <div className="relative flex size-24 items-center justify-center">
        <AnimatePresence>
          {pending && !reduce && (
            <motion.span
              className="absolute inset-0 rounded-full bg-accent-tint"
              initial={{ scale: 0.6, opacity: 0.7 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
        </AnimatePresence>
        <motion.div
          className="flex size-16 items-center justify-center rounded-full bg-accent text-white"
          animate={pending && !reduce ? { rotate: [0, -12, 12, 0] } : {}}
          transition={{ duration: 0.6, repeat: pending ? Infinity : 0 }}
        >
          {pending ? (
            <Unlock className="size-7" />
          ) : (
            <Lock className="size-7" />
          )}
        </motion.div>
      </div>
      <div>
        <p className="text-body-compact font-semibold text-ink">
          Ready to unlock
        </p>
        <p className="mt-1 flex items-center justify-center gap-2 text-body-compact text-ink-secondary">
          Smart lock <SimulatedBadge label="Simulated lock" /> · OTP fallback
          available
        </p>
      </div>
      <Button isLoading={pending} onClick={onUnlock}>
        Unlock &amp; start trip
      </Button>
    </div>
  );
}

function ActiveTrip({
  booking,
  startOdo,
  pending,
  onExtend,
  onEnd,
}: {
  booking: Booking;
  startOdo: number;
  pending: boolean;
  onExtend: () => void;
  onEnd: (odo: number) => void;
}) {
  const [remaining, setRemaining] = useState("");
  const [speed, setSpeed] = useState(0);
  const [overdue, setOverdue] = useState(false);
  const [odo, setOdo] = useState(startOdo + 143);

  useEffect(() => {
    const tick = () => {
      const ms = new Date(booking.endAt).getTime() - Date.now();
      const abs = Math.abs(ms);
      const h = Math.floor(abs / 3_600_000);
      const m = Math.floor((abs % 3_600_000) / 60_000);
      setRemaining(`${ms < 0 ? "-" : ""}${h}h ${m}m`);
      setOverdue(ms < 0);
      setSpeed(Math.max(0, Math.round(30 + Math.sin(Date.now() / 3000) * 28)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [booking.endAt]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <Metric
          icon={<Clock className="size-4" />}
          label={overdue ? "Overdue by" : "Time left"}
          value={remaining}
          alert={overdue}
        />
        <Metric
          icon={<Gauge className="size-4" />}
          label="Speed"
          value={`${speed} km/h`}
        />
        <Metric
          icon={<Gauge className="size-4" />}
          label="Odometer"
          value={`${odo.toLocaleString("en-IN")}`}
        />
      </div>

      <div className="flex items-center gap-2 rounded-md bg-sunken p-3 text-caption text-ink-secondary">
        <span className="size-2 animate-pulse rounded-full bg-success" />
        Live telemetry <SimulatedBadge label="Simulated GPS" /> · ends{" "}
        {formatDateTime(booking.endAt)}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" isLoading={pending} onClick={onExtend}>
          <Plus className="size-4" /> Extend 2 hours
        </Button>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={odo}
            onChange={(e) => setOdo(Number(e.target.value))}
            className="h-11 w-28 rounded-md border border-separator bg-sunken px-3 text-body-compact focus-ring"
            aria-label="End odometer"
          />
          <Button
            variant="danger"
            isLoading={pending}
            onClick={() => onEnd(odo)}
          >
            End trip
          </Button>
        </div>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  alert,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  alert?: boolean;
}) {
  return (
    <div className={`rounded-md p-3 ${alert ? "bg-danger-tint" : "bg-sunken"}`}>
      <div
        className={`flex items-center gap-1 text-caption ${alert ? "text-danger" : "text-ink-tertiary"}`}
      >
        {icon}
        {label}
      </div>
      <p
        className={`tnum mt-1 text-body-compact font-semibold ${alert ? "text-danger" : "text-ink"}`}
      >
        {value}
      </p>
    </div>
  );
}

function PostInspect({
  pending,
  onSubmit,
}: {
  pending: boolean;
  onSubmit: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="space-y-4">
      <Step
        icon={<ScanLine className="size-5 text-accent" />}
        title="Post-trip inspection"
        body="Submit the same 6 angles. Our AI compares them against your before photos and flags any new damage."
        badge={<SimulatedBadge label="Simulated AI" />}
        action={
          <Button isLoading={pending} onClick={onSubmit}>
            Submit &amp; run AI comparison
          </Button>
        }
      />
      {pending && !reduce && (
        <div className="relative h-2 overflow-hidden rounded-full bg-subtle">
          <motion.span
            className="absolute inset-y-0 w-1/3 bg-accent"
            initial={{ x: "-100%" }}
            animate={{ x: "300%" }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      )}
    </div>
  );
}
