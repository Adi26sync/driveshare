/**
 * AI inspection adapter (build-prompt §2, §5). Business logic depends on this
 * interface; the demo implementation is deterministic and seeded (no API keys),
 * and a ClaudeVisionProvider could slot in behind the same interface. AI output
 * is an evidence signal, never a binding decision — low confidence routes to
 * manual review (PRD §14.2).
 */

export interface DamageFinding {
  component: string;
  classification: string;
  /** Confidence in basis points (8400 = 84%). */
  confidenceBps: number;
  /** Normalised bounding box on the photo, 0..1. */
  bbox: { x: number; y: number; w: number; h: number };
  estimatePaise: number;
  severity: "minor" | "moderate" | "major";
}

export interface InspectionComparison {
  outcome: "clean" | "damage";
  reviewRequired: boolean;
  findings: DamageFinding[];
  modelVersion: string;
}

export interface AiProvider {
  readonly id: string;
  readonly simulated: boolean;
  compareInspections(input: {
    bookingReference: string;
  }): Promise<InspectionComparison>;
}

/** Confidence below this routes to human review instead of auto-classifying. */
const REVIEW_THRESHOLD_BPS = 6000;

/**
 * Deterministic demo AI. Derives a stable pseudo-result from the booking
 * reference so the same booking always yields the same finding — reproducible
 * for the demo and for tests. Most trips surface a minor scratch so the damage
 * → dispute → ledger-reversal story is always demonstrable.
 */
export class DemoAiProvider implements AiProvider {
  readonly id = "demo-vision";
  readonly simulated = true;

  async compareInspections(input: {
    bookingReference: string;
  }): Promise<InspectionComparison> {
    await new Promise((r) => setTimeout(r, 500));

    const seed = hash(input.bookingReference);
    // ~1 in 4 trips return clean; the rest surface a scratch.
    if (seed % 4 === 0) {
      return {
        outcome: "clean",
        reviewRequired: false,
        findings: [],
        modelVersion: "demo-vision-1.2",
      };
    }

    const confidenceBps = 7200 + (seed % 20) * 100; // 72%–92%
    const finding: DamageFinding = {
      component: seed % 2 === 0 ? "Rear bumper" : "Front left door",
      classification: "scratch",
      confidenceBps,
      bbox: {
        x: 0.52 + (seed % 5) * 0.02,
        y: 0.58,
        w: 0.16,
        h: 0.11,
      },
      estimatePaise: 250000 + (seed % 4) * 50000,
      severity: "minor",
    };

    return {
      outcome: "damage",
      reviewRequired: confidenceBps < REVIEW_THRESHOLD_BPS,
      findings: [finding],
      modelVersion: "demo-vision-1.2",
    };
  }
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

let provider: AiProvider | undefined;
export function getAiProvider(): AiProvider {
  provider ??= new DemoAiProvider();
  return provider;
}
