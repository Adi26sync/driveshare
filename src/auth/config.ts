import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { isDemoMode } from "@/lib/env";
import type { AppRole } from "@/db/schema";

/**
 * Seeded demo identities (PRD §23.1). Synthetic only — no real people.
 * Impersonation signs in as one of these, guarded by DEMO_MODE.
 */
export const DEMO_IDENTITIES: Record<
  AppRole,
  { id: string; name: string; email: string }
> = {
  guest: {
    id: "demo-guest",
    name: "Aarav Mehta",
    email: "guest@demo.driveshare.app",
  },
  host: {
    id: "demo-host",
    name: "Priya Sharma",
    email: "host@demo.driveshare.app",
  },
  admin: {
    id: "demo-admin",
    name: "Rohan Verma",
    email: "admin@demo.driveshare.app",
  },
};

const ROLES: AppRole[] = ["guest", "host", "admin"];

function isRole(value: unknown): value is AppRole {
  return typeof value === "string" && (ROLES as string[]).includes(value);
}

export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/signin" },
  providers: [
    /**
     * Demo-role impersonation. Only functions when DEMO_MODE=true, so it can
     * never grant access in a real deployment. Real OTP/email providers are
     * added behind the same interface in later phases.
     */
    Credentials({
      id: "demo",
      name: "Demo impersonation",
      credentials: { role: {} },
      authorize(raw) {
        if (!isDemoMode) return null;
        const role = raw?.role;
        if (!isRole(role)) return null;
        const identity = DEMO_IDENTITIES[role];
        return { ...identity, role };
      },
    }),
  ],
  callbacks: {
    // Persist role into the JWT, then expose it on the session so every
    // server-side authorization check can read it. The client is never trusted
    // as the source of role (build-prompt §1.2).
    jwt({ token, user }) {
      if (user && "role" in user && isRole(user.role)) {
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (isRole(token.role)) {
        session.user.role = token.role;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
