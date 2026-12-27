# CourierFlow

CourierFlow is a logistics operations dashboard for small and growing delivery businesses. It combines booking, delivery operations, proof of delivery, cash-on-delivery reconciliation, fleet management, and reporting in one Next.js application.

The app was first built under the name `biyahero`. Folder names, package IDs, storage keys and cloud resources still use it.

## Core workflows

- Public booking and shipment tracking
- Order assignment, status updates, and delivery timelines
- Route planning and map-based tracking views
- Proof of delivery with signature, photo, location, and timestamp fields
- Cash-on-delivery reconciliation and invoicing
- Fleet, driver, customer, and report management

## Run the demo

Prerequisites: Node.js and npm.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. Without Supabase credentials, the app uses resettable in-memory demo data. Try the public booking flow at `/book`, then track sample shipment `BYH-100001` at `/track`.

## Connect Supabase

For persistent data, create a Supabase project and run [supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql). Then add a local `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

The screens still read demo data. The Supabase clients and the schema are ready, but the data functions in `src/lib/data.ts` are not connected to them yet. The migration contains the database schema, Row Level Security policies, tracking function, and realtime setup. Keep `.env.local` out of version control.

## Commands

```bash
npm run dev
npm run lint
npm test
npm run build
npm start
```

## Project layout

```text
src/app/          App Router pages, public routes, and server actions
src/components/   Dashboard, booking, map, order, route, and UI components
src/lib/          Domain types, analytics, pricing, demo data, and data access
supabase/         Postgres migration and Row Level Security policies
```

## Stack

- Next.js and React
- TypeScript and Tailwind CSS
- Supabase for the production data layer
- Leaflet and OpenStreetMap for maps
