import Link from "next/link";
import { Car, ArrowRight } from "lucide-react";
import { Badge, buttonVariants } from "@/components/ui";

/**
 * Phase 0 landing placeholder. The full apple.com-style marketing home with the
 * 3D vehicle viewer is Phase 1. For now this routes reviewers to the /styleguide
 * deliverable and states the project's honest positioning.
 */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-full max-w-[1280px] flex-col items-center justify-center px-6 py-24 text-center">
      <div className="mb-6 flex items-center gap-2 text-body-compact font-semibold">
        <Car className="size-6 text-accent" />
        DriveShare
      </div>
      <Badge tone="neutral" className="mb-6">
        Phase 0 · Foundation
      </Badge>
      <h1 className="max-w-3xl text-display text-ink">
        Peer-to-peer self-drive, done properly.
      </h1>
      <p className="mt-6 max-w-xl text-body text-ink-secondary">
        A production-style marketplace portfolio build. Every core flow persists
        real state; every external integration is clearly marked as simulated.
        The design system is live now — the marketplace lands in Phase 1.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/styleguide"
          className={buttonVariants({ shape: "pill", size: "lg" })}
        >
          View the style guide <ArrowRight className="size-4" />
        </Link>
      </div>
      <p className="mt-16 max-w-md text-caption text-ink-tertiary">
        Portfolio demonstration with simulated integrations. All vehicles are
        generic body types with fictional trim names; no manufacturer marks or
        real identities are used.
      </p>
    </main>
  );
}
