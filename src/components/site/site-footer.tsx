import Link from "next/link";
import { Car } from "lucide-react";

/**
 * Multi-column footer with the required portfolio disclaimer (§3.6).
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-separator bg-subtle">
      <div className="mx-auto max-w-[1280px] px-6 py-12">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-body-compact font-semibold text-ink">
              <Car className="size-5 text-accent" />
              DriveShare
            </div>
            <p className="mt-3 max-w-xs text-caption text-ink-tertiary">
              A production-style peer-to-peer car-sharing marketplace, built as
              a portfolio demonstration.
            </p>
          </div>
          {[
            {
              heading: "Product",
              links: [
                ["Browse cars", "/cars"],
                ["How it works", "/#how"],
                ["Style guide", "/styleguide"],
              ],
            },
            {
              heading: "Hosting",
              links: [
                ["Become a host", "/host"],
                ["Host console", "/host"],
              ],
            },
            {
              heading: "Operations",
              links: [
                ["Admin console", "/admin"],
                ["My trips", "/trips"],
              ],
            },
          ].map((col) => (
            <div key={col.heading}>
              <p className="text-caption font-semibold text-ink">
                {col.heading}
              </p>
              <ul className="mt-3 space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-caption text-ink-secondary transition-colors hover:text-ink"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-separator pt-6 text-caption text-ink-tertiary">
          <p>
            Portfolio demonstration with simulated integrations (KYC, payments,
            GPS, smart lock, insurance, SMS, AI). Not a live regulated rental
            service, and not legal or insurance advice. All vehicles are generic
            body types with fictional trim names — no manufacturer marks,
            licensed designs, or real identities are used.
          </p>
        </div>
      </div>
    </footer>
  );
}
