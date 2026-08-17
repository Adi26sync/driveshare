import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Booking, BookingStatus } from "@/db/schema";
import { assertTransition } from "@/modules/booking/state-machine";
import { ConflictError, NotFoundError } from "@/modules/booking/service";
import { splitBooking } from "@/modules/payments/ledger";
import {
  getAiProvider,
  type InspectionComparison,
} from "@/modules/ai/provider";

async function loadBooking(id: string): Promise<Booking> {
  const [b] = await db()
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.id, id))
    .limit(1);
  if (!b) throw new NotFoundError("Booking not found");
  return b;
}

function assertStatus(b: Booking, expected: BookingStatus) {
  if (b.status !== expected)
    throw new ConflictError(
      `This action isn't available — booking is ${b.status}, expected ${expected}.`,
    );
}

/** Pre-trip inspection: record evidence, move confirmed → pre_trip. */
export async function completePreInspection(
  bookingId: string,
  actorId: string,
) {
  const booking = await loadBooking(bookingId);
  assertStatus(booking, "confirmed");
  const [vehicle] = await db()
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, booking.vehicleId))
    .limit(1);

  await db().transaction(async (tx) => {
    await tx.insert(schema.inspections).values({
      bookingId: booking.id,
      vehicleId: booking.vehicleId,
      phase: "pre",
      odometerKm: vehicle?.odometerKm ?? 0,
      fuelPercent: 90,
      cleanliness: "clean",
      notes: "Pre-trip inspection complete (6 exterior angles + interior).",
      photos: [
        { angle: "front", url: "generated:0" },
        { angle: "side", url: "generated:1" },
        { angle: "rear", url: "generated:2" },
      ],
    });
    assertTransition("confirmed", "pre_trip");
    await tx
      .update(schema.bookings)
      .set({ status: "pre_trip" })
      .where(eq(schema.bookings.id, booking.id));
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "pre_inspection",
      fromStatus: "confirmed",
      toStatus: "pre_trip",
      actorType: "guest",
      actorId,
      reason: "Pre-trip inspection completed",
    });
  });
}

/** Smart-lock unlock + start: pre_trip → ready_for_pickup → trip_active. */
export async function unlockAndStart(bookingId: string, actorId: string) {
  const booking = await loadBooking(bookingId);
  assertStatus(booking, "pre_trip");
  const [vehicle] = await db()
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, booking.vehicleId))
    .limit(1);

  await db().transaction(async (tx) => {
    assertTransition("pre_trip", "ready_for_pickup");
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "unlocked",
      fromStatus: "pre_trip",
      toStatus: "ready_for_pickup",
      actorType: "guest",
      actorId,
      reason: "Vehicle unlocked (simulated smart lock)",
    });
    assertTransition("ready_for_pickup", "trip_active");
    await tx
      .update(schema.bookings)
      .set({ status: "trip_active" })
      .where(eq(schema.bookings.id, booking.id));
    await tx.insert(schema.trips).values({
      bookingId: booking.id,
      startedAt: new Date(),
      startOdometerKm: vehicle?.odometerKm ?? 0,
      status: "active",
    });
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "trip_started",
      fromStatus: "ready_for_pickup",
      toStatus: "trip_active",
      actorType: "guest",
      actorId,
      reason: "Trip started",
    });
  });
}

function isOverlapViolation(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  return code === "23P01" || code === "23505";
}

