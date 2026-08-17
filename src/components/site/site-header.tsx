import Link from "next/link";
import { Car } from "lucide-react";
import { buttonVariants } from "@/components/ui";

/**
 * Sticky Apple nav (§3.4): material vibrancy, 48px, hairline bottom border,
 * centered muted nav items that darken on hover.
 */
export function SiteHeader() {
  return (
    <header className="material-thick sticky top-0 z-40 border-b border-separator/60">
      <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-body-compact font-semibold text-ink"
        >
          <Car className="size-5 text-accent" />
          DriveShare
        </Link>
        <nav className="hidden items-center gap-7 text-[13px] text-ink-secondary md:flex">
          <Link href="/cars" className="transition-colors hover:text-ink">
            Browse cars
          </Link>
          <Link href="/#how" className="transition-colors hover:text-ink">
            How it works
          </Link>
          <Link href="/host" className="transition-colors hover:text-ink">
            Become a host
          </Link>
          <Link href="/trips" className="transition-colors hover:text-ink">
            My trips
          </Link>
        </nav>
        <Link
          href="/cars"
          className={buttonVariants({ shape: "pill", size: "sm" })}
        >
          Find a car
        </Link>
      </div>
    </header>
  );
}
