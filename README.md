# 🚚 Biyahero — Logistics OS for growing businesses

An end-to-end logistics management platform built to sell to small and medium
courier/delivery businesses. Booking, real-time tracking, route optimization,
proof of delivery, COD reconciliation, billing, fleet, drivers, CRM, and
reports — **all in one dashboard**.

Built with **Next.js 16 (App Router)**, **Supabase**, **TypeScript**, and **Tailwind v4**.

> **Runs instantly with zero setup** — a built-in **demo mode** ships with
> realistic sample data. Add your Supabase keys whenever you're ready to connect
> a live database.

---

## ✨ Features

| # | Module | Where |
|---|--------|-------|
| 1 | **Order & Booking Management** — self-service online booking form, centralized orders dashboard, auto-assignment to the nearest driver | `/book`, `/bookings`, `/orders` |
| 2 | **Real-time Tracking & GPS** — live truck/rider location, shareable tracking link, ETA | `/tracking`, `/track/[code]` |
| 3 | **Route Optimization** — nearest-neighbor auto-suggest, multi-stop planning | `/routes` |
| 4 | **Proof of Delivery** — e-signature (canvas), photo, GPS + timestamp, auto status update | order detail → POD, `/pod` |
| 5 | **COD & Payment Reconciliation** — COD per rider, auto-computed remittance, GCash/Maya/bank | `/cod` |
| 6 | **Billing & Invoicing** — auto invoices, statement of account, outstanding balances, print/PDF | `/invoices` |
| 7 | **Fleet & Maintenance** — PMS schedule, fuel/expense per vehicle, registration/insurance alerts | `/fleet` |
| 8 | **Driver & Staff Management** — attendance, trip logs, on-time rate, COD/commission | `/drivers` |
| 9 | **Reports & Analytics** — sales, expense breakdown, profit margin, top routes/clients | `/reports` |
| 10 | **Customer Database (CRM)** — transaction history, one-click rebooking for regulars | `/customers` |

---

## 🎨 Design system & color psychology

The palette is chosen deliberately for a logistics business:

- **Trust Blue (primary)** — blue dominates logistics branding because it signals **reliability, security, and professionalism** — the first thing an SME needs to trust a courier with their cash and cargo.
- **Momentum Orange (accent)** — conveys **speed, energy, and movement** ("on its way"); used sparingly for primary actions and the *in transit* state.
- **Growth Green (success)** — delivered shipments, COD collected, positive metrics.
- **Slate neutrals + a dark navy sidebar** — a premium **"command-center"** feel that keeps focus on the data.

The UI is fully responsive (desktop sidebar collapses to a drawer on mobile) and
uses professional English throughout.

---

## 🚀 Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). It opens straight to the
dashboard in **demo mode** (in-memory sample data). Click **Reset demo** anytime
to restore the data.

Try it out:
- **Book** → `/book` (a self-service form you can share with customers)
- **Track** → `/track` (try the code `BYH-100001`)
- **Assign + deliver** → open an order, auto-assign, then capture the POD

---

## 🔌 Connecting Supabase (production)

Demo mode is the default. To connect a live database:

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/0001_init.sql` in the Supabase SQL editor
   (multi-tenant schema + Row Level Security + a public `track_order()` function
   + Realtime).
3. Create `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   ```

The app detects automatically whether Supabase is configured
(`src/lib/supabase/config.ts`).

---

## 🏗️ Architecture

```
src/
├── app/
│   ├── (dashboard)/          # authenticated app shell (sidebar + topbar)
│   │   ├── dashboard, bookings, orders, tracking, routes, pod,
│   │   │   cod, invoices, fleet, drivers, customers, reports, settings
│   ├── book/                 # public self-service booking
│   ├── track/[code]/         # public shipment tracking
│   └── actions.ts            # server actions (booking, assign, status, POD, remit…)
├── components/
│   ├── ui/                   # design system (button, card, table, badge…)
│   ├── layout/               # app shell, dark command-center sidebar
│   ├── map/                  # Leaflet + OpenStreetMap (free, no API key)
│   ├── charts/               # SVG donut + bar charts (zero deps)
│   ├── booking, orders, cod, routes, public/
├── lib/
│   ├── types.ts              # domain model (mirrors the SQL schema)
│   ├── data.ts               # data-access API (queries + mutations)
│   ├── analytics.ts          # dashboard KPIs + reports
│   ├── pricing.ts            # shipping fee quote
│   ├── demo/                 # in-memory seed + store (demo mode)
│   └── supabase/             # browser + server clients (auto demo fallback)
└── supabase/migrations/      # Postgres schema + RLS
```

**Design choices**
- **Maps = Leaflet + OpenStreetMap** (free) instead of Google Maps — keeps costs low for SMEs.
- **Multi-tenant** — each business is an `organization`, isolated by RLS.
- **Demo mode** — an in-memory store that lives for the running server; resettable anytime.
- **Server Actions + RSC** — no separate API layer; live updates via `revalidatePath`.

---

## 📦 Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Production server |
| `npm run lint` | ESLint |