/** Extend an active trip, re-priced. Rejected if it collides with a later booking. */
export async function extendTrip(
  bookingId: string,
  actorId: string,
  addHours: number,
) {
  const booking = await loadBooking(bookingId);
  assertStatus(booking, "trip_active");
  const [vehicle] = await db()
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, booking.vehicleId))
    .limit(1);
  if (!vehicle) throw new NotFoundError("Vehicle not found");

  const addBase = vehicle.hourlyRatePaise * addHours;
  const addService = Math.round((addBase * 1500) / 10000);
  const addTax = Math.round(((addBase + addService) * 1800) / 10000);
  const addTotal = addBase + addService + addTax;
  const newEnd = new Date(
    new Date(booking.endAt).getTime() + addHours * 3_600_000,
  );

  try {
    await db().transaction(async (tx) => {
      await tx
        .update(schema.bookings)
        .set({
          endAt: newEnd,
          baseRentalPaise: booking.baseRentalPaise + addBase,
          serviceFeePaise: booking.serviceFeePaise + addService,
          taxPaise: booking.taxPaise + addTax,
          totalPaise: booking.totalPaise + addTotal,
        })
        .where(eq(schema.bookings.id, booking.id));

      const split = splitBooking({
        totalPaise: addTotal,
        baseRentalPaise: addBase,
      });
      await tx.insert(schema.payments).values({
        bookingId: booking.id,
        provider: "demo",
        providerRef: `demo_pi_ext_${Date.now()}`,
        amountPaise: addTotal,
        status: "captured",
      });
      await tx.insert(schema.ledgerEntries).values([
        {
          referenceType: "booking",
          referenceId: booking.reference,
          account: "guest",
          direction: "debit",
          amountPaise: addTotal,
          memo: `Trip extension +${addHours}h (${booking.reference})`,
        },
        {
          referenceType: "booking",
          referenceId: booking.reference,
          account: "host",
          direction: "credit",
          amountPaise: split.hostEarningPaise,
          memo: `Host earnings — extension (${booking.reference})`,
        },
        {
          referenceType: "booking",
          referenceId: booking.reference,
          account: "platform",
          direction: "credit",
          amountPaise: split.platformRevenuePaise,
          memo: `Platform fee — extension (${booking.reference})`,
        },
      ]);
      await tx.insert(schema.bookingEvents).values({
        bookingId: booking.id,
        type: "trip_extended",
        actorType: "guest",
        actorId,
        reason: `Trip extended by ${addHours} hour${addHours === 1 ? "" : "s"}`,
        metadata: { addHours, addTotal },
      });
    });
  } catch (err) {
    if (isOverlapViolation(err))
      throw new ConflictError(
        "Can't extend — the car is booked right after your trip.",
      );
    throw err;
  }
  return { addTotal, newEnd };
}

/** End the trip: trip_active → return_pending, record distance. */
export async function endTrip(
  bookingId: string,
  actorId: string,
  endOdometerKm: number,
) {
  const booking = await loadBooking(bookingId);
  assertStatus(booking, "trip_active");
  const [trip] = await db()
    .select()
    .from(schema.trips)
    .where(eq(schema.trips.bookingId, booking.id))
    .limit(1);
  const distance = Math.max(
    0,
    endOdometerKm - (trip?.startOdometerKm ?? endOdometerKm),
  );

  await db().transaction(async (tx) => {
    await tx
      .update(schema.trips)
      .set({
        endedAt: new Date(),
        endOdometerKm,
        distanceKm: distance,
        status: "ended",
      })
      .where(eq(schema.trips.bookingId, booking.id));
    assertTransition("trip_active", "return_pending");
    await tx
      .update(schema.bookings)
      .set({ status: "return_pending" })
      .where(eq(schema.bookings.id, booking.id));
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "trip_ended",
      fromStatus: "trip_active",
      toStatus: "return_pending",
      actorType: "guest",
      actorId,
      reason: `Trip ended · ${distance} km driven`,
    });
  });
  return { distance };
}

/**
 * Post-trip inspection + AI comparison. Clean → complete, release deposit,
 * queue host payout. Damage → open a dispute + damage case (deposit stays held
 * until an admin resolves it).
 */
