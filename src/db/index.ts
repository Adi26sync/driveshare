import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/lib/env";
import * as schema from "./schema";

/**
 * Drizzle client over node-postgres. The same driver works with both a free
 * Neon connection string and a local docker-compose Postgres, so there's one
 * code path for every environment.
 *
 * The pool is created lazily: Phase 0 ships no live queries, and the app (and
 * the styleguide) must build and run without a DATABASE_URL. The first actual
 * query is what requires the connection string.
 */
let pool: Pool | undefined;

function getPool(): Pool {
  if (!env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and add a Postgres " +
        "connection string (see README for free Neon setup).",
    );
  }
  pool ??= new Pool({ connectionString: env.DATABASE_URL });
  return pool;
}

/**
 * Access the database. Call as `db()` — the pool connects on first use.
 */
export function db() {
  return drizzle(getPool(), { schema });
}

export { schema };
