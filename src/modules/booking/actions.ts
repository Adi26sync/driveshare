"use server";

import { getCurrentDbUser } from "@/modules/auth/current-user";
import {
  PaymentError,
  type PaymentScenario,
} from "@/modules/payments/provider";
import { createBooking, ConflictError, NotFoundError } from "./service";

export type BookingActionResult =
  | { ok: true; reference: string }
  | { ok: false; error: string; code?: "conflict" | "payment" | "auth" };

/**
 * Create-booking server action. Authorizes off the server session (must be the
 * Guest role), then delegates to the booking service. Returns a typed result so
 * the checkout UI can render inline errors — never a fake success.
 */
export async function createBookingAction(input: {
  vehicleId: string;
  start: string;
  end: string;
  idempotencyKey: string;
  scenario?: PaymentScenario;
}): Promise<BookingActionResult> {
  const user = await getCurrentDbUser();
  if (!user) {
    return {
      ok: false,
      code: "auth",
      error: "Sign in as the Guest demo role to book.",
    };
  }
  if (user.role !== "guest") {
    return {
      ok: false,
      code: "auth",
      error: `You're viewing as ${user.role}. Switch to the Guest role (top bar) to book.`,
    };
  }

  try {
    const { booking } = await createBooking({
      vehicleId: input.vehicleId,
      guestId: user.id,
      start: input.start,
      end: input.end,
      idempotencyKey: input.idempotencyKey,
      scenario: input.scenario,
    });
    return { ok: true, reference: booking.reference };
  } catch (err) {
    if (err instanceof PaymentError)
      return { ok: false, code: "payment", error: err.message };
    if (err instanceof ConflictError)
      return { ok: false, code: "conflict", error: err.message };
    if (err instanceof NotFoundError) return { ok: false, error: err.message };
    console.error("createBookingAction failed", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
