import { describe, it, expect } from "vitest";
import { scoreVehicle } from "@/modules/marketplace/ranking";
import { computeQuote } from "@/modules/pricing/quote";

const base = {
  ratingBps: 4700,
  dailyRatePaise: 200000,
  instantBook: true,
  tripCount: 40,
  createdAt: new Date("2026-06-01").toISOString(),
  status: "listed" as const,
};
const ctx = { medianDailyPaise: 250000, newestMs: Date.parse("2026-08-01") };

describe("scoreVehicle", () => {
  it("rewards instant-book and cheaper-than-median with reasons", () => {
    const r = scoreVehicle(base, ctx);
    expect(r.score).toBeGreaterThan(0);
    expect(r.reasons).toContain("Instant book");
    expect(r.reasons).toContain("Great price");
  });

  it("ranks a top-rated, popular car above a mediocre one", () => {
    const good = scoreVehicle({ ...base, ratingBps: 4900, tripCount: 60 }, ctx);
    const meh = scoreVehicle(
      { ...base, ratingBps: 3800, tripCount: 3, instantBook: false },
      ctx,
    );
    expect(good.score).toBeGreaterThan(meh.score);
  });
});

describe("computeQuote", () => {
  it("computes a 2-day quote that balances", () => {
    const q = computeQuote({
      dailyRatePaise: 200000,
      depositPaise: 500000,
      cleaningFeePaise: 30000,
      start: "2026-09-05T10:00",
      end: "2026-09-07T10:00",
    });
    expect(q.days).toBe(2);
    expect(q.baseRentalPaise).toBe(400000);
    // total = base + cleaning + service(15%) + tax(18%)
    const service = Math.round((430000 * 1500) / 10000);
    const tax = Math.round(((430000 + service) * 1800) / 10000);
    expect(q.serviceFeePaise).toBe(service);
    expect(q.taxPaise).toBe(tax);
    expect(q.totalPaise).toBe(430000 + service + tax);
    expect(q.amountPayablePaise).toBe(q.totalPaise + 500000);
  });

  it("bills at least one day for sub-day windows", () => {
    const q = computeQuote({
      dailyRatePaise: 100000,
      depositPaise: 0,
      start: "2026-09-05T10:00",
      end: "2026-09-05T14:00",
    });
    expect(q.days).toBe(1);
  });
});
