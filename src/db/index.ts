import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { env } from "@/lib/env";
import * as schema from "./schema";

/**
 * Drizzle client over the Neon serverless driver. This driver:
 *  - works on Vercel serverless functions (SQL over WebSocket), and
 *  - supports interactive/serializable transactions, which the booking
 *    engine requires (build-prompt §1.3).
 *
 * In Node (local dev, seed scripts) we point the driver at a WebSocket
 * implementation. Node 22+ ships a global WebSocket; older Node uses `ws`.
 * This module is only ever imported server-side, so `ws` never reaches a
 * client bundle.
 */
if (typeof globalThis.WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws as unknown as typeof WebSocket;
}

// Reuse the pool across hot reloads and serverless invocations to avoid
// exhausting Neon's connection limit.
const globalForDb = globalThis as unknown as {
  __drivePool?: Pool;
};

function getPool(): Pool {
  if (!env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Add a Neon (or Postgres) connection string to " +
        ".env — see README for free Neon setup.",
    );
  }
  globalForDb.__drivePool ??= new Pool({ connectionString: env.DATABASE_URL });
  return globalForDb.__drivePool;
}

export type Database = ReturnType<typeof drizzle<typeof schema>>;

/**
 * Access the database. Call as `db()` — the pool connects on first use.
 */
export function db(): Database {
  return drizzle(getPool(), { schema });
}

export { schema };
