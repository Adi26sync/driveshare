"use server";

import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Booking } from "@/db/schema";
import { getCurrentDbUser } from "@/modules/auth/current-user";
import { ConflictError, NotFoundError } from "@/modules/booking/service";
import {
  completePreInspection,
  unlockAndStart,
  extendTrip,
  endTrip,
  submitPostInspection,
} from "./service";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

/**
 * Authorize that the current user owns this booking (or is an admin). Every
 * trip mutation re-checks this server-side — a guest can only act on their own
 * booking (build-prompt §1.2).
 */
async function authorizeOwner(
  bookingId: string,
): Promise<{ booking: Booking; actorId: string } | { error: string }> {
  const user = await getCurrentDbUser();
  if (!user) return { error: "Switch to the Guest role to manage this trip." };
  const [booking] = await db()
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.id, bookingId))
    .limit(1);
  if (!booking) return { error: "Booking not found." };
  if (booking.guestId !== user.id && user.role !== "admin")
    return { error: "You don't have access to this booking." };
  return { booking, actorId: user.id };
}

function toMessage(err: unknown): string {
  if (err instanceof ConflictError || err instanceof NotFoundError)
    return err.message;
  console.error("trip action failed", err);
  return "Something went wrong. Please try again.";
}

export async function preInspectAction(bookingId: string): Promise<Result> {
  const auth = await authorizeOwner(bookingId);
  if ("error" in auth) return { ok: false, error: auth.error };
  try {
    await completePreInspection(auth.booking.id, auth.actorId);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: toMessage(err) };
  }
}

export async function unlockStartAction(bookingId: string): Promise<Result> {
  const auth = await authorizeOwner(bookingId);
  if ("error" in auth) return { ok: false, error: auth.error };
  try {
    await unlockAndStart(auth.booking.id, auth.actorId);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: toMessage(err) };
  }
}

export async function extendAction(
  bookingId: string,
  addHours: number,
): Promise<Result<{ addTotalPaise: number }>> {
  const auth = await authorizeOwner(bookingId);
  if ("error" in auth) return { ok: false, error: auth.error };
  try {
    const { addTotal } = await extendTrip(
      auth.booking.id,
      auth.actorId,
      addHours,
    );
    return { ok: true, addTotalPaise: addTotal };
  } catch (err) {
    return { ok: false, error: toMessage(err) };
  }
}

export async function endTripAction(
  bookingId: string,
  endOdometerKm: number,
): Promise<Result<{ distanceKm: number }>> {
  const auth = await authorizeOwner(bookingId);
  if ("error" in auth) return { ok: false, error: auth.error };
  try {
    const { distance } = await endTrip(
      auth.booking.id,
      auth.actorId,
      endOdometerKm,
    );
    return { ok: true, distanceKm: distance };
  } catch (err) {
    return { ok: false, error: toMessage(err) };
  }
}

export async function postInspectAction(
  bookingId: string,
): Promise<
  Result<{
    outcome: "clean" | "damage";
    findings: number;
    reviewRequired: boolean;
  }>
> {
  const auth = await authorizeOwner(bookingId);
  if ("error" in auth) return { ok: false, error: auth.error };
  try {
    const comparison = await submitPostInspection(
      auth.booking.id,
      auth.actorId,
    );
    return {
      ok: true,
      outcome: comparison.outcome,
      findings: comparison.findings.length,
      reviewRequired: comparison.reviewRequired,
    };
  } catch (err) {
    return { ok: false, error: toMessage(err) };
  }
}
