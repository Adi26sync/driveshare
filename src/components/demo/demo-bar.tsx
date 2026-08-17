"use client";

import { useTransition } from "react";
import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { Segmented } from "@/components/ui";
import { impersonateRole } from "@/modules/auth/actions";
import type { AppRole } from "@/db/schema";

/**
 * Persistent demo-mode bar (build-prompt §4). One-click Guest/Host/Admin
 * switching via the real impersonation server action — each switch re-signs the
 * session server-side, so the role change is authoritative, not cosmetic.
 */
export function DemoBar({ currentRole }: { currentRole?: AppRole }) {
  const [pending, startTransition] = useTransition();
  const role = currentRole ?? "guest";

  const roleHome: Record<AppRole, string> = {
    guest: "/trips",
    host: "/host",
    admin: "/admin",
  };

  return (
    <div className="w-full border-b border-separator bg-[#1D1D1F] text-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-6 py-2">
        <div className="flex items-center gap-2 text-caption">
          <FlaskConical className="size-3.5 text-white/70" aria-hidden />
          <span className="font-semibold">Demo mode</span>
          <span className="text-white/60">
            · viewing as {role}
            {pending ? " · switching…" : ""}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Segmented
            name="demo-role"
            size="sm"
            aria-label="Switch demo role"
            value={role}
            onValueChange={(next) =>
              startTransition(() => {
                void impersonateRole(next);
              })
            }
            options={[
              { value: "guest", label: "Guest" },
              { value: "host", label: "Host" },
              { value: "admin", label: "Admin" },
            ]}
          />
          <Link
            href={roleHome[role]}
            className="text-caption text-white/70 underline-offset-4 hover:text-white hover:underline"
          >
            Go to {role} area →
          </Link>
        </div>
      </div>
    </div>
  );
}
