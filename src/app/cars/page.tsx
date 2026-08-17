import type { Metadata } from "next";
import { Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { EmptyState, StateBoundary } from "@/components/ui";
import {
  searchVehicles,
  listCities,
  type SearchFilters,
} from "@/modules/marketplace/queries";
import { FilterBar } from "./filter-bar";
import type { Vehicle } from "@/db/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Browse cars",
  description: "Search self-drive cars by city, type, and price.",
};

type SP = Record<string, string | string[] | undefined>;

function str(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function CarsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;

  const filters: SearchFilters = {
    city: str(sp.city),
    bodyType: str(sp.bodyType) as Vehicle["bodyType"] | undefined,
    fuel: str(sp.fuel) as Vehicle["fuel"] | undefined,
    transmission: str(sp.transmission) as Vehicle["transmission"] | undefined,
    instantOnly: !!str(sp.instant),
    sort: (str(sp.sort) as SearchFilters["sort"]) ?? "recommended",
  };

  let ranked: Awaited<ReturnType<typeof searchVehicles>> = [];
  let cities: Awaited<ReturnType<typeof listCities>> = [];
  let ok = true;
  try {
    [ranked, cities] = await Promise.all([
      searchVehicles(filters),
      listCities(),
    ]);
  } catch {
    ok = false;
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-6 py-10">
        <div className="mb-6">
          <h1 className="text-h1 text-ink">Browse cars</h1>
          <p className="mt-1 text-body-compact text-ink-secondary">
            {ok ? `${ranked.length} cars available` : "Search"}
          </p>
        </div>

        <div className="mb-8">
          <FilterBar cities={cities} />
        </div>

        {!ok ? (
          <StateBoundary state="serverError" />
        ) : ranked.length === 0 ? (
          <EmptyState
            icon={<Search />}
            title="No cars match those filters"
            description="Try widening your search — remove a filter or pick a different city."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ranked.map(({ vehicle, rank }) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                reasons={rank.reasons}
              />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
