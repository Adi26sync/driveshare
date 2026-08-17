/** Date/time formatting for the display edge. */

const DATE = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
});

const DATE_TIME = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const TIME = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatDate(d: Date | string): string {
  return DATE.format(new Date(d));
}

export function formatDateTime(d: Date | string): string {
  return DATE_TIME.format(new Date(d));
}

export function formatTime(d: Date | string): string {
  return TIME.format(new Date(d));
}

/** Duration between two instants, rounded, as "2 days" / "6 hours". */
export function humanDuration(
  start: Date | string,
  end: Date | string,
): string {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const hours = Math.round(ms / 3_600_000);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

/** Whole days (min 1) for daily pricing. */
export function billableDays(start: Date | string, end: Date | string): number {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, Math.ceil(ms / 86_400_000));
}
