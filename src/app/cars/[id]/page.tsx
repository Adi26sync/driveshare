import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Star,
  Users,
  Fuel,
  Cog,
  Gauge,
  Calendar,
  ShieldCheck,
  MapPin,
  Cigarette,
  PawPrint,
  Route,
} from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { VehicleVisual } from "@/components/vehicle/vehicle-visual";
import { BookingWidget } from "@/components/vehicle/booking-widget";
import { Badge, SimulatedBadge } from "@/components/ui";
import { getVehicleDetail } from "@/modules/marketplace/queries";
import { bpsToStars } from "@/lib/money";

export const dynamic = "force-dynamic";

const BODY_LABEL: Record<string, string> = {
  hatchback: "Hatchback",
  sedan: "Sedan",
  compact_suv: "Compact SUV",
  suv: "SUV",
  ev: "Electric",
};

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let data: Awaited<ReturnType<typeof getVehicleDetail>> = null;
  try {
    data = await getVehicleDetail(id);
  } catch {
    data = null;
  }
  if (!data) notFound();

  const { vehicle, host, hostProfile, reviews, documents } = data;

  const specs = [
    {
      icon: <Users className="size-4" />,
      label: "Seats",
      value: vehicle.seats,
    },
    {
      icon: <Fuel className="size-4" />,
      label: "Fuel",
      value: vehicle.fuel[0].toUpperCase() + vehicle.fuel.slice(1),
    },
    {
      icon: <Cog className="size-4" />,
      label: "Gearbox",
      value: vehicle.transmission === "automatic" ? "Automatic" : "Manual",
    },
    {
      icon: <Calendar className="size-4" />,
      label: "Year",
      value: vehicle.year,
    },
    {
      icon: <Gauge className="size-4" />,
      label: "Odometer",
      value: `${vehicle.odometerKm.toLocaleString("en-IN")} km`,
    },
    {
      icon: <Route className="size-4" />,
      label: "Included",
      value: `${vehicle.includedKmPerDay} km/day`,
    },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-6 py-8">
        <Link
          href="/cars"
          className="text-caption text-ink-secondary hover:text-ink"
        >
          ← Back to all cars
        </Link>

        <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* Left */}
          <div>
            {/* Gallery */}
            <div className="overflow-hidden rounded-xl bg-subtle shadow-1">
              <VehicleVisual
                colorHex={vehicle.colorHex}
                className="aspect-[16/10]"
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((a) => (
                <div
                  key={a}
                  className="overflow-hidden rounded-lg bg-subtle shadow-1"
                >
                  <VehicleVisual
                    colorHex={vehicle.colorHex}
                    angle={a as 0 | 1 | 2}
                    className="aspect-[16/10]"
                  />
                </div>
              ))}
            </div>

            {/* Title */}
            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-h1 text-ink">{vehicle.title}</h1>
                {vehicle.instantBook && (
                  <Badge tone="accent">Instant book</Badge>
                )}
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-compact text-ink-secondary">
                <span className="flex items-center gap-1">
                  <Star className="size-4 fill-ink text-ink" />
                  <span className="tabular-nums">
                    {bpsToStars(vehicle.ratingBps)}
                  </span>{" "}
                  ({vehicle.tripCount} trips)
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-4" /> {vehicle.neighborhood}
                </span>
                <span>{BODY_LABEL[vehicle.bodyType]}</span>
                <span className="text-ink-tertiary">
                  {vehicle.registrationMasked}
                </span>
              </p>
            </div>

            {/* Specs */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map((s) => (
                <div key={s.label} className="rounded-lg bg-sunken p-4">
                  <div className="flex items-center gap-2 text-ink-tertiary">
                    {s.icon}
                    <span className="text-caption">{s.label}</span>
                  </div>
                  <p className="mt-1 text-body-compact font-medium text-ink">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Description */}
            {vehicle.description && (
              <div className="mt-8">
                <h2 className="text-h3 text-ink">About this car</h2>
                <p className="mt-2 text-body text-ink-secondary">
                  {vehicle.description}
                </p>
              </div>
            )}

            {/* Rules */}
            <div className="mt-8">
              <h2 className="text-h3 text-ink">Trip rules</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <Rule
                  ok={!vehicle.smokingAllowed}
                  icon={<Cigarette className="size-4" />}
                  label={
                    vehicle.smokingAllowed ? "Smoking allowed" : "No smoking"
                  }
                />
                <Rule
                  ok={vehicle.petsAllowed}
                  icon={<PawPrint className="size-4" />}
                  label={vehicle.petsAllowed ? "Pets allowed" : "No pets"}
                />
                <Rule
                  ok={vehicle.outstationAllowed}
                  icon={<Route className="size-4" />}
                  label={
                    vehicle.outstationAllowed
                      ? "Outstation allowed"
                      : "City only"
                  }
                />
              </div>
            </div>

            {/* Host */}
            {host && (
              <div className="mt-8 flex items-center gap-4 rounded-lg bg-sunken p-5">
                <div className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-h3 font-semibold text-accent">
                  {host.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-body-compact font-semibold text-ink">
                    Hosted by {host.name}
                    {hostProfile?.superhost && (
                      <Badge tone="success" className="ml-2">
                        Superhost
                      </Badge>
                    )}
                  </p>
                  {hostProfile && (
                    <p className="text-caption text-ink-secondary">
                      {bpsToStars(hostProfile.ratingBps)}★ ·{" "}
                      {hostProfile.tripsHosted} trips ·{" "}
                      {Math.round(hostProfile.responseRateBps / 100)}% response
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Documents / compliance */}
            <div className="mt-8">
              <h2 className="text-h3 text-ink">Compliance</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {documents.map((d) => (
                  <Badge
                    key={d.id}
                    tone={
                      d.status === "valid"
                        ? "success"
                        : d.status === "expiring"
                          ? "warning"
                          : "danger"
                    }
                  >
                    {d.type}: {d.status}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
              <div className="mt-8">
                <h2 className="text-h3 text-ink">Reviews</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {reviews.map((r) => (
                    <div key={r.id} className="rounded-lg bg-sunken p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-body-compact font-medium text-ink">
                          {r.authorName}
                        </span>
                        <span className="flex items-center gap-0.5 text-caption">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="size-3 fill-ink text-ink"
                            />
                          ))}
                        </span>
                      </div>
                      <p className="mt-2 text-body-compact text-ink-secondary">
                        {r.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — sticky booking */}
          <div>
            <div className="sticky top-20">
              <BookingWidget
                vehicleId={vehicle.id}
                dailyRatePaise={vehicle.dailyRatePaise}
                depositPaise={vehicle.depositPaise}
                cleaningFeePaise={vehicle.cleaningFeePaise}
              />
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-accent-tint p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" />
                <p className="text-caption text-ink-secondary">
                  Protection plan included (illustrative).{" "}
                  <SimulatedBadge label="Simulated" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Rule({
  ok,
  icon,
  label,
}: {
  ok: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-caption ${
        ok ? "bg-success-tint text-success" : "bg-subtle text-ink-secondary"
      }`}
    >
      {icon}
      {label}
    </span>
  );
}
