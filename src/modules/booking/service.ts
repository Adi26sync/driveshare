import { and, desc, eq, or } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Booking } from "@/db/schema";
import { computeQuote } from "@/modules/pricing/quote";
import { splitBooking } from "@/modules/payments/ledger";
import {
  getPaymentProvider,
  PaymentError,
  type PaymentScenario,
} from "@/modules/payments/provider";
import { assertTransition } from "./state-machine";

export class ConflictError extends Error {
  constructor(message = "Those dates are no longer available for this car.") {
    super(message);
    this.name = "ConflictError";
  }
}
export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

function genReference(): string {
  return `BK-${Math.floor(1000 + Math.random() * 8999)}`;
}

function isOverlapViolation(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  return code === "23P01" || code === "23505"; // exclusion or unique violation
}

export interface CreateBookingInput {
  vehicleId: string;
  guestId: string;
  start: string | Date;
  end: string | Date;
  idempotencyKey: string;
  scenario?: PaymentScenario;
}

/**
 * Create a booking. The slot is reserved inside a transaction whose DB-level
 * exclusion constraint guarantees no two held bookings overlap (build-prompt
 * §1.3); payment runs against the swappable provider; on success the ledger is
 * written and the booking confirmed; on payment failure the slot is released.
 * Idempotency-keyed so a double-clicked "Pay" never creates two bookings.
 */
export async function createBooking(
  input: CreateBookingInput,
): Promise<{ booking: Booking; reused: boolean }> {
  const database = db();

  // Idempotency — return the existing booking on replay.
  const [existing] = await database
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.idempotencyKey, input.idempotencyKey))
    .limit(1);
  if (existing) return { booking: existing, reused: true };

  const [vehicle] = await database
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, input.vehicleId))
    .limit(1);
  if (!vehicle) throw new NotFoundError("Vehicle not found");
  if (vehicle.status !== "listed")
    throw new ConflictError("This car isn't available for booking right now.");

  const quote = computeQuote({
    dailyRatePaise: vehicle.dailyRatePaise,
    depositPaise: vehicle.depositPaise,
    cleaningFeePaise: vehicle.cleaningFeePaise,
    start: input.start,
    end: input.end,
  });

  // 1) Reserve the slot. The exclusion constraint enforces non-overlap.
  let booking: Booking;
  try {
    booking = await database.transaction(async (tx) => {
      const [b] = await tx
        .insert(schema.bookings)
        .values({
          reference: genReference(),
          guestId: input.guestId,
          hostId: vehicle.hostId,
          vehicleId: vehicle.id,
          status: "payment_authorized",
          startAt: new Date(input.start),
          endAt: new Date(input.end),
          baseRentalPaise: quote.baseRentalPaise,
          extrasPaise: quote.cleaningFeePaise,
          serviceFeePaise: quote.serviceFeePaise,
          taxPaise: quote.taxPaise,
          totalPaise: quote.totalPaise,
          depositPaise: quote.depositPaise,
          idempotencyKey: input.idempotencyKey,
        })
        .returning();
      await tx.insert(schema.bookingEvents).values({
        bookingId: b.id,
        type: "created",
        toStatus: "payment_authorized",
        actorType: "guest",
        actorId: input.guestId,
        reason: "Slot reserved pending payment",
      });
      return b;
    });
  } catch (err) {
    if (isOverlapViolation(err)) throw new ConflictError();
    throw err;
  }

  // 2) Charge via the (simulated) provider.
  try {
    const provider = getPaymentProvider();
    const charge = await provider.charge({
      amountPaise: quote.totalPaise,
      idempotencyKey: `${input.idempotencyKey}:pay`,
      scenario: input.scenario,
    });

    // 3) Confirm: payment, deposit hold, ledger, transition.
    const split = splitBooking({
      totalPaise: quote.totalPaise,
      baseRentalPaise: quote.baseRentalPaise,
    });
    await database.transaction(async (tx) => {
      await tx.insert(schema.payments).values({
        bookingId: booking.id,
        provider: provider.id,
        providerRef: charge.providerRef,
        amountPaise: quote.totalPaise,
        status: "captured",
        idempotencyKey: `${input.idempotencyKey}:pay`,
      });
      await tx.insert(schema.deposits).values({
        bookingId: booking.id,
        amountPaise: quote.depositPaise,
        heldPaise: quote.depositPaise,
        status: "held",
      });
      await tx.insert(schema.ledgerEntries).values([
        {
          referenceType: "booking",
          referenceId: booking.reference,
          account: "guest",
          direction: "debit",
          amountPaise: split.guestChargePaise,
          memo: `Guest charge captured (${booking.reference})`,
        },
        {
          referenceType: "booking",
          referenceId: booking.reference,
          account: "host",
          direction: "credit",
          amountPaise: split.hostEarningPaise,
          memo: `Host earnings — 60% of base rental (${booking.reference})`,
        },
        {
          referenceType: "booking",
          referenceId: booking.reference,
          account: "platform",
          direction: "credit",
          amountPaise: split.platformRevenuePaise,
          memo: `Platform service fee + commission (${booking.reference})`,
        },
      ]);
      assertTransition("payment_authorized", "confirmed");
      await tx
        .update(schema.bookings)
        .set({ status: "confirmed" })
        .where(eq(schema.bookings.id, booking.id));
      await tx.insert(schema.bookingEvents).values({
        bookingId: booking.id,
        type: "payment_captured",
        fromStatus: "payment_authorized",
        toStatus: "confirmed",
        actorType: "system",
        reason: "Payment captured, booking confirmed",
        metadata: { providerRef: charge.providerRef },
      });
    });

    return { booking: { ...booking, status: "confirmed" }, reused: false };
  } catch (err) {
    // Release the slot on payment failure so it doesn't stay held.
    await database.transaction(async (tx) => {
      await tx
        .update(schema.bookings)
        .set({ status: "cancelled_by_platform" })
        .where(eq(schema.bookings.id, booking.id));
      await tx.insert(schema.bookingEvents).values({
        bookingId: booking.id,
        type: "payment_failed",
        fromStatus: "payment_authorized",
        toStatus: "cancelled_by_platform",
        actorType: "system",
        reason: err instanceof PaymentError ? err.message : "Payment failed",
      });
    });
    throw err;
  }
}

