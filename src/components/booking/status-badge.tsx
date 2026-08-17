import { Badge } from "@/components/ui";
import type { BookingStatus } from "@/db/schema";
import type { BadgeProps } from "@/components/ui";

const MAP: Record<BookingStatus, { label: string; tone: BadgeProps["tone"] }> =
  {
    draft: { label: "Draft", tone: "neutral" },
    payment_pending: { label: "Payment pending", tone: "warning" },
    payment_authorized: { label: "Authorized", tone: "info" },
    confirmed: { label: "Confirmed", tone: "success" },
    pre_trip: { label: "Pre-trip", tone: "info" },
    ready_for_pickup: { label: "Ready for pickup", tone: "info" },
    trip_active: { label: "Trip active", tone: "accent" },
    return_pending: { label: "Return pending", tone: "warning" },
    inspection_pending: { label: "Inspection pending", tone: "warning" },
    dispute_open: { label: "Dispute open", tone: "danger" },
    resolved: { label: "Resolved", tone: "success" },
    completed: { label: "Completed", tone: "success" },
    cancelled_by_guest: { label: "Cancelled", tone: "neutral" },
    cancelled_by_host: { label: "Cancelled by host", tone: "danger" },
    cancelled_by_platform: { label: "Cancelled", tone: "neutral" },
  };

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const { label, tone } = MAP[status];
  return <Badge tone={tone}>{label}</Badge>;
}
