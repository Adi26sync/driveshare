import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export async function getDamageByBooking(bookingId: string) {
  const [damageCase] = await db()
    .select()
    .from(schema.damageCases)
    .where(eq(schema.damageCases.bookingId, bookingId))
    .limit(1);
  if (!damageCase) return null;
  const items = await db()
    .select()
    .from(schema.damageItems)
    .where(eq(schema.damageItems.damageCaseId, damageCase.id));
  return { damageCase, items };
}

export async function getDamageByReference(reference: string) {
  const [damageCase] = await db()
    .select()
    .from(schema.damageCases)
    .where(eq(schema.damageCases.reference, reference))
    .limit(1);
  if (!damageCase) return null;
  const items = await db()
    .select()
    .from(schema.damageItems)
    .where(eq(schema.damageItems.damageCaseId, damageCase.id));
  const [booking] = await db()
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.id, damageCase.bookingId))
    .limit(1);
  const [vehicle] = await db()
    .select()
    .from(schema.vehicles)
    .where(eq(schema.vehicles.id, damageCase.vehicleId))
    .limit(1);
  return { damageCase, items, booking, vehicle };
}

export async function listOpenDamageCases() {
  return db()
    .select({
      damageCase: schema.damageCases,
      booking: schema.bookings,
      vehicle: schema.vehicles,
    })
    .from(schema.damageCases)
    .innerJoin(
      schema.bookings,
      eq(schema.damageCases.bookingId, schema.bookings.id),
    )
    .innerJoin(
      schema.vehicles,
      eq(schema.damageCases.vehicleId, schema.vehicles.id),
    )
    .orderBy(desc(schema.damageCases.createdAt));
}
