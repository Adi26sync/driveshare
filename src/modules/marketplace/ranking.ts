/**
 * Explainable search ranking (PRD §16.1):
 *   rank = price_fit + rating + host_reliability + instant_booking + freshness
 *          (+ location_proximity when a search point is provided)
 *
 * Weights are configuration, not product truth. The function returns both a
 * score and the human reasons a result ranks highly, so the UI can explain it.
 */

export interface RankContext {
  /** Median daily rate across the current result set, for price fitting. */
  medianDailyPaise: number;
  /** Newest listing timestamp in the set, for freshness normalisation. */
  newestMs: number;
}

export interface RankResult {
  score: number;
  reasons: string[];
}

/** The vehicle fields the ranker reads. `createdAt` may be a Date or ISO string. */
export interface RankableVehicle {
  ratingBps: number;
  dailyRatePaise: number;
  instantBook: boolean;
  tripCount: number;
  createdAt: Date | string;
  status: string;
}

const WEIGHTS = {
  rating: 34,
  price: 22,
  reliability: 16,
  instant: 16,
  freshness: 12,
} as const;

export function scoreVehicle(v: RankableVehicle, ctx: RankContext): RankResult {
  const reasons: string[] = [];

  // Rating (0..1 over a 3.5–5.0 star band).
  const ratingNorm = clamp01((v.ratingBps / 1000 - 3.5) / 1.5);
  if (v.ratingBps >= 4800) reasons.push("Top rated");

  // Price fit — cheaper than the set median scores higher.
  const priceNorm = clamp01(
    0.5 +
      (ctx.medianDailyPaise - v.dailyRatePaise) / (2 * ctx.medianDailyPaise),
  );
  if (v.dailyRatePaise <= ctx.medianDailyPaise * 0.9)
    reasons.push("Great price");

  // Host reliability proxy — established listings with many trips.
  const reliabilityNorm = clamp01(v.tripCount / 60);
  if (v.tripCount >= 45) reasons.push("Popular listing");

  // Instant book.
  const instantNorm = v.instantBook ? 1 : 0;
  if (v.instantBook) reasons.push("Instant book");

  // Freshness.
  const ageMs = ctx.newestMs - new Date(v.createdAt).getTime();
  const freshnessNorm = clamp01(1 - ageMs / (120 * 86_400_000));

  const score =
    WEIGHTS.rating * ratingNorm +
    WEIGHTS.price * priceNorm +
    WEIGHTS.reliability * reliabilityNorm +
    WEIGHTS.instant * instantNorm +
    WEIGHTS.freshness * freshnessNorm;

  return { score: Math.round(score * 100) / 100, reasons: reasons.slice(0, 3) };
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}
