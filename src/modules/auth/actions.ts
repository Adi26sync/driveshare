"use server";

import { signIn, signOut } from "@/auth";
import { isDemoMode } from "@/lib/env";
import type { AppRole } from "@/db/schema";

/**
 * Demo-role impersonation, guarded by DEMO_MODE. This is the one-click
 * Guest/Host/Admin switch behind the demo bar (build-prompt §4). It refuses to
 * run outside demo mode, so it can never grant access in a real deployment.
 */
export async function impersonateRole(role: AppRole) {
  if (!isDemoMode) {
    throw new Error("Demo impersonation is disabled (DEMO_MODE is not true).");
  }
  await signIn("demo", { role, redirectTo: "/" });
}

export async function endSession() {
  await signOut({ redirectTo: "/" });
}
