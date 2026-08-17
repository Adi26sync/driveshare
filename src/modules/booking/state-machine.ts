import type { BookingStatus } from "@/db/schema";

/**
 * Booking state machine (PRD §11.1), enforced in code — not implied by UI
 * (build-prompt §1.8). Illegal transitions throw. Every legal transition goes
 * through `assertTransition` and is expected to write a BookingEvent row.
 */

export const ALLOWED: Record<BookingStatus, BookingStatus[]> = {
  draft: ["payment_pending", "cancelled_by_guest"],
  payment_pending: ["payment_authorized", "cancelled_by_platform"],
  payment_authorized: ["confirmed", "cancelled_by_platform"],
  confirmed: [
    "pre_trip",
    "cancelled_by_guest",
    "cancelled_by_host",
    "cancelled_by_platform",
  ],
  pre_trip: ["ready_for_pickup", "cancelled_by_guest", "cancelled_by_host"],
  ready_for_pickup: ["trip_active", "cancelled_by_host"],
  trip_active: ["return_pending"],
  return_pending: ["inspection_pending"],
  inspection_pending: ["completed", "dispute_open"],
  dispute_open: ["resolved"],
  resolved: ["completed"],
  completed: [],
  cancelled_by_guest: [],
  cancelled_by_host: [],
  cancelled_by_platform: [],
};

export class IllegalTransitionError extends Error {
  constructor(from: BookingStatus, to: BookingStatus) {
    super(`Illegal booking transition: ${from} → ${to}`);
    this.name = "IllegalTransitionError";
  }
}

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return ALLOWED[from]?.includes(to) ?? false;
}

export function assertTransition(from: BookingStatus, to: BookingStatus): void {
  if (!canTransition(from, to)) throw new IllegalTransitionError(from, to);
}

export const CANCELLED_STATES: BookingStatus[] = [
  "cancelled_by_guest",
  "cancelled_by_host",
  "cancelled_by_platform",
];

export function isCancelled(status: BookingStatus): boolean {
  return CANCELLED_STATES.includes(status);
}

export function isActive(status: BookingStatus): boolean {
  return [
    "payment_authorized",
    "confirmed",
    "pre_trip",
    "ready_for_pickup",
    "trip_active",
    "return_pending",
    "inspection_pending",
  ].includes(status);
}
