// ═══════════════════════════════════════════════════════════════
//  WEEK 5 — JOB SOURCING SCRIPT
//  Pulls roles from public Greenhouse & Lever endpoints, filters for
//  Nigeria-relevant roles, and inserts them as PENDING jobs for you to
//  approve. This is how you seed the first 100 without a single employer
//  signing up.
//
//  Run:  npm run source-jobs
//
//  The endpoints are public JSON — no auth, no scraping:
//    Greenhouse:  https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true
//    Lever:       https://api.lever.co/v0/postings/{token}?mode=json
// ═══════════════════════════════════════════════════════════════

import { createClient } from "@supabase/supabase-js";
import { makeSlug, JobType, Currency } from "../src/lib/types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ── Company lists ───────────────────────────────────────────────
// POOL 1: funded African / Nigerian startups (national + some remote).
// POOL 2: international remote-first companies that hire in Africa/EMEA.
// Replace the tokens below with the ATS "board token" for each company —
// find it in their careers page URL, e.g. boards.greenhouse.io/<token>.
// The examples are placeholders; verify each before relying on it.
const GREENHOUSE: { token: string; type: JobType; currency: Currency }[] = [
  // Pool 1 — verify tokens against each company's live careers page.
  { token: "moniepoint", type: "national", currency: "NGN" },
  // Pool 2 — international remote-first (illustrative).
  { token: "gitlab", type: "remote_anywhere", currency: "USD" },
  { token: "andela", type: "remote_international", currency: "USD" },
];

const LEVER: { token: string; type: JobType; currency: Currency }[] = [
  // { token: "some-company", type: "remote_international", currency: "USD" },
];

// Only keep roles that plausibly fit Nigerian tech talent.
const TECH_KEYWORDS = /engineer|developer|software|frontend|backend|fullstack|full stack|data|designer|product|devops|qa|mobile|react|python|golang|node|ios|android|machine learning|ml|analyst/i;
const REMOTE_HINT = /remote|anywhere|worldwide|emea|africa|nigeria|global/i;

interface Sourced {
  slug: string;
  title: string;
  company: string;
  location: string;
  job_type: JobType;
  category: string;
  tags: string[];
  description: string;
  apply_url: string;
  currency: Currency;
  status: "pending";
  source: string;
}

function clean(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);
}

async function fromGreenhouse(token: string, type: JobType, currency: Currency): Promise<Sourced[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${token}/jobs?content=true`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`  ⚠ Greenhouse ${token}: HTTP ${res.status}`);
    return [];
  }
  const data = await res.json();
  const company = token.charAt(0).toUpperCase() + token.slice(1);
  const out: Sourced[] = [];

  for (const j of data.jobs || []) {
    const title: string = j.title || "";
    const location: string = j.location?.name || "";
    if (!TECH_KEYWORDS.test(title)) continue;
    // For international pools, require a remote/África hint somewhere.
    if (type !== "national" && !REMOTE_HINT.test(`${title} ${location}`)) continue;

    out.push({
      slug: makeSlug(title, company),
      title,
      company,
      location: location || "Remote",
      job_type: type,
      category: "Engineering",
      tags: [],
      description: clean(j.content || ""),
      apply_url: j.absolute_url,
      currency,
      status: "pending",
      source: "greenhouse",
    });
  }
  return out;
}

async function fromLever(token: string, type: JobType, currency: Currency): Promise<Sourced[]> {
  const url = `https://api.lever.co/v0/postings/${token}?mode=json`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`  ⚠ Lever ${token}: HTTP ${res.status}`);
    return [];
  }
  const data = await res.json();
  const company = token.charAt(0).toUpperCase() + token.slice(1);
  const out: Sourced[] = [];

  for (const j of data || []) {
    const title: string = j.text || "";
    const location: string = j.categories?.location || "";
    if (!TECH_KEYWORDS.test(title)) continue;
    if (type !== "national" && !REMOTE_HINT.test(`${title} ${location}`)) continue;

    out.push({
      slug: makeSlug(title, company),
      title,
      company,
      location: location || "Remote",
      job_type: type,
      category: j.categories?.team || "Engineering",
      tags: j.categories?.commitment ? [j.categories.commitment] : [],
      description: clean(j.descriptionPlain || j.description || ""),
      apply_url: j.hostedUrl || j.applyUrl,
      currency,
      status: "pending",
      source: "lever",
    });
  }
  return out;
}

async function main() {
  console.log("Sourcing jobs…\n");
  const all: Sourced[] = [];

  for (const c of GREENHOUSE) {
    console.log(`Greenhouse: ${c.token}`);
    all.push(...(await fromGreenhouse(c.token, c.type, c.currency)));
  }
  for (const c of LEVER) {
    console.log(`Lever: ${c.token}`);
    all.push(...(await fromLever(c.token, c.type, c.currency)));
  }

  console.log(`\nFound ${all.length} candidate roles.`);
  if (all.length === 0) return;

  // De-dupe against existing jobs by (title + company).
  const { data: existing } = await supabase.from("jobs").select("title, company");
  const seen = new Set((existing || []).map((e: any) => `${e.title}::${e.company}`));
  const fresh = all.filter((j) => !seen.has(`${j.title}::${j.company}`));

  console.log(`${fresh.length} are new (after de-dup).`);
  if (fresh.length === 0) return;

  const { error } = await supabase.from("jobs").insert(fresh);
  if (error) {
    console.error("Insert failed:", error.message);
    process.exit(1);
  }
  console.log(`\n✓ Inserted ${fresh.length} jobs as PENDING. Review them at /admin.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
