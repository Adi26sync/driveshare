"use client";

import * as React from "react";
import { Car, Search, ArrowRight } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Segmented,
  Sheet,
  SimulatedBadge,
  StateBoundary,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type BoundaryState,
} from "@/components/ui";

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-separator py-14">
      <div className="mb-8">
        <p className="text-eyebrow text-accent">{title}</p>
        {description && (
          <p className="mt-2 max-w-2xl text-body text-ink-secondary">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

const SURFACES = [
  {
    name: "canvas",
    var: "--bg-base",
    cls: "bg-canvas border border-separator",
  },
  { name: "subtle", var: "--bg-subtle", cls: "bg-subtle" },
  { name: "elevated", var: "--bg-elevated", cls: "bg-elevated shadow-1" },
  {
    name: "sunken",
    var: "--bg-sunken",
    cls: "bg-sunken border border-separator",
  },
];

const ACCENTS = [
  { name: "accent", cls: "bg-accent" },
  { name: "accent-hover", cls: "bg-accent-hover" },
  { name: "accent-pressed", cls: "bg-accent-pressed" },
  { name: "accent-tint", cls: "bg-accent-tint" },
];

const STATUS = [
  { name: "success", cls: "bg-success", tintCls: "bg-success-tint" },
  { name: "warning", cls: "bg-warning", tintCls: "bg-warning-tint" },
  { name: "danger", cls: "bg-danger", tintCls: "bg-danger-tint" },
  { name: "info", cls: "bg-info", tintCls: "bg-info-tint" },
];

const ALL_STATES: BoundaryState[] = [
  "loading",
  "empty",
  "success",
  "validationError",
  "serverError",
  "permissionDenied",
  "offline",
  "partial",
  "disabled",
];

export function StyleguideClient() {
  const [role, setRole] = React.useState<"guest" | "host" | "admin">("guest");
  const [pricing, setPricing] = React.useState<"hourly" | "daily">("daily");
  const [sheetOpen, setSheetOpen] = React.useState(false);

  return (
    <div>
      {/* Sticky nav — material vibrancy, hairline appears on scroll (§3.4) */}
      <header className="material-thick sticky top-0 z-40 border-b border-separator/60">
        <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between px-6">
          <div className="flex items-center gap-2 text-body-compact font-semibold">
            <Car className="size-5 text-accent" />
            DriveShare
            <span className="text-ink-tertiary">/ Style guide</span>
          </div>
          <nav className="hidden items-center gap-6 text-caption text-ink-secondary md:flex">
            <a className="transition-colors hover:text-ink" href="#foundations">
              Foundations
            </a>
            <a className="transition-colors hover:text-ink" href="#buttons">
              Buttons
            </a>
            <a className="transition-colors hover:text-ink" href="#forms">
              Forms
            </a>
            <a className="transition-colors hover:text-ink" href="#states">
              States
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6 pb-24">
        {/* Hero */}
        <div className="py-16">
          <p className="text-eyebrow text-accent">Phase 0 · Design system</p>
          <h1 className="mt-3 text-display text-ink">
            The DriveShare
            <br />
            design language.
          </h1>
          <p className="mt-6 max-w-xl text-body text-ink-secondary">
            Apple-calm, materially subtle, typographically confident. Every
            primitive below is a real, themed component — not a mockup. This
            page is the acceptance bar for Phase 0.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button shape="pill" size="lg">
              Browse cars
            </Button>
            <Button shape="pill" size="lg" variant="secondary">
              Become a host <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>

        {/* FOUNDATIONS */}
        <Section
          id="foundations"
          title="Foundations"
          description="Surfaces, accent, and semantic status. Muted, iOS-derived — never neon."
        >
          <div className="grid gap-8">
            <div>
              <p className="mb-3 text-caption font-semibold text-ink-secondary">
                Surfaces
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {SURFACES.map((s) => (
                  <div key={s.name}>
                    <div className={`h-20 rounded-lg ${s.cls}`} />
                    <p className="mt-2 text-caption text-ink">{s.name}</p>
                    <p className="text-caption text-ink-tertiary">{s.var}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-caption font-semibold text-ink-secondary">
                Accent
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {ACCENTS.map((a) => (
                  <div key={a.name}>
                    <div className={`h-20 rounded-lg ${a.cls}`} />
                    <p className="mt-2 text-caption text-ink">{a.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-caption font-semibold text-ink-secondary">
                Semantic status (solid + tint)
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {STATUS.map((s) => (
                  <div key={s.name}>
                    <div className="flex h-20 overflow-hidden rounded-lg">
                      <div className={`flex-1 ${s.cls}`} />
                      <div className={`flex-1 ${s.tintCls}`} />
                    </div>
                    <p className="mt-2 text-caption text-ink">{s.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-caption font-semibold text-ink-secondary">
                Elevation
              </p>
              <div className="grid grid-cols-3 gap-4">
                {["shadow-1", "shadow-2", "shadow-3"].map((s) => (
                  <div key={s} className={`h-20 rounded-lg bg-elevated ${s}`}>
                    <p className="p-3 text-caption text-ink-tertiary">{s}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* TYPOGRAPHY */}
        <Section
          id="type"
          title="Typography"
          description="SF Pro on Apple hardware, self-hosted Inter elsewhere. Tighter tracking as size grows; sentence case, never Title Case."
        >
          <div className="space-y-4">
            <p className="text-display text-ink">Display 80/1.05</p>
            <p className="text-h1 text-ink">H1 page title 40/1.1</p>
            <p className="text-h2 text-ink">H2 section 28/1.2</p>
            <p className="text-h3 text-ink">H3 card title 20/1.3</p>
            <p className="text-body text-ink">
              Body 17/1.5 — the primary reading size across marketing and detail
              pages.
            </p>
            <p className="text-body-compact text-ink">
              Body compact 15/1.45 — dashboards and dense operational tables.
            </p>
            <p className="text-caption text-ink-secondary">
              Caption / meta 13/1.4
            </p>
            <p className="text-eyebrow text-ink-tertiary">Eyebrow label 12</p>
            <p className="tnum text-h2 text-ink">₹ 12,480.00 · 48,215 km</p>
          </div>
        </Section>

        {/* BUTTONS */}
        <Section
          id="buttons"
          title="Buttons"
          description="Pill for marketing CTAs, md radius for app actions. Hover lightens + lifts; active presses in."
        >
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="tertiary">
                Learn more <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button shape="pill">Pill CTA</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button isLoading>Processing</Button>
              <Button disabled>Disabled</Button>
              <Button variant="secondary" disabled>
                Disabled
              </Button>
            </div>
          </div>
        </Section>

        {/* BADGES */}
        <Section
          id="badges"
          title="Badges & simulated markers"
          description="Tinted background + solid semantic text. Every simulated integration wears the Simulated marker."
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge>Neutral</Badge>
            <Badge tone="accent" dot>
              Instant book
            </Badge>
            <Badge tone="success" dot>
              Verified
            </Badge>
            <Badge tone="warning" dot>
              Expiring
            </Badge>
            <Badge tone="danger" dot>
              Blocked
            </Badge>
            <Badge tone="info">Info</Badge>
            <SimulatedBadge />
            <SimulatedBadge label="Simulated payment" />
          </div>
        </Section>

        {/* FORMS */}
        <Section
          id="forms"
          title="Forms & controls"
          description="44px inputs, sunken fill, accent focus ring, inline validation below the field. Segmented controls spring between options."
        >
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <Input
                label="Pickup city"
                placeholder="Bengaluru"
                defaultValue="Bengaluru"
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                hint="We'll only use this for booking updates."
              />
              <Input
                label="Driving licence number"
                defaultValue="KA0120"
                error="Licence number looks too short."
              />
              <Input
                label="Disabled field"
                disabled
                placeholder="Unavailable"
              />
            </div>
            <div className="space-y-6">
              <div>
                <p className="mb-2 text-caption font-semibold text-ink-secondary">
                  Demo role switcher (guest / host / admin)
                </p>
                <Segmented
                  name="role"
                  aria-label="Demo role"
                  value={role}
                  onValueChange={setRole}
                  options={[
                    { value: "guest", label: "Guest" },
                    { value: "host", label: "Host" },
                    { value: "admin", label: "Admin" },
                  ]}
                />
                <p className="mt-2 text-caption text-ink-tertiary">
                  Selected: {role}
                </p>
              </div>
              <div>
                <p className="mb-2 text-caption font-semibold text-ink-secondary">
                  Pricing toggle
                </p>
                <Segmented
                  name="pricing"
                  size="sm"
                  aria-label="Pricing period"
                  value={pricing}
                  onValueChange={setPricing}
                  options={[
                    { value: "hourly", label: "Hourly" },
                    { value: "daily", label: "Daily" },
                  ]}
                />
              </div>
              <Button onClick={() => setSheetOpen(true)} variant="secondary">
                Open a sheet
              </Button>
            </div>
          </div>
        </Section>

        {/* CARDS */}
        <Section
          id="cards"
          title="Cards"
          description="Elevated, large radius, soft shadow, no visible border. Interactive cards lift on hover."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card interactive>
              <div className="aspect-[16/10] rounded-t-lg bg-subtle" />
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Aster Hatch 1.2</CardTitle>
                  <Badge tone="accent">Instant</Badge>
                </div>
                <CardDescription>
                  Hatchback · Petrol · 5 seats · Indiranagar
                </CardDescription>
              </CardHeader>
              <CardFooter className="justify-between">
                <span className="tnum text-h3">
                  ₹1,850
                  <span className="text-caption text-ink-tertiary"> /day</span>
                </span>
                <Button size="sm">Book</Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Static card</CardTitle>
                <CardDescription>
                  No hover lift — used for content panels and forms.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-body-compact text-ink-secondary">
                  Whitespace is the primary design element. When a screen feels
                  wrong, the answer is usually more space and less border.
                </p>
              </CardContent>
            </Card>

            <Card interactive>
              <CardHeader>
                <CardTitle>Protection plan</CardTitle>
                <CardDescription>Illustrative — not insurance.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-body-compact">
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Deductible</span>
                  <span className="tnum">₹15,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Deposit</span>
                  <span className="tnum">₹5,000</span>
                </div>
              </CardContent>
              <CardFooter>
                <SimulatedBadge label="Illustrative" />
              </CardFooter>
            </Card>
          </div>
        </Section>

        {/* TABLE */}
        <Section
          id="table"
          title="Admin table"
          description="Hairline horizontal separators, sunken sticky header, 52px rows, right-aligned tabular money."
        >
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead numeric>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  {
                    id: "BK-4821",
                    guest: "Aarav Mehta",
                    status: <Badge tone="success">Completed</Badge>,
                    total: "₹4,720.00",
                  },
                  {
                    id: "BK-4822",
                    guest: "Priya Nair",
                    status: <Badge tone="accent">Active</Badge>,
                    total: "₹2,150.00",
                  },
                  {
                    id: "BK-4823",
                    guest: "Rohan Verma",
                    status: <Badge tone="warning">Dispute open</Badge>,
                    total: "₹8,930.00",
                  },
                ].map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium tabular-nums">
                      {r.id}
                    </TableCell>
                    <TableCell>{r.guest}</TableCell>
                    <TableCell>{r.status}</TableCell>
                    <TableCell numeric>{r.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </Section>

        {/* STATES */}
        <Section
          id="states"
          title="The nine mandatory states"
          description="Every key screen must render each of these (PRD §22.3). One shared StateBoundary primitive makes it cheap."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_STATES.map((s) => (
              <div key={s}>
                <p className="mb-2 text-caption font-semibold text-ink-secondary">
                  {s}
                </p>
                <Card className="min-h-[190px]">
                  <StateBoundary
                    state={s}
                    onRetry={() => {}}
                    partialNotice="Showing cached results — live sync failed."
                  >
                    <div className="p-6">
                      <p className="text-body-compact text-ink">
                        Content renders here when the boundary is in a{" "}
                        <code className="rounded bg-subtle px-1">success</code>{" "}
                        or{" "}
                        <code className="rounded bg-subtle px-1">partial</code>{" "}
                        state.
                      </p>
                    </div>
                  </StateBoundary>
                </Card>
              </div>
            ))}
          </div>
        </Section>

        {/* EMPTY STATE */}
        <Section
          id="empty"
          title="Empty state"
          description="A muted glyph, one headline, one secondary line, one action. Never a bare 'No data'."
        >
          <Card>
            <EmptyState
              icon={<Search />}
              title="No cars match those filters"
              description="Try widening your dates or removing a filter to see more of the fleet."
              action={<Button variant="secondary">Clear filters</Button>}
            />
          </Card>
        </Section>
      </main>

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Confirm your booking"
        description="This sheet slides up on mobile and centers on desktop."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setSheetOpen(false)}>Confirm</Button>
          </>
        }
      >
        <div className="space-y-3 text-body-compact text-ink-secondary">
          <p>
            Escape closes it, the scrim closes it, body scroll is locked while
            it&apos;s open.
          </p>
          <div className="flex items-center gap-2">
            <SimulatedBadge label="Simulated payment" />
            <span>No real charge is made.</span>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
