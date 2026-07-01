-- ═══════════════════════════════════════════════════════════════
--  WEEK 1 — DATABASE SCHEMA
--  Run this in the Supabase SQL editor (Dashboard → SQL → New query).
--  The two decisions that matter most are baked in here:
--    1. job_type  → national / remote_international / remote_anywhere
--    2. currency  → NGN vs USD/GBP/EUR  (seekers filter on this to find
--                   global-salary roles)
-- ═══════════════════════════════════════════════════════════════

-- Enums keep the data clean and make filtering trivial.
create type job_type as enum ('national', 'remote_international', 'remote_anywhere');
create type job_status as enum ('pending', 'approved', 'rejected', 'expired');
create type seniority as enum ('intern', 'junior', 'mid', 'senior', 'lead');
create type pay_currency as enum ('NGN', 'USD', 'GBP', 'EUR');

-- ── Jobs ────────────────────────────────────────────────────────
create table jobs (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,          -- SEO url: /jobs/senior-react-engineer-at-acme
  title         text not null,
  company       text not null,
  company_logo  text,
  location      text,                          -- "Lagos, Nigeria" | "Remote (Worldwide)"
  job_type      job_type not null,
  seniority     seniority,
  category      text,                          -- "Engineering", "Design", "Product"...
  tags          text[] default '{}',           -- ["React","TypeScript","Remote"]
  description   text not null,                 -- markdown/plain
  apply_url     text not null,                 -- we ALWAYS link out to the real application
  salary_min    integer,
  salary_max    integer,
  currency      pay_currency default 'NGN',
  is_featured   boolean default false,         -- paid upgrade (Week 3)
  is_paid       boolean default false,         -- true once employer has paid
  status        job_status default 'pending',  -- manual approval = the trust moat
  source        text default 'manual',         -- 'manual' | 'greenhouse' | 'lever' | 'employer'
  posted_by     text,                          -- employer email (for employer submissions)
  created_at    timestamptz default now(),
  approved_at   timestamptz,
  expires_at    timestamptz default (now() + interval '30 days')
);

-- Indexes for the filters the listings page actually uses.
create index jobs_status_idx      on jobs (status);
create index jobs_type_idx        on jobs (job_type);
create index jobs_currency_idx    on jobs (currency);
create index jobs_created_idx     on jobs (created_at desc);
create index jobs_featured_idx    on jobs (is_featured desc, created_at desc);

-- ── Newsletter subscribers (Week 4) ─────────────────────────────
-- This list is the real asset. Guard it.
create table subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       text unique not null,
  interests   text[] default '{}',   -- e.g. ['remote_international','Engineering']
  confirmed   boolean default false,
  created_at  timestamptz default now()
);

-- ── Employer payments log (Week 3) ──────────────────────────────
create table payments (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid references jobs (id) on delete set null,
  reference   text unique not null,   -- Paystack reference
  email       text not null,
  amount      integer not null,       -- in kobo (Paystack) — 25000 NGN = 2500000
  currency    text default 'NGN',
  status      text default 'pending', -- 'pending' | 'success' | 'failed'
  created_at  timestamptz default now()
);

-- ═══════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY
--  Public can only READ approved jobs. Everything else goes through
--  the server (service-role key), never the browser.
-- ═══════════════════════════════════════════════════════════════
alter table jobs        enable row level security;
alter table subscribers enable row level security;
alter table payments    enable row level security;

-- Anyone may read approved, non-expired jobs.
create policy "public reads approved jobs"
  on jobs for select
  using (status = 'approved' and (expires_at is null or expires_at > now()));

-- No public writes anywhere. Inserts/updates happen server-side with the
-- service-role key, which bypasses RLS. (subscribers + payments get no
-- public policy at all → locked to the server.)
