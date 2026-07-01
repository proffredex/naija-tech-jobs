-- ═══════════════════════════════════════════════════════════════
--  CLICK TRACKING  (run in Supabase SQL editor, after schema.sql)
--  Logs every "Apply" click so you can tell employers exactly how
--  their post performed — the proof point that converts free posters
--  into paying ones (see docs/employer-outreach.md, Template D).
-- ═══════════════════════════════════════════════════════════════

create table job_clicks (
  id          bigserial primary key,
  job_id      uuid references jobs (id) on delete cascade,
  created_at  timestamptz default now(),
  referrer    text
);

-- Fast lookups per job + time window.
create index job_clicks_job_idx on job_clicks (job_id, created_at desc);

-- Locked down: inserts happen server-side (service role) via /api/track-click.
alter table job_clicks enable row level security;

-- ── Aggregation function ────────────────────────────────────────
-- One call returns per-job totals + last-7-days counts, joined to the
-- job's title/company so the admin stats screen needs no extra queries.
create or replace function job_click_stats()
returns table (
  job_id       uuid,
  title        text,
  company      text,
  is_featured  boolean,
  created_at   timestamptz,
  total        bigint,
  last_7_days  bigint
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
    count(c.id)                                                                    as total,
    count(c.id) filter (where c.created_at > now() - interval '7 days')            as last_7_days
  from jobs j
  left join job_clicks c on c.job_id = j.id
  where j.status = 'approved'
  group by j.id, j.title, j.company, j.is_featured, j.created_at
  order by last_7_days desc, total desc;
$$;
