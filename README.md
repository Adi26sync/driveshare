# DriveShare

A **production-style, peer-to-peer self-drive car marketplace** built as a
portfolio product — Guest, Host, and Operations/Admin surfaces around a real
booking engine, an append-only financial ledger, AI-assisted vehicle
inspection, and a trust/dispute workflow.

Every core flow persists real state in PostgreSQL. Every external integration
(KYC, payments, GPS, smart lock, insurance, SMS, AI) is clearly marked
**Simulated** and lives behind a swappable adapter interface. All vehicles are
generic body types with fictional trim names — no manufacturer marks, licensed
designs, or real identities are used.

> Portfolio demonstration. Not a live regulated rental service, not legal or
> insurance advice. "Protection Plan" copy is illustrative, never "insured".

---

## Status — Phase 0 (Foundation) ✅

Phase 0 ships the foundation, not features:

- **Design system** — Apple-style light theme. Tokens (surfaces, accent,
  semantic status, radii, elevation, motion) in `src/app/globals.css`, exposed
  through Tailwind v4.
- **Primitives** — `Button`, `Card`, `Input`, `Segmented`, `Sheet`, `Badge`,
  `SimulatedBadge`, `Table`, `EmptyState`, and the `StateBoundary` primitive
  that implements all nine mandatory screen states (loading, empty, success,
  validation error, server error, permission denied, offline/retry, partial,
  disabled-by-policy).
- **`/styleguide`** — every primitive in every state. The Phase 0 acceptance bar.
- **Database** — Drizzle ORM + Postgres (node-postgres driver; works with free
  Neon _and_ local docker), foundational identity + audit schema.
- **Auth** — Auth.js v5 with a demo-role impersonation provider gated behind
  `DEMO_MODE`, JWT sessions, and server-side role guards (`requireRole`).
- **CI** — typecheck, lint, format check, unit tests (Vitest), production build,
  and Playwright E2E on every push/PR.

Later phases (public marketplace, booking + payments, trip lifecycle, AI
inspection, host console, admin ops console, hardening) are described in
`docs/` / the build prompt.

---

## Stack

| Layer      | Choice                                                       |
| ---------- | ------------------------------------------------------------ |
| Framework  | Next.js 16 (App Router) + React 19 + TypeScript (strict)     |
| Styling    | Tailwind CSS v4, custom Apple design tokens                  |
| Motion     | Motion (Framer Motion) with `prefers-reduced-motion` support |
| Database   | PostgreSQL + Drizzle ORM (node-postgres)                     |
| Auth       | Auth.js v5 (NextAuth) — simulated OTP + demo impersonation   |
| Validation | Zod (one schema, client + server)                            |
| Testing    | Vitest + Testing Library (unit), Playwright (E2E)            |

> The build prompt specified Next.js 15; the scaffold installed the current
> stable Next.js 16, which is a superset of the same App Router paradigm.

### Modular monolith

Domain logic lives in `src/modules/{auth,marketplace,booking,pricing,payments,trust,damage,support,admin,ai}`.
Route handlers stay thin: parse → authorize → delegate → serialize.

---

## Getting started

### 1. Install

```bash
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Then fill in `.env`:

- **`DATABASE_URL`** — a Postgres connection string. Two free options:
  - **Neon (recommended, hosted, free):** create a project at
    [neon.tech](https://neon.tech), copy the _Pooled connection_ string.
  - **Local docker:** run `docker compose up -d`, then use
    `postgresql://driveshare:driveshare@localhost:5432/driveshare`.
- **`AUTH_SECRET`** — generate one with `npx auth secret` (or
  `openssl rand -base64 33`).
- **`DEMO_MODE`** — keep `true` for the portfolio demo.

  > Phase 0 has no live DB queries, so the app builds and runs (including
  > `/styleguide`) without a `DATABASE_URL`. You only need it once later phases
  > read/write data.

### 3. Run

```bash
pnpm dev
```

Open [http://localhost:3000/styleguide](http://localhost:3000/styleguide).

---

## Scripts

| Command            | What it does                             |
| ------------------ | ---------------------------------------- |
| `pnpm dev`         | Start the dev server                     |
| `pnpm build`       | Production build                         |
| `pnpm typecheck`   | `tsc --noEmit`                           |
| `pnpm lint`        | ESLint                                   |
| `pnpm format`      | Prettier write                           |
| `pnpm test`        | Unit tests (Vitest)                      |
| `pnpm test:e2e`    | E2E tests (Playwright)                   |
| `pnpm db:generate` | Generate a Drizzle migration from schema |
| `pnpm db:migrate`  | Apply migrations                         |
| `pnpm db:push`     | Push schema straight to the DB (dev)     |
| `pnpm db:studio`   | Drizzle Studio                           |

---

## Project structure

```
src/
├── app/
│   ├── globals.css              # Apple design tokens + Tailwind theme
│   ├── layout.tsx               # Root layout, self-hosted Inter
│   ├── page.tsx                 # Phase 0 landing
│   ├── styleguide/              # The design-system showcase
│   └── api/auth/[...nextauth]/  # Auth.js route
├── auth/                        # Auth.js config, demo impersonation provider
├── components/ui/               # Design-system primitives
├── db/                          # Drizzle schema + client
├── lib/                         # env validation, cn() util
├── modules/                     # Domain service layers (modular monolith)
└── types/                       # Ambient type augmentation
```

---

## Attribution (3D assets, later phases)

```
3D vehicle models: Quaternius (CC0) via Poly Pizza — poly.pizza
HDRI environments:  Poly Haven (CC0) — polyhaven.com
Surface materials:  ambientCG (CC0) — ambientcg.com
Vehicle spec reference: NHTSA vPIC API (public domain)

All vehicles depicted are generic body types with fictional trim names.
No manufacturer marks, licensed designs, or real vehicle identities are used.
```
