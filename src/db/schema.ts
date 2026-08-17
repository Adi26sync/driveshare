import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * DriveShare data model (PRD §17). Money is always an integer number of paise —
 * never a float (build-prompt §1.4). Timestamps are timezone-aware. IDs are
 * UUIDs. `jsonb` holds event metadata and AI bounding boxes.
 */

/* ------------------------------------------------------------------ enums -- */

export const appRoleEnum = pgEnum("app_role", ["guest", "host", "admin"]);
export const userStatusEnum = pgEnum("user_status", [
  "active",
  "suspended",
  "pending",
]);
export const kycStatusEnum = pgEnum("kyc_status", [
  "not_started",
  "documents_submitted",
  "needs_manual_review",
  "verified",
  "rejected",
  "expired",
]);
export const bodyTypeEnum = pgEnum("body_type", [
  "hatchback",
  "sedan",
  "compact_suv",
  "suv",
  "ev",
]);
export const fuelEnum = pgEnum("fuel", [
  "petrol",
  "diesel",
  "electric",
  "hybrid",
]);
export const transmissionEnum = pgEnum("transmission", ["manual", "automatic"]);
export const vehicleStatusEnum = pgEnum("vehicle_status", [
  "draft",
  "in_review",
  "listed",
  "paused",
  "maintenance",
  "suspended",
]);
export const bookingStatusEnum = pgEnum("booking_status", [
  "draft",
  "payment_pending",
  "payment_authorized",
  "confirmed",
  "pre_trip",
  "ready_for_pickup",
  "trip_active",
  "return_pending",
  "inspection_pending",
  "dispute_open",
  "resolved",
  "completed",
  "cancelled_by_guest",
  "cancelled_by_host",
  "cancelled_by_platform",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "initiated",
  "authorized",
  "captured",
  "settled",
  "failed",
  "refund_pending",
  "refunded",
]);
export const depositStatusEnum = pgEnum("deposit_status", [
  "pending",
  "held",
  "partially_charged",
  "charged",
  "released",
]);
export const payoutStatusEnum = pgEnum("payout_status", [
  "pending",
  "scheduled",
  "paid",
  "failed",
  "reversed",
]);
export const damageStatusEnum = pgEnum("damage_status", [
  "reported",
  "evidence_required",
  "under_review",
  "approved",
  "partially_approved",
  "rejected",
  "settled",
  "closed",
]);
export const damageSeverityEnum = pgEnum("damage_severity", [
  "none",
  "minor",
  "moderate",
  "major",
]);
export const ledgerAccountEnum = pgEnum("ledger_account", [
  "platform",
  "host",
  "guest",
  "deposit",
]);
export const ledgerDirectionEnum = pgEnum("ledger_direction", [
  "debit",
  "credit",
]);
export const inspectionPhaseEnum = pgEnum("inspection_phase", ["pre", "post"]);
export const docTypeEnum = pgEnum("doc_type", [
  "registration",
  "insurance",
  "pollution",
  "fitness",
]);
export const docStatusEnum = pgEnum("doc_status", [
  "valid",
  "expiring",
  "expired",
  "missing",
]);

/* ------------------------------------------------------------------ users -- */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  role: appRoleEnum("role").notNull().default("guest"),
  status: userStatusEnum("status").notNull().default("active"),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  city: text("city"),
  kycStatus: kycStatusEnum("kyc_status").notNull().default("not_started"),
  // Marks seeded demo identities so the seed can rebuild them idempotently.
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const cities = pgTable("cities", {
  id: text("id").primaryKey(), // slug, e.g. "bengaluru"
  name: text("name").notNull(),
  state: text("state").notNull(),
  country: text("country").notNull().default("India"),
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  serviceStatus: text("service_status").notNull().default("live"),
});

export const hostProfiles = pgTable("host_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  bio: text("bio"),
  ratingBps: integer("rating_bps").notNull().default(4800), // 4.80★ as basis pts
  responseRateBps: integer("response_rate_bps").notNull().default(9500),
  tripsHosted: integer("trips_hosted").notNull().default(0),
  superhost: boolean("superhost").notNull().default(false),
  payoutAccountMasked: text("payout_account_masked"),
});

/* --------------------------------------------------------------- vehicles -- */

