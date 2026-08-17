import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { sql } from "drizzle-orm";
import * as s from "../src/db/schema";

/**
 * Idempotent demo seed (PRD §23). Synthetic data only — no real people, IDs, or
 * card numbers. Rebuilds the exact seeded state, so it doubles as `demo:reset`.
 *
 * Uses its own Neon connection (not the app's db client) so it runs cleanly
 * under tsx without path-alias resolution.
 */

if (typeof globalThis.WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws as unknown as typeof WebSocket;
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env before seeding.");
  process.exit(1);
}

const pool = new Pool({ connectionString: url });
const db = drizzle(pool, { schema: s });

const now = new Date();
const hours = (n: number) => new Date(now.getTime() + n * 3_600_000);
const days = (n: number) => new Date(now.getTime() + n * 86_400_000);

async function main() {
  console.log("→ Resetting tables");
  await db.execute(sql`
    TRUNCATE TABLE
      ${s.auditLog}, ${s.reviews}, ${s.damageItems}, ${s.damageCases},
      ${s.inspections}, ${s.payouts}, ${s.ledgerEntries}, ${s.deposits},
      ${s.payments}, ${s.trips}, ${s.bookingEvents}, ${s.bookings},
      ${s.vehicleDocuments}, ${s.vehicleImages}, ${s.vehicles},
      ${s.hostProfiles}, ${s.cities}, ${s.users}
    RESTART IDENTITY CASCADE
  `);

  // Booking overlap guard at the DB level (build-prompt §1.3): a partial GiST
  // exclusion constraint so two "held" bookings can never overlap on a vehicle.
  console.log("→ Ensuring overlap-exclusion constraint");
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS btree_gist`);
  await db.execute(
    sql`ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_no_overlap`,
  );
  await db.execute(sql`
    ALTER TABLE bookings ADD CONSTRAINT bookings_no_overlap
    EXCLUDE USING gist (
      vehicle_id WITH =,
      tstzrange(start_at, end_at) WITH &&
    ) WHERE (status IN (
      'payment_authorized','confirmed','pre_trip','ready_for_pickup',
      'trip_active','return_pending','inspection_pending'
    ))
  `);

  /* --------------------------------------------------------------- cities */
  console.log("→ Cities");
  await db.insert(s.cities).values([
    {
      id: "bengaluru",
      name: "Bengaluru",
      state: "Karnataka",
      lat: "12.9716",
      lng: "77.5946",
    },
    {
      id: "mumbai",
      name: "Mumbai",
      state: "Maharashtra",
      lat: "19.0760",
      lng: "72.8777",
    },
    {
      id: "delhi",
      name: "New Delhi",
      state: "Delhi",
      lat: "28.6139",
      lng: "77.2090",
    },
  ]);

  /* ---------------------------------------------------------------- users */
  console.log("→ Users");
  const [guest] = await db
    .insert(s.users)
    .values({
      role: "guest",
      name: "Aarav Mehta",
      email: "guest@demo.driveshare.app",
      phone: "+91 90000 00001",
      city: "Bengaluru",
      kycStatus: "verified",
      isDemo: true,
    })
    .returning();

  const [host] = await db
    .insert(s.users)
    .values({
      role: "host",
      name: "Priya Sharma",
      email: "host@demo.driveshare.app",
      phone: "+91 90000 00002",
      city: "Bengaluru",
      kycStatus: "verified",
      isDemo: true,
    })
    .returning();

  await db.insert(s.users).values([
    {
      role: "admin",
      name: "Rohan Verma",
      email: "admin@demo.driveshare.app",
      city: "Bengaluru",
      kycStatus: "verified",
      isDemo: true,
    },
    {
      role: "admin",
      name: "Neha Singh",
      email: "finance@demo.driveshare.app",
      city: "Mumbai",
      kycStatus: "verified",
      isDemo: true,
    },
  ]);

  await db.insert(s.hostProfiles).values({
    userId: host.id,
    bio: "Weekend road-trip enthusiast sharing a small, well-kept fleet across Bengaluru.",
    ratingBps: 4900,
    responseRateBps: 9800,
    tripsHosted: 214,
    superhost: true,
    payoutAccountMasked: "HDFC •••• 4471",
  });

  /* ------------------------------------------------------------- vehicles */
  console.log("→ Vehicles");
  type Seed = {
    title: string;
    bodyType: s.Vehicle["bodyType"];
    fuel: s.Vehicle["fuel"];
    transmission: s.Vehicle["transmission"];
    seats: number;
    year: number;
    color: string;
    reg: string;
    city: string;
    hood: string;
    lat: string;
    lng: string;
    daily: number;
    hourly: number;
    rating: number;
    trips: number;
    status?: s.Vehicle["status"];
    instant?: boolean;
    desc: string;
  };

  const fleet: Seed[] = [
    {
      title: "Aster Hatch 1.2",
      bodyType: "hatchback",
      fuel: "petrol",
      transmission: "manual",
      seats: 5,
      year: 2022,
      color: "#C7332F",
      reg: "KA 01 •• 4471",
      city: "bengaluru",
      hood: "Indiranagar",
      lat: "12.9719",
      lng: "77.6412",
      daily: 185000,
      hourly: 15000,
      rating: 4700,
      trips: 38,
      desc: "Nippy city hatch, easy to park, great for weekend errands and short getaways.",
    },
    {
      title: "Vantis EV 400",
      bodyType: "ev",
      fuel: "electric",
      transmission: "automatic",
      seats: 5,
      year: 2024,
      color: "#2B6CB0",
      reg: "KA 05 •• 9021",
      city: "bengaluru",
      hood: "Koramangala",
      lat: "12.9352",
      lng: "77.6245",
      daily: 320000,
      hourly: 26000,
      rating: 4900,
      trips: 61,
      desc: "400 km range electric with fast charging. Silent, quick, and spotless.",
    },
    {
      title: "Corsa Sedan 1.5",
      bodyType: "sedan",
      fuel: "diesel",
      transmission: "automatic",
      seats: 5,
      year: 2021,
      color: "#1D1D1F",
      reg: "KA 03 •• 1180",
      city: "bengaluru",
      hood: "Whitefield",
      lat: "12.9698",
      lng: "77.7500",
      daily: 245000,
      hourly: 20000,
      rating: 4600,
      trips: 52,
      desc: "Comfortable highway cruiser with big boot — ideal for airport runs.",
    },
    {
      title: "Trailmark SUV 4x4",
      bodyType: "suv",
      fuel: "diesel",
      transmission: "manual",
      seats: 7,
      year: 2020,
      color: "#3B5323",
      reg: "KA 02 •• 7765",
      city: "bengaluru",
      hood: "Hebbal",
      lat: "13.0358",
      lng: "77.5970",
      daily: 410000,
      hourly: 34000,
      rating: 4800,
      trips: 44,
      desc: "Seven-seat 4x4 built for Coorg and Chikmagalur trips. Roof rails included.",
    },
    {
      title: "Breeze Compact SUV",
      bodyType: "compact_suv",
      fuel: "petrol",
      transmission: "automatic",
      seats: 5,
      year: 2023,
      color: "#D98A2B",
      reg: "KA 04 •• 3390",
      city: "bengaluru",
      hood: "JP Nagar",
      lat: "12.9077",
      lng: "77.5850",
      daily: 275000,
      hourly: 22000,
      rating: 4750,
      trips: 29,
      desc: "High seating, easy automatic, sunroof. The all-rounder of the fleet.",
    },
    {
      title: "Aster Hatch 1.0",
      bodyType: "hatchback",
      fuel: "petrol",
      transmission: "manual",
      seats: 5,
      year: 2021,
      color: "#EDEDED",
      reg: "KA 01 •• 5567",
      city: "bengaluru",
      hood: "HSR Layout",
      lat: "12.9121",
      lng: "77.6446",
      daily: 165000,
      hourly: 14000,
      rating: 4550,
      trips: 71,
      desc: "Budget-friendly, frugal, and reliable for daily city driving.",
    },
    {
      title: "Marlin Sedan 1.6",
      bodyType: "sedan",
      fuel: "hybrid",
      transmission: "automatic",
      seats: 5,
      year: 2023,
      color: "#5B6770",
      reg: "MH 01 •• 2245",
      city: "mumbai",
      hood: "Bandra",
      lat: "19.0596",
      lng: "72.8295",
      daily: 300000,
      hourly: 24000,
      rating: 4850,
      trips: 33,
      desc: "Hybrid sedan sipping fuel through Mumbai traffic. Premium interior.",
    },
    {
      title: "Vantis EV 300",
      bodyType: "ev",
      fuel: "electric",
      transmission: "automatic",
      seats: 5,
      year: 2022,
      color: "#6B46C1",
      reg: "MH 02 •• 8890",
      city: "mumbai",
      hood: "Powai",
      lat: "19.1176",
      lng: "72.9060",
      daily: 285000,
      hourly: 23000,
      rating: 4700,
      trips: 47,
      desc: "City EV with 300 km range — perfect for South Bombay day trips.",
    },
    {
      title: "Trailmark SUV Urban",
      bodyType: "suv",
      fuel: "petrol",
      transmission: "automatic",
      seats: 7,
      year: 2022,
      color: "#8B0000",
      reg: "MH 03 •• 1122",
      city: "mumbai",
      hood: "Andheri",
      lat: "19.1197",
      lng: "72.8468",
      daily: 380000,
      hourly: 31000,
      rating: 4650,
      trips: 40,
      desc: "Spacious seven-seater for family weekends to Lonavala and Alibaug.",
    },
    {
      title: "Corsa Sedan 1.4",
      bodyType: "sedan",
      fuel: "petrol",
      transmission: "manual",
      seats: 5,
      year: 2020,
      color: "#0F4C81",
      reg: "DL 01 •• 6634",
      city: "delhi",
      hood: "Saket",
      lat: "28.5245",
      lng: "77.2066",
      daily: 220000,
      hourly: 18000,
      rating: 4500,
      trips: 58,
      desc: "Dependable Delhi sedan for meetings, malls, and the odd Jaipur run.",
    },
    {
      title: "Breeze Compact GT",
      bodyType: "compact_suv",
      fuel: "petrol",
      transmission: "automatic",
      seats: 5,
      year: 2023,
      color: "#B7791F",
      reg: "DL 02 •• 4409",
      city: "delhi",
      hood: "Dwarka",
      lat: "28.5921",
      lng: "77.0460",
      daily: 265000,
      hourly: 21000,
      rating: 4720,
      trips: 26,
      desc: "Turbo compact SUV with a punchy engine and a big panoramic roof.",
    },
    {
      title: "Trailmark SUV Diesel",
      bodyType: "suv",
      fuel: "diesel",
      transmission: "manual",
      seats: 7,
      year: 2019,
      color: "#2D3748",
      reg: "DL 03 •• 7781",
      city: "delhi",
      hood: "Gurugram",
      lat: "28.4595",
      lng: "77.0266",
      daily: 350000,
      hourly: 29000,
      rating: 4600,
      trips: 63,
      status: "maintenance",
      instant: false,
      desc: "Rugged diesel SUV. Currently in scheduled maintenance — back soon.",
    },
  ];

  const vehicleIds: string[] = [];
  for (const v of fleet) {
    const [row] = await db
      .insert(s.vehicles)
      .values({
        hostId: host.id,
        cityId: v.city,
        title: v.title,
        bodyType: v.bodyType,
        fuel: v.fuel,
        transmission: v.transmission,
        seats: v.seats,
        year: v.year,
        odometerKm: 12000 + v.trips * 340,
        colorHex: v.color,
        registrationMasked: v.reg,
        status: v.status ?? "listed",
        instantBook: v.instant ?? true,
        dailyRatePaise: v.daily,
        hourlyRatePaise: v.hourly,
        extraKmRatePaise: v.bodyType === "suv" ? 1800 : 1200,
        includedKmPerDay: 150,
        cleaningFeePaise: 30000,
        depositPaise:
          v.bodyType === "suv" || v.bodyType === "ev" ? 800000 : 500000,
        lat: v.lat,
        lng: v.lng,
        neighborhood: v.hood,
        description: v.desc,
        ratingBps: v.rating,
        tripCount: v.trips,
        outstationAllowed: true,
      })
      .returning();
    vehicleIds.push(row.id);

    await db.insert(s.vehicleImages).values(
      [0, 1, 2].map((angle) => ({
        vehicleId: row.id,
        url: `generated:${angle}`,
        sortOrder: angle,
      })),
    );

    // Documents — one vehicle (index 2, Corsa) has an expiring insurance to
    // drive the compliance scenario.
    const expiringInsurance = vehicleIds.length === 3;
    await db.insert(s.vehicleDocuments).values([
      {
        vehicleId: row.id,
        type: "registration",
        status: "valid",
        expiresAt: days(900),
      },
      {
        vehicleId: row.id,
        type: "insurance",
        status: expiringInsurance ? "expiring" : "valid",
        expiresAt: expiringInsurance ? days(9) : days(300),
      },
      {
        vehicleId: row.id,
        type: "pollution",
        status: "valid",
        expiresAt: days(120),
      },
    ]);

    // A few reviews per vehicle.
    const reviewers = [
      "Karthik R.",
      "Sneha P.",
      "Imran K.",
      "Divya N.",
      "Arjun S.",
    ];
    const bodies = [
      "Spotless car and a super-smooth handover. Would book again.",
      "Exactly as described. Priya was quick to respond and flexible on pickup.",
      "Great condition, full tank, easy unlock. Highly recommend.",
      "Comfortable drive for our weekend trip. No surprises on the bill.",
    ];
    const count = 2 + (v.trips % 3);
    await db.insert(s.reviews).values(
      Array.from({ length: count }, (_, i) => ({
        vehicleId: row.id,
        authorName: reviewers[i % reviewers.length],
        rating: 4 + (i % 2),
        body: bodies[i % bodies.length],
      })),
    );
  }

  /* ---------------------------------------------- scenario: active trip */
  console.log("→ Scenario bookings");
  const activeVehicle = vehicleIds[0];
  const [activeBooking] = await db
    .insert(s.bookings)
    .values({
      reference: "BK-4822",
      guestId: guest.id,
      hostId: host.id,
      vehicleId: activeVehicle,
      status: "trip_active",
      startAt: hours(-3),
      endAt: hours(21),
      baseRentalPaise: 185000,
      serviceFeePaise: 27750,
      taxPaise: 38295,
      totalPaise: 251045,
      depositPaise: 500000,
      idempotencyKey: "seed-active",
    })
    .returning();
  await db.insert(s.bookingEvents).values([
    {
      bookingId: activeBooking.id,
      type: "created",
      toStatus: "confirmed",
      actorType: "guest",
      actorId: guest.id,
    },
    {
      bookingId: activeBooking.id,
      type: "trip_started",
      fromStatus: "ready_for_pickup",
      toStatus: "trip_active",
      actorType: "guest",
      actorId: guest.id,
    },
  ]);
  await db.insert(s.trips).values({
    bookingId: activeBooking.id,
    startedAt: hours(-3),
    startOdometerKm: 24880,
    status: "active",
  });
  await db.insert(s.payments).values({
    bookingId: activeBooking.id,
    provider: "demo",
    providerRef: "demo_pi_active",
    amountPaise: 251045,
    status: "captured",
    idempotencyKey: "seed-active-pay",
  });
  await db.insert(s.deposits).values({
    bookingId: activeBooking.id,
    amountPaise: 500000,
    heldPaise: 500000,
    status: "held",
  });
  await db.insert(s.inspections).values({
    bookingId: activeBooking.id,
    vehicleId: activeVehicle,
    phase: "pre",
    odometerKm: 24880,
    fuelPercent: 90,
    cleanliness: "clean",
    notes:
      "Pre-trip inspection complete. Minor existing scuff on rear bumper noted.",
    photos: [
      { angle: "front", url: "generated:0" },
      { angle: "side", url: "generated:1" },
      { angle: "rear", url: "generated:2" },
    ],
  });

  /* -------------------------- scenario: partial booking (future window) */
  const partialVehicle = vehicleIds[1];
  await db.insert(s.bookings).values({
    reference: "BK-4830",
    guestId: guest.id,
    hostId: host.id,
    vehicleId: partialVehicle,
    status: "confirmed",
    startAt: days(3),
    endAt: days(5),
    baseRentalPaise: 640000,
    serviceFeePaise: 96000,
    taxPaise: 132480,
    totalPaise: 868480,
    depositPaise: 800000,
    idempotencyKey: "seed-partial",
  });

  /* --------------------- scenario: completed booking + ledger + payout */
  const completedVehicle = vehicleIds[4];
  const [completed] = await db
    .insert(s.bookings)
    .values({
      reference: "BK-4790",
      guestId: guest.id,
      hostId: host.id,
      vehicleId: completedVehicle,
      status: "completed",
      startAt: days(-10),
      endAt: days(-8),
      baseRentalPaise: 550000,
      serviceFeePaise: 82500,
      taxPaise: 113850,
      totalPaise: 746350,
      depositPaise: 500000,
      idempotencyKey: "seed-completed",
    })
    .returning();
  await db.insert(s.payments).values({
    bookingId: completed.id,
    provider: "demo",
    providerRef: "demo_pi_completed",
    amountPaise: 746350,
    status: "settled",
    idempotencyKey: "seed-completed-pay",
  });
  await db.insert(s.deposits).values({
    bookingId: completed.id,
    amountPaise: 500000,
    heldPaise: 0,
    status: "released",
    releasedAt: days(-8),
  });
  // Ledger for the completed booking (host earns 60% of base rental).
  const hostEarn = Math.round(550000 * 0.6);
  const platformRev = 746350 - hostEarn;
  await db.insert(s.ledgerEntries).values([
    {
      referenceType: "booking",
      referenceId: completed.reference,
      account: "guest",
      direction: "debit",
      amountPaise: 746350,
      memo: "Guest charge captured (BK-4790)",
    },
    {
      referenceType: "booking",
      referenceId: completed.reference,
      account: "host",
      direction: "credit",
      amountPaise: hostEarn,
      memo: "Host earnings (60% of base rental)",
    },
    {
      referenceType: "booking",
      referenceId: completed.reference,
      account: "platform",
      direction: "credit",
      amountPaise: platformRev,
      memo: "Platform service fee + commission",
    },
  ]);
  await db.insert(s.payouts).values({
    hostId: host.id,
    bookingId: completed.id,
    amountPaise: hostEarn,
    status: "paid",
    scheduledAt: days(-7),
    paidAt: days(-6),
  });
  await db.insert(s.reviews).values({
    bookingId: completed.id,
    vehicleId: completedVehicle,
    authorId: guest.id,
    authorName: "Aarav Mehta",
    rating: 5,
    body: "Fantastic weekend with the Breeze. Smooth booking and a clean handover.",
  });

  /* ----------------------------- scenario: historical damage dispute */
  const damageVehicle = vehicleIds[2];
  const [dispute] = await db
    .insert(s.bookings)
    .values({
      reference: "BK-4771",
      guestId: guest.id,
      hostId: host.id,
      vehicleId: damageVehicle,
      status: "dispute_open",
      startAt: days(-16),
      endAt: days(-14),
      baseRentalPaise: 490000,
      serviceFeePaise: 73500,
      taxPaise: 101430,
      totalPaise: 664930,
      depositPaise: 500000,
      idempotencyKey: "seed-dispute",
    })
    .returning();
  await db.insert(s.payments).values({
    bookingId: dispute.id,
    provider: "demo",
    providerRef: "demo_pi_dispute",
    amountPaise: 664930,
    status: "settled",
    idempotencyKey: "seed-dispute-pay",
  });
  await db.insert(s.deposits).values({
    bookingId: dispute.id,
    amountPaise: 500000,
    heldPaise: 500000,
    status: "held",
  });
  const [dmg] = await db
    .insert(s.damageCases)
    .values({
      reference: "DMG-1042",
      bookingId: dispute.id,
      vehicleId: damageVehicle,
      reporterId: host.id,
      severity: "minor",
      status: "under_review",
      chargedPaise: 0,
    })
    .returning();
  await db.insert(s.damageItems).values({
    damageCaseId: dmg.id,
    component: "Rear left door",
    classification: "scratch",
    aiConfidenceBps: 8400,
    beforeUrl: "generated:1",
    afterUrl: "generated:1",
    bbox: { x: 0.58, y: 0.55, w: 0.16, h: 0.12 },
    estimatePaise: 350000,
  });

  await db.insert(s.auditLog).values({
    actorRole: "system",
    action: "seed.completed",
    entityType: "system",
    reason: "Demo data seeded",
  });

  console.log("✓ Seed complete");
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});
