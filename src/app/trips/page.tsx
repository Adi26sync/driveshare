import Link from "next/link";
import { Car } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { EmptyState, buttonVariants } from "@/components/ui";
import { VehicleVisual } from "@/components/vehicle/vehicle-visual";
import { BookingStatusBadge } from "@/components/booking/status-badge";
import { getCurrentDbUser } from "@/modules/auth/current-user";
import { listGuestBookings } from "@/modules/booking/service";
import { formatDateTime } from "@/lib/format";
import { formatPaiseExact } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata = { title: "My trips" };

export default async function TripsPage() {
  const user = await getCurrentDbUser().catch(() => null);
  const bookings = user ? await listGuestBookings(user.id).catch(() => []) : [];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[900px] px-6 py-10">
        <h1 className="text-h1 text-ink">My trips</h1>
        <p className="mt-1 text-body-compact text-ink-secondary">
          {user
            ? `Signed in as ${user.name}`
            : "Switch to the Guest role to see trips."}
        </p>

        <div className="mt-8">
          {bookings.length === 0 ? (
            <EmptyState
              icon={<Car />}
              title="No trips yet"
              description="Book a car and it will show up here with its live status and receipt."
              action={
                <Link
                  href="/cars"
                  className={buttonVariants({ shape: "pill" })}
                >
                  Browse cars
                </Link>
              }
            />
          ) : (
            <ul className="space-y-4">
              {bookings.map(({ booking, vehicle }) => (
                <li key={booking.id}>
                  <Link
                    href={`/trips/${booking.reference}`}
                    className="flex items-center gap-4 rounded-lg bg-elevated p-4 shadow-1 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="w-28 shrink-0 overflow-hidden rounded-md bg-subtle">
                      <VehicleVisual
                        colorHex={vehicle.colorHex}
                        className="aspect-[16/10]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-body-compact font-semibold text-ink">
                          {vehicle.title}
                        </p>
                        <BookingStatusBadge status={booking.status} />
                      </div>
                      <p className="mt-0.5 text-caption text-ink-secondary">
                        {formatDateTime(booking.startAt)} →{" "}
                        {formatDateTime(booking.endAt)}
                      </p>
                      <p className="mt-0.5 text-caption text-ink-tertiary">
                        {booking.reference}
                      </p>
                    </div>
                    <span className="tnum shrink-0 text-body-compact font-semibold text-ink">
                      {formatPaiseExact(booking.totalPaise)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
