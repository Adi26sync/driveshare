import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  KeyRound,
  Star,
} from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { VehicleVisual } from "@/components/vehicle/vehicle-visual";
import { Badge, buttonVariants, SimulatedBadge } from "@/components/ui";
import { searchVehicles, listCities } from "@/modules/marketplace/queries";

export const dynamic = "force-dynamic";

async function getData() {
  try {
    const [ranked, cities] = await Promise.all([
      searchVehicles({ sort: "recommended" }),
      listCities(),
    ]);
    return { ranked, cities, ok: true as const };
  } catch {
    return { ranked: [], cities: [], ok: false as const };
  }
}

export default async function Home() {
  const { ranked, cities } = await getData();
  const featured = ranked.slice(0, 6);
  const hero = ranked.find((r) => r.vehicle.fuel === "electric")?.vehicle;

  return (
    <>
      <SiteHeader />

      {/* Hero */}
      <section className="border-b border-separator bg-canvas">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-eyebrow text-accent">Peer-to-peer self-drive</p>
            <h1 className="mt-4 text-display text-ink">
              Rent the perfect car from people nearby.
            </h1>
            <p className="mt-6 max-w-lg text-body text-ink-secondary">
              Search, book, unlock, and drive — as simple as booking a hotel.
              Trust, inspection, and payments handled behind the scenes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/cars"
                className={buttonVariants({ shape: "pill", size: "lg" })}
              >
                Browse cars <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/host"
                className={buttonVariants({
                  shape: "pill",
                  size: "lg",
                  variant: "secondary",
                })}
              >
                Become a host
              </Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-caption text-ink-tertiary">
              <SimulatedBadge /> KYC, payments, GPS &amp; smart-lock are
              simulated for this portfolio demo.
            </p>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-xl bg-subtle shadow-2">
              <VehicleVisual
                colorHex={hero?.colorHex ?? "#2B6CB0"}
                className="aspect-[4/3]"
              />
            </div>
            {hero && (
              <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-lg bg-elevated px-4 py-3 shadow-3">
                <div>
                  <p className="text-body-compact font-semibold text-ink">
                    {hero.title}
                  </p>
                  <p className="flex items-center gap-1 text-caption text-ink-secondary">
                    <Star className="size-3 fill-ink text-ink" />
                    {(hero.ratingBps / 1000).toFixed(1)} · {hero.neighborhood}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* City chips */}
      {cities.length > 0 && (
        <section className="border-b border-separator bg-subtle">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-3 px-6 py-6">
            <span className="text-caption font-semibold text-ink-secondary">
              Cities
            </span>
            {cities.map((c) => (
              <Link
                key={c.id}
                href={`/cars?city=${c.id}`}
                className="rounded-pill bg-elevated px-4 py-1.5 text-body-compact text-ink shadow-1 transition-transform hover:-translate-y-0.5"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      <section className="mx-auto max-w-[1280px] px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-eyebrow text-accent">Featured</p>
            <h2 className="mt-2 text-h2 text-ink">Popular near you</h2>
          </div>
          <Link
            href="/cars"
            className="text-body-compact text-accent hover:underline"
          >
            See all cars →
          </Link>
        </div>
        {featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map(({ vehicle, rank }) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                reasons={rank.reasons}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-lg bg-subtle px-5 py-8 text-center text-body-compact text-ink-secondary">
            The catalog loads once the database is connected and seeded. See the{" "}
            <Link href="/styleguide" className="text-accent hover:underline">
              style guide
            </Link>{" "}
            meanwhile.
          </p>
        )}
      </section>

      {/* How it works */}
      <section
        id="how"
        className="scroll-mt-16 border-y border-separator bg-subtle"
      >
        <div className="mx-auto max-w-[1280px] px-6 py-16">
          <h2 className="text-h2 text-ink">How it works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: <Sparkles className="size-6 text-accent" />,
                title: "Find & book",
                body: "Search by city and dates, compare cars with clear pricing, and book in a couple of taps.",
              },
              {
                icon: <KeyRound className="size-6 text-accent" />,
                title: "Inspect & unlock",
                body: "Complete a quick photo inspection, then unlock via simulated smart lock or OTP.",
              },
              {
                icon: <ShieldCheck className="size-6 text-accent" />,
                title: "Drive & return",
                body: "Drive, extend if you need to, then return. AI compares before/after photos on the spot.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-lg bg-elevated p-6 shadow-1"
              >
                <div className="mb-4">{step.icon}</div>
                <h3 className="text-h3 text-ink">{step.title}</h3>
                <p className="mt-2 text-body-compact text-ink-secondary">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Protection */}
      <section className="mx-auto max-w-[1280px] px-6 py-16">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-h2 text-ink">Protection plan</h2>
          <Badge tone="warning">Illustrative</Badge>
        </div>
        <p className="mt-3 max-w-2xl text-body text-ink-secondary">
          Every trip includes a configurable protection plan covering
          third-party liability, physical-damage responsibility, a deductible,
          and a refundable deposit. This is a portfolio illustration, not an
          insurance product.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Third-party liability", "Included"],
            ["Physical damage", "Up to deductible"],
            ["Deductible", "₹15,000"],
            ["Refundable deposit", "₹5,000–8,000"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-sunken p-5">
              <p className="text-caption text-ink-secondary">{k}</p>
              <p className="tnum mt-1 text-h3 text-ink">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
