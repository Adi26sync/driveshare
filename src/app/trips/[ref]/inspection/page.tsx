import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ScanLine } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { AiComparison } from "@/components/damage/ai-comparison";
import { Badge } from "@/components/ui";
import { getBookingDetail } from "@/modules/booking/service";
import { getDamageByBooking } from "@/modules/damage/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "AI inspection" };

export default async function InspectionPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const data = await getBookingDetail(ref).catch(() => null);
  if (!data || !data.vehicle) notFound();

  const { booking, vehicle } = data;
  const damage = await getDamageByBooking(booking.id).catch(() => null);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[900px] px-6 py-10">
        <Link
          href={`/trips/${ref}`}
          className="text-caption text-ink-secondary hover:text-ink"
        >
          ← Back to trip
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="flex items-center gap-2 text-h1 text-ink">
            <ScanLine className="size-7 text-accent" /> AI inspection
          </h1>
          {damage && (
            <Badge tone="warning">Case {damage.damageCase.reference}</Badge>
          )}
        </div>
        <p className="mt-1 text-body-compact text-ink-secondary">
          {vehicle.title} · {booking.reference}
        </p>

        <div className="mt-8">
          {damage && damage.items.length > 0 ? (
            <>
              <div className="mb-5 rounded-lg bg-warning-tint p-4 text-body-compact text-warning">
                The inspection AI detected{" "}
                {damage.items.length === 1
                  ? "1 new area of damage"
                  : `${damage.items.length} new areas of damage`}{" "}
                between the before and after photos. A damage case is open for
                an operations agent to review; the deposit stays held until
                it&apos;s resolved.
              </div>
              <AiComparison
                colorHex={vehicle.colorHex}
                findings={damage.items.map((it) => ({
                  component: it.component,
                  classification: it.classification,
                  aiConfidenceBps: it.aiConfidenceBps,
                  estimatePaise: it.estimatePaise,
                  bbox: it.bbox as {
                    x: number;
                    y: number;
                    w: number;
                    h: number;
                  } | null,
                }))}
              />
            </>
          ) : (
            <div className="flex items-center gap-3 rounded-lg bg-success-tint p-5">
              <CheckCircle2 className="size-6 text-success" />
              <div>
                <p className="text-body-compact font-semibold text-ink">
                  No new damage detected
                </p>
                <p className="text-body-compact text-ink-secondary">
                  The before/after comparison matched. The deposit was released.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
