import { auth } from "@/auth";
import type { AppRole } from "@/db/schema";

/**
 * Server-side authorization helpers. Every mutation re-checks actor → resource
 * permission here; the client's claimed role is never trusted (build-prompt §1.2).
 */

export class AuthorizationError extends Error {
  constructor(message = "Not authorized") {
    super(message);
    this.name = "AuthorizationError";
  }
}

/** Returns the current session, or null if signed out. */
export async function getSession() {
  return auth();
}

/** Require any authenticated user. Throws if signed out. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    throw new AuthorizationError("Authentication required");
  }
  return session.user;
}

/** Require a specific role. Throws if signed out or role mismatch. */
export async function requireRole(...roles: AppRole[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    throw new AuthorizationError(
      `Requires role: ${roles.join(" or ")} (actor is ${user.role})`,
    );
  }
  return user;
}
