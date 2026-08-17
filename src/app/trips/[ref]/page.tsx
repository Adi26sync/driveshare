import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { VehicleVisual } from "@/components/vehicle/vehicle-visual";
import { BookingStatusBadge } from "@/components/booking/status-badge";
import { ConfirmationBanner } from "@/components/booking/confirmation-banner";
import { TripPanel } from "@/components/trip/trip-panel";
import { getBookingDetail } from "@/modules/booking/service";
import { getCurrentDbUser } from "@/modules/auth/current-user";
import { formatDateTime } from "@/lib/format";
import { formatPaiseExact } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function TripDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { ref } = await params;
  const sp = await searchParams;
  const isNew = sp.new === "1";

  const data = await getBookingDetail(ref).catch(() => null);
  if (!data || !data.vehicle) notFound();

  const { booking, vehicle, events, trip, inspections } = data;
  const user = await getCurrentDbUser().catch(() => null);
  const isOwner = user?.id === booking.guestId;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1000px] px-6 py-10">
        <Link
          href="/trips"
          className="text-caption text-ink-secondary hover:text-ink"
        >
          ← All trips
        </Link>

        <div className="mt-4">
          {isNew && <ConfirmationBanner reference={booking.reference} />}

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h1 text-ink">{vehicle.title}</h1>
            <BookingStatusBadge status={booking.status} />
          </div>
          <p className="mt-1 flex items-center gap-3 text-body-compact text-ink-secondary">
            <span>{booking.reference}</span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" /> {vehicle.neighborhood}
            </span>
          </p>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left: trip controls + timeline */}
          <div className="space-y-6">
            <TripPanel
              booking={booking}
              trip={trip}
              inspections={inspections}
              isOwner={isOwner}
            />

            <section className="rounded-lg bg-elevated p-6 shadow-1">
              <h2 className="text-h3 text-ink">Activity</h2>
              <ol className="mt-4 space-y-4">
                {events.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <div className="mt-1 flex flex-col items-center">
                      <span className="size-2 rounded-full bg-accent" />
                      <span className="mt-1 w-px flex-1 bg-separator" />
                    </div>
                    <div className="pb-1">
                      <p className="text-body-compact text-ink">
                        {e.reason ?? e.type}
                      </p>
                      <p className="text-caption text-ink-tertiary">
                        {formatDateTime(e.createdAt)} · {e.actorType}
                        {e.toStatus ? ` · → ${e.toStatus}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Right: summary */}
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-lg bg-elevated p-6 shadow-2">
              <div className="mb-4 overflow-hidden rounded-md bg-subtle">
                <VehicleVisual
                  colorHex={vehicle.colorHex}
                  className="aspect-[16/10]"
                />
              </div>
              <p className="text-caption text-ink-secondary">
                {formatDateTime(booking.startAt)} →{" "}
                {formatDateTime(booking.endAt)}
              </p>
              <div className="mt-4 space-y-2 border-t border-separator pt-4 text-body-compact">
                <Row
                  label="Base rental"
                  value={formatPaiseExact(booking.baseRentalPaise)}
                />
                <Row
                  label="Cleaning fee"
                  value={formatPaiseExact(booking.extrasPaise)}
                />
                <Row
                  label="Service fee"
                  value={formatPaiseExact(booking.serviceFeePaise)}
                />
                <Row label="Taxes" value={formatPaiseExact(booking.taxPaise)} />
                <div className="flex justify-between border-t border-separator pt-2 font-semibold text-ink">
                  <span>Total paid</span>
                  <span className="tnum">
                    {formatPaiseExact(booking.totalPaise)}
                  </span>
                </div>
                <Row
                  label="Deposit (held)"
                  value={formatPaiseExact(booking.depositPaise)}
                  muted
                />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </>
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
