/**
 * Ledger maths (build-prompt §1.4). The ledger is append-only; these helpers
 * only compute the split — writing happens inside a booking transaction, and
 * corrections are always new reversal entries, never mutations.
 */

const HOST_SHARE_BPS = 6000; // Host earns 60% of base rental (benchmark §2.2).

export interface BookingSplit {
  guestChargePaise: number;
  hostEarningPaise: number;
  platformRevenuePaise: number;
}

export function splitBooking(params: {
  totalPaise: number;
  baseRentalPaise: number;
}): BookingSplit {
  const hostEarningPaise = Math.round(
    (params.baseRentalPaise * HOST_SHARE_BPS) / 10000,
  );
  return {
    guestChargePaise: params.totalPaise,
    hostEarningPaise,
    platformRevenuePaise: params.totalPaise - hostEarningPaise,
  };
}
