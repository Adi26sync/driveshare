/**
 * Money helpers. Amounts are integer paise everywhere in the system
 * (build-prompt §1.4). Formatting happens only at the display edge.
 */

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const INR_PAISE = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format paise as ₹ with no decimals (e.g. 185000 → "₹1,850"). */
export function formatPaise(paise: number): string {
  return INR.format(Math.round(paise) / 100);
}

/** Format paise as ₹ with 2 decimals for ledgers (e.g. 472000 → "₹4,720.00"). */
export function formatPaiseExact(paise: number): string {
  return INR_PAISE.format(paise / 100);
}

export function rupees(rupeeAmount: number): number {
  return Math.round(rupeeAmount * 100);
}

/** Apply a basis-point multiplier (10000 bps = 1.0x). */
export function applyBps(paise: number, bps: number): number {
  return Math.round((paise * bps) / 10000);
}

/** Render basis-point rating as a star number, e.g. 4800 → "4.8". */
export function bpsToStars(bps: number): string {
  return (bps / 1000).toFixed(1);
}