/* ---------------------------------------------------------------- fetchers */

export async function getBookingByReference(reference: string) {
  const [booking] = await db()
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.reference, reference))
    .limit(1);
  return booking ?? null;
}

export async function getBookingDetail(reference: string) {
  const booking = await getBookingByReference(reference);
  if (!booking) return null;

  const [vehicle] = await db()
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, booking.vehicleId))
    .limit(1);

  const events = await db()
    .select()
    .from(schema.bookingEvents)
    .where(eq(schema.bookingEvents.bookingId, booking.id))
    .orderBy(desc(schema.bookingEvents.createdAt));

  const [trip] = await db()
    .select()
    .from(schema.trips)
    .where(eq(schema.trips.bookingId, booking.id))
    .limit(1);

  const inspections = await db()
    .select()
    .from(schema.inspections)
    .where(eq(schema.inspections.bookingId, booking.id));

  return { booking, vehicle, events, trip: trip ?? null, inspections };
}

export async function listGuestBookings(guestId: string) {
  const rows = await db()
    .select({
      booking: schema.bookings,
      vehicle: schema.vehicles,
    })
    .from(schema.bookings)
    .innerJoin(
      schema.vehicles,
      eq(schema.bookings.vehicleId, schema.vehicles.id),
    )
    .where(eq(schema.bookings.guestId, guestId))
    .orderBy(desc(schema.bookings.createdAt));
  return rows;
}

export async function listHostBookings(hostId: string) {
  return db()
    .select({
      booking: schema.bookings,
      vehicle: schema.vehicles,
    })
    .from(schema.bookings)
    .innerJoin(
      schema.vehicles,
      eq(schema.bookings.vehicleId, schema.vehicles.id),
    )
    .where(eq(schema.bookings.hostId, hostId))
    .orderBy(desc(schema.bookings.createdAt));
}

/** Find the guest's current active trip (for the "resume trip" surface). */
export async function getActiveTripBooking(guestId: string) {
  const [row] = await db()
    .select()
    .from(schema.bookings)
    .where(
      and(
        eq(schema.bookings.guestId, guestId),
        or(
          eq(schema.bookings.status, "trip_active"),
          eq(schema.bookings.status, "ready_for_pickup"),
          eq(schema.bookings.status, "pre_trip"),
        ),
      ),
    )
    .limit(1);
  return row ?? null;
}
