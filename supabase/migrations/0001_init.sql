-- =============================================================================
-- Biyahero — Logistics OS  ·  initial schema
-- Multi-tenant (per-organization) with Row Level Security.
-- Run this in the Supabase SQL editor, then add your keys to .env.local.
-- =============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type role            as enum ('owner','admin','dispatcher','driver','staff');
create type order_status     as enum ('pending','assigned','picked_up','in_transit','delivered','failed','cancelled');
create type service_type     as enum ('same_day','next_day','standard');
create type payment_method    as enum ('cod','gcash','maya','bank','prepaid');
create type driver_status     as enum ('available','on_trip','off_duty');
create type vehicle_type      as enum ('motorcycle','sedan','l300','van','truck','closed_van');
create type vehicle_status    as enum ('active','maintenance','inactive');
create type route_status      as enum ('planned','active','completed');
create type invoice_status    as enum ('draft','sent','paid','overdue');
create type remittance_status as enum ('pending','partial','remitted');
create type maintenance_type  as enum ('pms','repair','registration','insurance','other');
create type expense_category  as enum ('fuel','salary','maintenance','toll','parking','other');

-- ---------------------------------------------------------------------------
-- Core tenancy
-- ---------------------------------------------------------------------------
create table organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text unique not null,
  logo_url    text,
  plan        text not null default 'free',
  currency    text not null default 'PHP',
  created_at  timestamptz not null default now()
);

