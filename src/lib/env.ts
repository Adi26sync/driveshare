import { z } from "zod";

/**
 * Environment validation. Fail fast with a clear message at the boundary
 * (coding-style: validate at system boundaries).
 *
 * Phase 0 has no live DB queries, so DATABASE_URL is optional for now; the db
 * client throws only if something actually tries to query without it. Later
 * phases will make it required.
 */
// Treat empty-string env vars (common in .env files with `KEY=`) as unset.
const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  // Demo-only impersonation + seeded scenarios are gated behind this flag.
  DEMO_MODE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  // Postgres (Neon in prod, docker-compose locally). Optional in Phase 0.
  DATABASE_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  // Auth.js secret. A dev fallback keeps `pnpm dev` frictionless; production
  // must supply a real one.
  AUTH_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "❌ Invalid environment variables:",
    z.treeifyError(parsed.error),
  );
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;

export const isDemoMode = env.DEMO_MODE === true;
