-- ═══════════════════════════════════════════════════════════════
--  SHARE TRACKING  (run in Supabase SQL editor, after click-tracking.sql)
--  Logs every time a job is shared, and which channel it went to. Lets you
--  tell employers "your role was shared N times this week" — strong social
--  proof for the outreach templates.
-- ═══════════════════════════════════════════════════════════════

create table job_shares (
  id          bigserial primary key,
  job_id      uuid references jobs (id) on delete cascade,
  channel     text,                 -- 'whatsapp' | 'x' | 'linkedin' | 'copy' | 'native'
  created_at  timestamptz default now()
);

create index job_shares_job_idx on job_shares (job_id, created_at desc);

-- Locked down: inserts happen server-side via /api/track-share.
alter table job_shares enable row level security;

-- ── Updated stats function ──────────────────────────────────────
-- Now returns clicks AND shares (7-day + all-time) per approved job.
-- The return signature changes, so we drop and recreate.
-- NOTE: count(distinct …) is required because joining two one-to-many
-- tables (clicks + shares) would otherwise multiply the counts.
drop function if exists job_click_stats();

create or replace function job_click_stats()
returns table (
  job_id        uuid,
  title         text,
  company       text,
  is_featured   boolean,
  created_at    timestamptz,
  total         bigint,   -- clicks, all-time
  last_7_days   bigint,   -- clicks, last 7 days
  shares_total  bigint,   -- shares, all-time
  shares_7d     bigint    -- shares, last 7 days
)
language sql
stable
as $$
  select
    j.id,
    j.title,
    j.company,
    j.is_featured,
    j.created_at,
    count(distinct c.id)                                                          as total,
    count(distinct c.id) filter (where c.created_at > now() - interval '7 days')  as last_7_days,
    count(distinct s.id)                                                          as shares_total,
    count(distinct s.id) filter (where s.created_at > now() - interval '7 days')  as shares_7d
  from jobs j
  left join job_clicks c on c.job_id = j.id
  left join job_shares s on s.job_id = j.id
  where j.status = 'approved'
  group by j.id, j.title, j.company, j.is_featured, j.created_at
  order by last_7_days desc, shares_7d desc, total desc;
$$;
