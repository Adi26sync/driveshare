import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Phase 0 schema — the foundational identity + audit tables only.
 * The full ERD (Vehicle, Booking, Payment, LedgerEntry, DamageCase, …) from
 * PRD §17 is introduced phase by phase as each vertical slice is built.
 */

// Marketplace-facing role. A single user can act as guest and host; `role`
// records their primary capability, checked server-side on every write.
export const appRoleEnum = pgEnum("app_role", ["guest", "host", "admin"]);

export const userStatusEnum = pgEnum("user_status", [
  "active",
  "suspended",
  "pending",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  role: appRoleEnum("role").notNull().default("guest"),
  status: userStatusEnum("status").notNull().default("active"),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  // Marks seeded demo identities so `pnpm demo:reset` can rebuild them cleanly.
  isDemo: text("is_demo"),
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
  actorId: uuid("actor_id"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type AppRole = (typeof appRoleEnum.enumValues)[number];
