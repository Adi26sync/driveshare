import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { getVehicleDetail } from "@/modules/marketplace/queries";
import { computeQuote } from "@/modules/pricing/quote";
import { getCurrentDbUser } from "@/modules/auth/current-user";
import { CheckoutClient } from "./checkout-client";

export const dynamic = "force-dynamic";

export const metadata = { title: "Checkout" };

function str(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const start = str(sp.start);
  const end = str(sp.end);

  const data = await getVehicleDetail(id).catch(() => null);
  if (!data || !start || !end) notFound();

  const { vehicle } = data;
  const quote = computeQuote({
    dailyRatePaise: vehicle.dailyRatePaise,
    depositPaise: vehicle.depositPaise,
    cleaningFeePaise: vehicle.cleaningFeePaise,
    start,
    end,
  });

  const user = await getCurrentDbUser();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1000px] px-6 py-10">
        <h1 className="text-h1 text-ink">Confirm and pay</h1>
        <p className="mt-1 text-body-compact text-ink-secondary">
          {vehicle.title} · {vehicle.neighborhood}
        </p>
        <CheckoutClient
          vehicleId={vehicle.id}
          vehicleTitle={vehicle.title}
          colorHex={vehicle.colorHex}
          start={start}
          end={end}
          quote={quote}
          kycVerified={user?.kycStatus === "verified"}
          role={user?.role ?? null}
        />
      </main>
    </>
  );
}