create table profiles (
  id        uuid primary key references auth.users(id) on delete cascade,
  org_id    uuid not null references organizations(id) on delete cascade,
  full_name text not null,
  role      role not null default 'staff',
  phone     text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Returns the org_id of the currently authenticated user.
create or replace function current_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select org_id from profiles where id = auth.uid()
$$;

-- ---------------------------------------------------------------------------
-- CRM / resources
-- ---------------------------------------------------------------------------
create table customers (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations(id) on delete cascade,
  name           text not null,
  contact_person text,
  phone          text,
  email          text,
  address        text,
  notes          text,
  created_at     timestamptz not null default now()
);

create table drivers (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  profile_id  uuid references profiles(id) on delete set null,
  full_name   text not null,
  phone       text,
  license_no  text,
  status      driver_status not null default 'off_duty',
  rating      numeric(2,1) not null default 5.0,
  created_at  timestamptz not null default now()
);

create table vehicles (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references organizations(id) on delete cascade,
  plate_no            text not null,
  type                vehicle_type not null,
  make                text,
  model               text,
  year                int,
  capacity_kg         numeric,
  fuel_type           text,
  status              vehicle_status not null default 'active',
  odometer_km         numeric not null default 0,
  registration_expiry date,
  insurance_expiry    date,
  created_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Routes (declared before orders for the FK)
-- ---------------------------------------------------------------------------
create table routes (
  id                uuid primary key default gen_random_uuid(),
  org_id            uuid not null references organizations(id) on delete cascade,
  name              text not null,
  driver_id         uuid references drivers(id) on delete set null,
  vehicle_id        uuid references vehicles(id) on delete set null,
  date              date not null default current_date,
  status            route_status not null default 'planned',
  total_distance_km numeric not null default 0,
  total_stops       int not null default 0,
  optimized         boolean not null default false,
  created_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Orders / bookings
-- ---------------------------------------------------------------------------
create table orders (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references organizations(id) on delete cascade,
  tracking_code   text unique not null,
  customer_id     uuid references customers(id) on delete set null,

  sender_name     text not null,
  sender_phone    text,
  sender_address  text not null,
  pickup_lat      double precision,
  pickup_lng      double precision,

  recipient_name    text not null,
  recipient_phone   text,
  recipient_address text not null,
  dropoff_lat       double precision,
  dropoff_lng       double precision,

  package_desc    text,
  weight_kg       numeric,
  declared_value  numeric,

  service_type    service_type not null default 'standard',
  status          order_status not null default 'pending',

  payment_method  payment_method not null default 'cod',
  cod_amount      numeric not null default 0,
  cod_collected   boolean not null default false,
  cod_collected_at timestamptz,
  shipping_fee    numeric not null default 0,

  driver_id       uuid references drivers(id) on delete set null,
  vehicle_id      uuid references vehicles(id) on delete set null,
  route_id        uuid references routes(id) on delete set null,

  scheduled_at    timestamptz,
  picked_up_at    timestamptz,
  delivered_at    timestamptz,
  notes           text,
  created_at      timestamptz not null default now()
);
create index on orders (org_id, status);
create index on orders (org_id, created_at desc);
create index on orders (driver_id);

create table order_events (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders(id) on delete cascade,
  status     order_status not null,
  note       text,
  lat        double precision,
  lng        double precision,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on order_events (order_id, created_at);

create table route_stops (
  id           uuid primary key default gen_random_uuid(),
  route_id     uuid not null references routes(id) on delete cascade,
  order_id     uuid not null references orders(id) on delete cascade,
  sequence     int not null,
  type         text not null default 'dropoff',
  address      text,
  lat          double precision,
  lng          double precision,
  eta          timestamptz,
  completed_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Real-time tracking (latest known location per driver)
-- ---------------------------------------------------------------------------
create table driver_locations (
  driver_id   uuid primary key references drivers(id) on delete cascade,
  org_id      uuid not null references organizations(id) on delete cascade,
  lat         double precision not null,
  lng         double precision not null,
  heading     int,
  speed_kph   numeric,
  recorded_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Proof of delivery
-- ---------------------------------------------------------------------------
create table proof_of_delivery (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid unique not null references orders(id) on delete cascade,
  org_id        uuid not null references organizations(id) on delete cascade,
  signature_url text,
  photo_url     text,
  received_by   text not null,
  lat           double precision,
  lng           double precision,
  notes         text,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Finance: COD remittance, invoices, expenses
-- ---------------------------------------------------------------------------
create table cod_remittances (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references organizations(id) on delete cascade,
  driver_id       uuid not null references drivers(id) on delete cascade,
  period_start    timestamptz not null,
  period_end      timestamptz not null,
  amount_expected numeric not null default 0,
  amount_remitted numeric not null default 0,
  status          remittance_status not null default 'pending',
  method          payment_method,
  reference_no    text,
  remitted_at     timestamptz,
  created_at      timestamptz not null default now()
);

create table invoices (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete restrict,
  invoice_no  text not null,
  status      invoice_status not null default 'draft',
  subtotal    numeric not null default 0,
  tax         numeric not null default 0,
  total       numeric not null default 0,
  issued_at   timestamptz not null default now(),
  due_at      timestamptz,
  paid_at     timestamptz,
  notes       text,
  unique (org_id, invoice_no)
);

create table invoice_items (
  id          uuid primary key default gen_random_uuid(),
  invoice_id  uuid not null references invoices(id) on delete cascade,
  order_id    uuid references orders(id) on delete set null,
  description text not null,
  qty         numeric not null default 1,
  unit_price  numeric not null default 0,
  amount      numeric not null default 0
);

create table maintenance_records (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  vehicle_id    uuid not null references vehicles(id) on delete cascade,
  type          maintenance_type not null default 'pms',
  description   text,
  cost          numeric not null default 0,
  odometer_km   numeric,
  service_date  date not null default current_date,
  next_due_date date,
  status        text not null default 'scheduled',
  vendor        text
);

create table expenses (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  vehicle_id  uuid references vehicles(id) on delete set null,
  driver_id   uuid references drivers(id) on delete set null,
  category    expense_category not null default 'other',
  amount      numeric not null default 0,
  description text,
  incurred_at timestamptz not null default now()
);

create table attendance (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  driver_id  uuid not null references drivers(id) on delete cascade,
  date       date not null default current_date,
  clock_in   timestamptz,
  clock_out  timestamptz,
  trips      int not null default 0,
  notes      text
);

-- ===========================================================================
-- Row Level Security — every tenant table is scoped to current_org_id()
-- ===========================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'organizations','profiles','customers','drivers','vehicles','routes',
    'orders','order_events','route_stops','driver_locations','proof_of_delivery',
    'cod_remittances','invoices','invoice_items','maintenance_records','expenses','attendance'
  ] loop
    execute format('alter table %I enable row level security;', t);
  end loop;
end $$;

-- Org-scoped tables: members of the org can do everything within their org.
do $$
declare t text;
begin
  foreach t in array array[
    'customers','drivers','vehicles','routes','orders','driver_locations',
    'proof_of_delivery','cod_remittances','invoices','maintenance_records','expenses','attendance'
  ] loop
    execute format($f$
      create policy %1$I_org on %1$I
      for all using (org_id = current_org_id()) with check (org_id = current_org_id());
    $f$, t);
  end loop;
end $$;

-- organizations: members can read their own org.
create policy organizations_self on organizations
  for select using (id = current_org_id());

-- profiles: members can read profiles in their org; users manage their own row.
create policy profiles_org_read on profiles
  for select using (org_id = current_org_id());
create policy profiles_self_write on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- child tables scoped via their parent's org
create policy order_events_org on order_events
  for all using (exists (select 1 from orders o where o.id = order_id and o.org_id = current_org_id()))
  with check (exists (select 1 from orders o where o.id = order_id and o.org_id = current_org_id()));

create policy route_stops_org on route_stops
  for all using (exists (select 1 from routes r where r.id = route_id and r.org_id = current_org_id()))
  with check (exists (select 1 from routes r where r.id = route_id and r.org_id = current_org_id()));

create policy invoice_items_org on invoice_items
  for all using (exists (select 1 from invoices i where i.id = invoice_id and i.org_id = current_org_id()))
  with check (exists (select 1 from invoices i where i.id = invoice_id and i.org_id = current_org_id()));

-- ---------------------------------------------------------------------------
-- Public tracking: expose a SECURITY DEFINER function so anonymous customers
-- can look up an order by its tracking code WITHOUT broad table access.
-- ---------------------------------------------------------------------------
create or replace function public.track_order(code text)
returns table (
  tracking_code text, status order_status, service_type service_type,
  recipient_name text, recipient_address text,
  dropoff_lat double precision, dropoff_lng double precision,
  payment_method payment_method, cod_amount numeric, cod_collected boolean,
  created_at timestamptz
) language sql stable security definer set search_path = public as $$
  select tracking_code, status, service_type, recipient_name, recipient_address,
         dropoff_lat, dropoff_lng, payment_method, cod_amount, cod_collected, created_at
  from orders where tracking_code = upper(trim(code))
$$;
grant execute on function public.track_order(text) to anon, authenticated;

-- Enable Supabase Realtime for live tracking + order updates.
alter publication supabase_realtime add table driver_locations, orders, order_events;
