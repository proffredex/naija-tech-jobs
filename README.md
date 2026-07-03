# Naija Tech Jobs 🇳🇬

A vetted job board for Nigerian tech talent — **Nigeria-based roles + remote jobs at international companies**. Every listing is checked by hand (the anti-scam angle is the moat), each job is its own SEO page, and employers pay via Paystack.

This repo is organised so **each part maps to a week** in the launch plan. Build it in order; ship something usable by the end of Week 2.

**Stack:** Next.js 14 (App Router) · Supabase (Postgres + RLS) · Tailwind · Paystack · Resend · Vercel. Every service has a free tier that carries you well past launch.

---

## Quick start (do this once)

```bash
# 1. Install dependencies
npm install

# 2. Create your env file and fill it in
cp .env.example .env.local

# 3. Run the dev server
npm run dev   # → http://localhost:3000
```

You need free accounts at **Supabase**, **Paystack** (test mode is fine to start), and **Resend**. Get the keys, paste them into `.env.local`.

---

## 🗓️ Week 1 — Foundation & database

**Goal:** app runs locally, database is live with the right schema.

1. Create a Supabase project → copy the URL + anon key + service-role key into `.env.local`.
2. In the Supabase dashboard, open **SQL → New query**, paste in [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `jobs`, `subscribers`, and `payments` tables.
   - The two decisions baked in here are the ones that make the whole board work: **`job_type`** (`national` / `remote_international` / `remote_anywhere`) and **`currency`** (NGN vs USD/GBP/EUR). These power the "local vs global" filter.
   - Row-level security is on: the public can only *read approved jobs*. Everything else goes through the server.
3. (Optional but recommended) Run [`supabase/seed.sql`](supabase/seed.sql) to drop in 5 sample jobs so the board isn't empty while you build.
4. Run [`supabase/click-tracking.sql`](supabase/click-tracking.sql) too — it adds the `job_clicks` table and the stats function that power apply-click analytics (see Extras).
5. Run [`supabase/share-tracking.sql`](supabase/share-tracking.sql) — adds the `job_shares` table and upgrades the stats function to also count shares.
6. `npm run dev` → you should see the homepage with the seeded jobs.

**Files:** `supabase/schema.sql`, `src/lib/supabase.ts`, `src/lib/supabase-admin.ts`, `src/lib/types.ts`

---

## 🗓️ Week 2 — The board people see

**Goal:** browsable, filterable listings + individual SEO job pages. This is the shippable MVP.

- **Homepage** (`src/app/page.tsx`) — server-rendered hero + listings (good for SEO), hands off to an interactive client board.
- **Filtering** (`src/components/JobBoard.tsx`, `JobFilters.tsx`) — the **local vs global** switch and the **pay currency** filter. This single pair of filters is what lets one board serve both audiences without feeling cluttered.
- **Job detail pages** (`src/app/jobs/[slug]/page.tsx`) — each role at its own URL like `/jobs/senior-react-engineer-at-acme`, with **Google-for-Jobs structured data** (`JobPosting` JSON-LD). This is your free-traffic engine.

By end of Week 2 you can deploy to Vercel and have a real, working board. Do it — momentum matters.

**Files:** `src/app/page.tsx`, `src/app/jobs/[slug]/page.tsx`, `src/components/JobBoard.tsx`, `JobCard.tsx`, `JobFilters.tsx`, `Nav.tsx`

---

## 🗓️ Week 3 — Employers, payments & vetting

**Goal:** employers can pay to post; nothing goes live without your approval.

- **Post a job** (`src/app/post`, `src/components/PostJobForm.tsx`) — employer fills the form → job saved as `pending` + unpaid → redirected to Paystack.
- **Payments** (`src/lib/paystack.ts`, `src/app/api/post-job`, `src/app/api/paystack/verify`) — Paystack is the primary rail because Stripe doesn't cleanly serve Nigerian businesses taking naira. Amounts are in **kobo** (₦25,000 = 2,500,000 kobo). Set your price with `NEXT_PUBLIC_JOB_POST_PRICE_NGN`.
- **Admin review queue** (`src/app/admin`, `src/app/api/admin/approve`) — password-gated (`ADMIN_PASSWORD`). Approve or reject each listing. **This screen is the product** — hand-vetting every job is what makes the board trusted and un-scammy. Two gates before a job goes live: payment succeeded *and* you approved it.

Test with Paystack **test cards** (see Paystack docs) before going live.

**Files:** `src/app/post/`, `src/components/PostJobForm.tsx`, `src/lib/paystack.ts`, `src/app/api/post-job/route.ts`, `src/app/api/paystack/verify/route.ts`, `src/app/admin/page.tsx`, `src/app/api/admin/approve/route.ts`

---

## 🗓️ Week 4 — Newsletter (your real asset)

**Goal:** capture emails from day one; send a weekly digest.

- **Subscribe form** (`src/components/SubscribeForm.tsx`) sits in the sidebar of every page. The subscriber list is what you sell to employers and what actually delivers applicants.
- **Capture** (`src/app/api/subscribe`) upserts into `subscribers`.
- **Send** (`src/emails/newsletter.ts` → `src/lib/newsletter.ts`) — pulls jobs approved in the last 7 days, builds a digest, sends via Resend:
  ```bash
  npx tsx src/emails/newsletter.ts
  ```
  Run it manually every Friday to start. Verify a sending domain in Resend for deliverability.

  **Automated sending (added):** `vercel.json` defines a cron that hits `src/app/api/cron/newsletter/route.ts` every **Friday 09:00 UTC (10:00 WAT)**. The route is protected by `CRON_SECRET` — set it in Vercel and the cron sends the digest for you, no manual run needed. Change the schedule in `vercel.json` (standard cron syntax).

**Files:** `src/components/SubscribeForm.tsx`, `src/app/api/subscribe/route.ts`, `src/emails/newsletter.ts`

---

## 🗓️ Week 5 — Seed the first 100 jobs

**Goal:** fill the board *before* any employer signs up, so it looks alive and ranks.

- **Sourcing script** (`scripts/source-jobs.ts`) pulls from **public Greenhouse & Lever JSON endpoints** — no auth, no scraping:
  - Greenhouse: `https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true`
  - Lever: `https://api.lever.co/v0/postings/{token}?mode=json`
- Edit the `GREENHOUSE` and `LEVER` arrays with real company **board tokens** (find them in a company's careers-page URL). Tag each with its `job_type` and `currency`. Split across two pools: **funded Nigerian/African startups** (national supply, your future paying customers) and **international remote-first companies** (the aspirational global-pay supply).
- Run it:
  ```bash
  npm run source-jobs
  ```
  Jobs land as **`pending`** — review them in `/admin` before they go live. Aim for a ~40 national / 60 international mix so both sides of the board look full.

> ⚠️ The company tokens in the script are placeholders. Verify each against the company's live careers page, and only post roles you'd stand behind — the vetting *is* the brand.

**Files:** `scripts/source-jobs.ts`

---

## 🗓️ Week 6 — SEO, polish & deploy

**Goal:** discoverable on Google, live in production.

- **Sitemap** (`src/app/sitemap.ts`) lists every approved job so Google indexes each one. **Robots** (`src/app/robots.ts`) blocks `/admin` and `/api`.
- Structured data is already on job pages (Week 2). Submit your sitemap in **Google Search Console**.
- **Deploy to Vercel:**
  ```bash
  # push to GitHub, then import the repo at vercel.com
  ```
  Add every var from `.env.example` in the Vercel project settings. Set `NEXT_PUBLIC_SITE_URL` to your real domain. Update your Paystack callback + Resend domain to production.

**Files:** `src/app/sitemap.ts`, `src/app/robots.ts`

---

## After launch — the part that's actually hard

The code is the easy 20%. Weeks 1–6 get you a working board; the business is built in the months after:

- **Weeks 1–6 (parallel):** push subscribers hard through Nigerian dev Twitter/X, WhatsApp & Telegram groups, and bootcamp communities. Goal is *subscribers, not revenue*.
- **Weeks 4–10:** close your first **national** employers for paid featured posts (₦20k–₦50k range) — they're reachable and understand paying to post. Reach out first to companies whose jobs you already source for free.
- **Month 3+:** once your subscriber count is quotable, open **international** employer revenue (USD $50–$150+), and consider widening the *seeker* audience to other African markets using the international supply you've already built.

Honest expectation: **1–3 months** from "board is live" to "first paying employer," most of it audience-building and outreach. Your edge is distribution into the Nigerian tech community — that's what compounds.

---

## Project map

```
supabase/schema.sql        Week 1  · database (job_type + currency tags)
supabase/seed.sql          Week 1  · sample jobs
src/lib/                   Week 1  · supabase clients, types, paystack
src/app/page.tsx           Week 2  · homepage + listings
src/app/jobs/[slug]/       Week 2  · SEO job pages + JSON-LD
src/components/JobBoard.tsx Week 2  · filtering (local vs global, pay)
src/app/post/              Week 3  · employer form
src/app/api/post-job/      Week 3  · create pending job + Paystack init
src/app/api/paystack/      Week 3  · payment verify
src/app/admin/             Week 3  · vetting queue (the moat)
src/components/SubscribeForm.tsx Week 4 · newsletter capture
src/lib/newsletter.ts       Week 4  · shared digest-sending logic
src/emails/newsletter.ts    Week 4  · manual send (CLI)
src/app/api/cron/newsletter/ Week 4 · automated send (Vercel cron)
vercel.json                 Week 4  · cron schedule
scripts/source-jobs.ts     Week 5  · seed first 100 from Greenhouse/Lever
src/app/sitemap.ts         Week 6  · SEO
src/app/how-we-vet/        extra   · public trust page
src/components/ApplyButton.tsx  extra · tracks apply clicks
src/app/api/track-click/   extra   · records a click
src/app/api/admin/stats/   extra   · per-job click counts
supabase/click-tracking.sql extra  · clicks table + stats function
docs/employer-outreach.md  extra   · outreach email templates
docs/vetting-checklist.md  extra   · internal vetting SOP
```

Build in order. Ship at the end of Week 2. Everything after is distribution.

---

## Extras included

Beyond the 6-week core, four things that make the board actually grow:

- **Automated newsletter** — `vercel.json` + `/api/cron/newsletter` send the weekly digest on a schedule. Just set `CRON_SECRET` in Vercel.
- **Employer outreach templates** — `docs/employer-outreach.md`: a full cold-to-close email sequence with pricing framing, for landing your first paying employers.
- **Vetting system** — `docs/vetting-checklist.md` is your 60-second-per-listing SOP; `/how-we-vet` is the public page that turns that vetting into trust-marketing you can share in communities.
- **Apply-click analytics** — every "Apply" click is logged (`ApplyButton` → `/api/track-click` → `job_clicks`). The **Click stats** tab in `/admin` shows per-job counts for the last 7 days and all-time. That last-7-days number is exactly what you paste into outreach Template D ("your post got N clicks this week") to convert free posters into paying ones. Run `supabase/click-tracking.sql` once to enable it.
- **Job sharing + share analytics** — each job page has a **Share** button (`ShareButton`): native share sheet on phones (WhatsApp, X, Messages), explicit buttons on desktop. Every share is logged by channel (`/api/track-share` → `job_shares`) and appears in the same `/admin` stats tab, so you can tell employers "your role was shared N times." Run `supabase/share-tracking.sql` once to enable it.


