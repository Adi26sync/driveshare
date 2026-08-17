import { billableDays } from "@/lib/format";

/**
 * Price model (PRD §12.1). Pure and shared by the client estimate and the
 * authoritative server quote, so the number a guest sees never drifts from the
 * number they're charged. All amounts are integer paise.
 *
 *   trip price   = base rental + service fee + tax − discount
 *   amount payable = trip price + refundable deposit
 *
 * Percentages are illustrative and would be configured after commercial/tax
 * review before any real launch.
 */

const SERVICE_FEE_BPS = 1500; // 15%
const TAX_BPS = 1800; // 18% GST on (base + service fee)

export interface QuoteInput {
  dailyRatePaise: number;
  depositPaise: number;
  cleaningFeePaise?: number;
  start: Date | string;
  end: Date | string;
  discountPaise?: number;
}

export interface Quote {
  days: number;
  baseRentalPaise: number;
  cleaningFeePaise: number;
  serviceFeePaise: number;
  taxPaise: number;
  discountPaise: number;
  totalPaise: number;
  depositPaise: number;
  amountPayablePaise: number;
}

export function computeQuote(input: QuoteInput): Quote {
  const days = billableDays(input.start, input.end);
  const baseRentalPaise = input.dailyRatePaise * days;
  const cleaningFeePaise = input.cleaningFeePaise ?? 0;
  const serviceFeePaise = Math.round(
    ((baseRentalPaise + cleaningFeePaise) * SERVICE_FEE_BPS) / 10000,
  );
  const taxableBase = baseRentalPaise + cleaningFeePaise + serviceFeePaise;
  const taxPaise = Math.round((taxableBase * TAX_BPS) / 10000);
  const discountPaise = input.discountPaise ?? 0;
  const totalPaise =
    baseRentalPaise +
    cleaningFeePaise +
    serviceFeePaise +
    taxPaise -
    discountPaise;

  return {
    days,
    baseRentalPaise,
    cleaningFeePaise,
    serviceFeePaise,
    taxPaise,
    discountPaise,
    totalPaise,
    depositPaise: input.depositPaise,
    amountPayablePaise: totalPaise + input.depositPaise,
  };
}
