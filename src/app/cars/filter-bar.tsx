"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Segmented } from "@/components/ui";
import { cn } from "@/lib/utils";

const SELECTS = [
  {
    key: "bodyType",
    label: "Body",
    options: [
      ["", "Any type"],
      ["hatchback", "Hatchback"],
      ["sedan", "Sedan"],
      ["compact_suv", "Compact SUV"],
      ["suv", "SUV"],
      ["ev", "Electric"],
    ],
  },
  {
    key: "fuel",
    label: "Fuel",
    options: [
      ["", "Any fuel"],
      ["petrol", "Petrol"],
      ["diesel", "Diesel"],
      ["electric", "Electric"],
      ["hybrid", "Hybrid"],
    ],
  },
  {
    key: "transmission",
    label: "Gearbox",
    options: [
      ["", "Any gearbox"],
      ["automatic", "Automatic"],
      ["manual", "Manual"],
    ],
  },
] as const;

export function FilterBar({
  cities,
}: {
  cities: { id: string; name: string }[];
}) {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      router.push(`/cars?${next.toString()}`);
    },
    [params, router],
  );

  const sort = params.get("sort") ?? "recommended";
  const selectClass =
    "h-10 rounded-md border border-separator bg-sunken px-3 text-body-compact text-ink focus-ring";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        className={selectClass}
        value={params.get("city") ?? ""}
        onChange={(e) => setParam("city", e.target.value)}
        aria-label="City"
      >
        <option value="">All cities</option>
        {cities.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      {SELECTS.map((s) => (
        <select
          key={s.key}
          className={selectClass}
          value={params.get(s.key) ?? ""}
          onChange={(e) => setParam(s.key, e.target.value)}
          aria-label={s.label}
        >
          {s.options.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      ))}

      <button
        type="button"
        onClick={() => setParam("instant", params.get("instant") ? "" : "1")}
        className={cn(
          "h-10 rounded-md border px-3.5 text-body-compact transition-colors",
          params.get("instant")
            ? "border-accent bg-accent-tint text-accent"
            : "border-separator bg-sunken text-ink",
        )}
      >
        Instant book
      </button>

      <div className="ml-auto">
        <Segmented
          name="sort"
          size="sm"
          aria-label="Sort"
          value={sort}
          onValueChange={(v) => setParam("sort", v === "recommended" ? "" : v)}
          options={[
            { value: "recommended", label: "Recommended" },
            { value: "price_asc", label: "Price ↑" },
            { value: "rating", label: "Rating" },
          ]}
        />
      </div>
    </div>
  );
}