export const vehicles = pgTable("vehicles", {
  id: uuid("id").primaryKey().defaultRandom(),
  hostId: uuid("host_id")
    .notNull()
    .references(() => users.id),
  cityId: text("city_id")
    .notNull()
    .references(() => cities.id),
  // Fictional trim names only — no manufacturer marks (assets guide).
  title: text("title").notNull(), // "Aster Hatch 1.2"
  bodyType: bodyTypeEnum("body_type").notNull(),
  fuel: fuelEnum("fuel").notNull(),
  transmission: transmissionEnum("transmission").notNull(),
  seats: integer("seats").notNull(),
  year: integer("year").notNull(),
  odometerKm: integer("odometer_km").notNull().default(0),
  colorHex: text("color_hex").notNull().default("#1D1D1F"),
  registrationMasked: text("registration_masked").notNull(), // "KA 01 •• 1234"
  status: vehicleStatusEnum("status").notNull().default("listed"),
  instantBook: boolean("instant_book").notNull().default(true),
  // Pricing (paise)
  dailyRatePaise: integer("daily_rate_paise").notNull(),
  hourlyRatePaise: integer("hourly_rate_paise").notNull(),
  weekendMultiplierBps: integer("weekend_multiplier_bps")
    .notNull()
    .default(10000),
  extraKmRatePaise: integer("extra_km_rate_paise").notNull().default(1200),
  includedKmPerDay: integer("included_km_per_day").notNull().default(150),
  cleaningFeePaise: integer("cleaning_fee_paise").notNull().default(30000),
  depositPaise: integer("deposit_paise").notNull().default(500000),
  // Location + description
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  neighborhood: text("neighborhood").notNull(),
  description: text("description"),
  ratingBps: integer("rating_bps").notNull().default(4700),
  tripCount: integer("trip_count").notNull().default(0),
  // Rules
  smokingAllowed: boolean("smoking_allowed").notNull().default(false),
  petsAllowed: boolean("pets_allowed").notNull().default(false),
  outstationAllowed: boolean("outstation_allowed").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const vehicleImages = pgTable("vehicle_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id),
  url: text("url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const vehicleDocuments = pgTable("vehicle_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id),
  type: docTypeEnum("type").notNull(),
  status: docStatusEnum("status").notNull().default("valid"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

/* --------------------------------------------------------------- bookings -- */

export const bookings = pgTable("bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: text("reference").notNull().unique(), // "BK-4821"
  guestId: uuid("guest_id")
    .notNull()
    .references(() => users.id),
  hostId: uuid("host_id")
    .notNull()
    .references(() => users.id),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id),
  status: bookingStatusEnum("status").notNull().default("draft"),
  startAt: timestamp("start_at", { withTimezone: true }).notNull(),
  endAt: timestamp("end_at", { withTimezone: true }).notNull(),
  // Price breakdown (paise)
  currency: text("currency").notNull().default("INR"),
  baseRentalPaise: integer("base_rental_paise").notNull(),
  extrasPaise: integer("extras_paise").notNull().default(0),
  serviceFeePaise: integer("service_fee_paise").notNull(),
  taxPaise: integer("tax_paise").notNull(),
  discountPaise: integer("discount_paise").notNull().default(0),
  totalPaise: integer("total_paise").notNull(),
  depositPaise: integer("deposit_paise").notNull(),
  // Idempotency for create — double-click "Pay" must not create two bookings.
  idempotencyKey: text("idempotency_key").unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const bookingEvents = pgTable("booking_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  type: text("type").notNull(),
  fromStatus: text("from_status"),
  toStatus: text("to_status"),
  actorType: text("actor_type").notNull(), // guest | host | admin | system
  actorId: text("actor_id"),
  reason: text("reason"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const trips = pgTable("trips", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  startedAt: timestamp("started_at", { withTimezone: true }),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  startOdometerKm: integer("start_odometer_km"),
  endOdometerKm: integer("end_odometer_km"),
  distanceKm: integer("distance_km"),
  status: text("status").notNull().default("not_started"),
});

/* --------------------------------------------------------------- payments -- */

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  provider: text("provider").notNull().default("demo"),
  providerRef: text("provider_ref"),
  amountPaise: integer("amount_paise").notNull(),
  status: paymentStatusEnum("status").notNull().default("initiated"),
  method: text("method").notNull().default("card"),
  idempotencyKey: text("idempotency_key").unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const deposits = pgTable("deposits", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  amountPaise: integer("amount_paise").notNull(),
  heldPaise: integer("held_paise").notNull().default(0),
  status: depositStatusEnum("status").notNull().default("pending"),
  releasedAt: timestamp("released_at", { withTimezone: true }),
});

/**
 * Append-only ledger (build-prompt §1.4). Never mutate a historical entry;
 * corrections are new reversal entries citing `reversalOfId`. Every entry
 * references a source event.
 */
export const ledgerEntries = pgTable("ledger_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  referenceType: text("reference_type").notNull(), // booking | payment | ...
  referenceId: text("reference_id").notNull(),
  account: ledgerAccountEnum("account").notNull(),
  direction: ledgerDirectionEnum("direction").notNull(),
  amountPaise: integer("amount_paise").notNull(),
  status: text("status").notNull().default("posted"),
  memo: text("memo").notNull(),
  reversalOfId: uuid("reversal_of_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const payouts = pgTable("payouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  hostId: uuid("host_id")
    .notNull()
    .references(() => users.id),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  amountPaise: integer("amount_paise").notNull(),
  status: payoutStatusEnum("status").notNull().default("pending"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  paidAt: timestamp("paid_at", { withTimezone: true }),
});

/* ------------------------------------------------------ trust / damage -- */

export const inspections = pgTable("inspections", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id),
  phase: inspectionPhaseEnum("phase").notNull(),
  odometerKm: integer("odometer_km"),
  fuelPercent: integer("fuel_percent"),
  cleanliness: text("cleanliness"),
  notes: text("notes"),
  photos: jsonb("photos"), // [{ angle, url }]
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const damageCases = pgTable("damage_cases", {
  id: uuid("id").primaryKey().defaultRandom(),
  reference: text("reference").notNull().unique(), // "DMG-1042"
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id),
  vehicleId: uuid("vehicle_id")
    .notNull()
    .references(() => vehicles.id),
  reporterId: uuid("reporter_id").references(() => users.id),
  severity: damageSeverityEnum("severity").notNull().default("minor"),
  status: damageStatusEnum("status").notNull().default("reported"),
  decision: text("decision"),
  chargedPaise: integer("charged_paise").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const damageItems = pgTable("damage_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  damageCaseId: uuid("damage_case_id")
    .notNull()
    .references(() => damageCases.id),
  component: text("component").notNull(), // "front bumper"
  classification: text("classification").notNull(), // "scratch"
  aiConfidenceBps: integer("ai_confidence_bps").notNull().default(0),
  beforeUrl: text("before_url"),
  afterUrl: text("after_url"),
  bbox: jsonb("bbox"), // { x, y, w, h } normalized 0..1
  estimatePaise: integer("estimate_paise").notNull().default(0),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").references(() => bookings.id),
  vehicleId: uuid("vehicle_id").references(() => vehicles.id),
  authorId: uuid("author_id").references(() => users.id),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(), // 1..5
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Append-only audit trail. Admin/security actions and state transitions write
 * here (build-prompt §1.8). Never mutated after insert.
 */
export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: text("actor_id"),
  actorRole: text("actor_role"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  reason: text("reason"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ----------------------------------------------------------- relations -- */

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  host: one(users, { fields: [vehicles.hostId], references: [users.id] }),
  city: one(cities, { fields: [vehicles.cityId], references: [cities.id] }),
  images: many(vehicleImages),
  documents: many(vehicleDocuments),
  reviews: many(reviews),
}));

export const vehicleImagesRelations = relations(vehicleImages, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [vehicleImages.vehicleId],
    references: [vehicles.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  guest: one(users, { fields: [bookings.guestId], references: [users.id] }),
  host: one(users, { fields: [bookings.hostId], references: [users.id] }),
  vehicle: one(vehicles, {
    fields: [bookings.vehicleId],
    references: [vehicles.id],
  }),
  events: many(bookingEvents),
  payments: many(payments),
}));

/* ------------------------------------------------------------- types -- */

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type AppRole = (typeof appRoleEnum.enumValues)[number];
export type Vehicle = typeof vehicles.$inferSelect;
export type VehicleImage = typeof vehicleImages.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type BookingStatus = (typeof bookingStatusEnum.enumValues)[number];
export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type DamageCase = typeof damageCases.$inferSelect;
export type City = typeof cities.$inferSelect;