export async function submitPostInspection(
  bookingId: string,
  actorId: string,
): Promise<InspectionComparison> {
  const booking = await loadBooking(bookingId);
  assertStatus(booking, "return_pending");
  const [trip] = await db()
    .select()
    .from(schema.trips)
    .where(eq(schema.trips.bookingId, booking.id))
    .limit(1);

  // Record the post-trip evidence and move into inspection.
  await db().transaction(async (tx) => {
    await tx.insert(schema.inspections).values({
      bookingId: booking.id,
      vehicleId: booking.vehicleId,
      phase: "post",
      odometerKm: trip?.endOdometerKm ?? null,
      fuelPercent: 82,
      cleanliness: "clean",
      notes: "Post-trip inspection submitted (6 exterior angles + interior).",
      photos: [
        { angle: "front", url: "generated:0" },
        { angle: "side", url: "generated:1" },
        { angle: "rear", url: "generated:2" },
      ],
    });
    assertTransition("return_pending", "inspection_pending");
    await tx
      .update(schema.bookings)
      .set({ status: "inspection_pending" })
      .where(eq(schema.bookings.id, booking.id));
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "post_inspection",
      fromStatus: "return_pending",
      toStatus: "inspection_pending",
      actorType: "guest",
      actorId,
      reason: "Post-trip inspection submitted",
    });
  });

  // Run the (simulated) AI comparison outside the transaction.
  const ai = getAiProvider();
  const comparison = await ai.compareInspections({
    bookingReference: booking.reference,
  });

  if (comparison.outcome === "clean") {
    await completeCleanTrip(booking);
  } else {
    await openDamageDispute(booking, comparison);
  }

  return comparison;
}

async function completeCleanTrip(booking: Booking) {
  const split = splitBooking({
    totalPaise: booking.totalPaise,
    baseRentalPaise: booking.baseRentalPaise,
  });
  await db().transaction(async (tx) => {
    assertTransition("inspection_pending", "completed");
    await tx
      .update(schema.bookings)
      .set({ status: "completed" })
      .where(eq(schema.bookings.id, booking.id));
    await tx
      .update(schema.deposits)
      .set({ status: "released", heldPaise: 0, releasedAt: new Date() })
      .where(eq(schema.deposits.bookingId, booking.id));
    await tx.insert(schema.payouts).values({
      hostId: booking.hostId,
      bookingId: booking.id,
      amountPaise: split.hostEarningPaise,
      status: "scheduled",
      scheduledAt: new Date(Date.now() + 2 * 86_400_000),
    });
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "completed",
      fromStatus: "inspection_pending",
      toStatus: "completed",
      actorType: "system",
      reason: "No damage detected — deposit released, payout scheduled",
    });
  });
}

async function openDamageDispute(
  booking: Booking,
  comparison: InspectionComparison,
) {
  const reference = `DMG-${Math.floor(1000 + Math.random() * 8999)}`;
  await db().transaction(async (tx) => {
    const [dmg] = await tx
      .insert(schema.damageCases)
      .values({
        reference,
        bookingId: booking.id,
        vehicleId: booking.vehicleId,
        reporterId: null,
        severity: comparison.findings[0]?.severity ?? "minor",
        status: comparison.reviewRequired ? "under_review" : "reported",
      })
      .returning();
    for (const f of comparison.findings) {
      await tx.insert(schema.damageItems).values({
        damageCaseId: dmg.id,
        component: f.component,
        classification: f.classification,
        aiConfidenceBps: f.confidenceBps,
        beforeUrl: "generated:1",
        afterUrl: "generated:1",
        bbox: f.bbox,
        estimatePaise: f.estimatePaise,
      });
    }
    assertTransition("inspection_pending", "dispute_open");
    await tx
      .update(schema.bookings)
      .set({ status: "dispute_open" })
      .where(eq(schema.bookings.id, booking.id));
    await tx.insert(schema.bookingEvents).values({
      bookingId: booking.id,
      type: "damage_detected",
      fromStatus: "inspection_pending",
      toStatus: "dispute_open",
      actorType: "system",
      reason: `AI flagged ${comparison.findings.length} area(s) — case ${reference} opened`,
      metadata: { reference, findings: comparison.findings.length },
    });
  });
}
