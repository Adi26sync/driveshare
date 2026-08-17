import Link from "next/link";
import { Star, Zap, Users, Fuel, MapPin } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { VehicleVisual } from "./vehicle-visual";
import { formatPaise, bpsToStars } from "@/lib/money";
import type { Vehicle } from "@/db/schema";

const BODY_LABEL: Record<Vehicle["bodyType"], string> = {
  hatchback: "Hatchback",
  sedan: "Sedan",
  compact_suv: "Compact SUV",
  suv: "SUV",
  ev: "Electric",
};

const FUEL_LABEL: Record<Vehicle["fuel"], string> = {
  petrol: "Petrol",
  diesel: "Diesel",
  electric: "Electric",
  hybrid: "Hybrid",
};

export function VehicleCard({
  vehicle,
  reasons = [],
}: {
  vehicle: Vehicle;
  reasons?: string[];
}) {
  return (
    <Link href={`/cars/${vehicle.id}`} className="block">
      <Card interactive className="h-full overflow-hidden">
        <div className="relative">
          <VehicleVisual
            colorHex={vehicle.colorHex}
            className="aspect-[16/10]"
          />
          {vehicle.instantBook && (
            <div className="absolute left-3 top-3">
              <Badge tone="accent" dot>
                <Zap className="size-3" /> Instant
              </Badge>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-h3 text-ink">{vehicle.title}</h3>
            <span className="flex shrink-0 items-center gap-1 text-body-compact text-ink">
              <Star className="size-3.5 fill-ink text-ink" />
              <span className="tabular-nums">
                {bpsToStars(vehicle.ratingBps)}
              </span>
            </span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink-secondary">
            <span>{BODY_LABEL[vehicle.bodyType]}</span>
            <span className="flex items-center gap-1">
              <Fuel className="size-3" /> {FUEL_LABEL[vehicle.fuel]}
            </span>
            <span className="flex items-center gap-1">
              <Users className="size-3" /> {vehicle.seats}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3" /> {vehicle.neighborhood}
            </span>
          </p>

          {reasons.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {reasons.map((r) => (
                <Badge key={r} tone="neutral">
                  {r}
                </Badge>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-end justify-between">
            <span className="tnum text-h3 text-ink">
              {formatPaise(vehicle.dailyRatePaise)}
              <span className="text-caption font-normal text-ink-tertiary">
                {" "}
                / day
              </span>
            </span>
            <span className="text-caption text-accent">View →</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
