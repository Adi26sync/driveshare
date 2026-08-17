import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db, schema } from "@/db";
import type { User } from "@/db/schema";

/**
 * Resolve the seeded DB user for the current (impersonated) session. Demo
 * impersonation carries the role's known email, which matches the seed, so this
 * maps a session to its real row — and every server action authorizes off this,
 * never off a client-supplied role/id (build-prompt §1.2).
 */
export async function getCurrentDbUser(): Promise<User | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return null;
  const [user] = await db()
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);
  return user ?? null;
}
