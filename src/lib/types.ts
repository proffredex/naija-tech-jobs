// Types mirror the SQL enums in supabase/schema.sql — keep them in sync.

export type JobType = "national" | "remote_international" | "remote_anywhere";
export type Seniority = "intern" | "junior" | "mid" | "senior" | "lead";
export type Currency = "NGN" | "USD" | "GBP" | "EUR";
export type JobStatus = "pending" | "approved" | "rejected" | "expired";

export interface Job {
  id: string;
  slug: string;
  title: string;
  company: string;
  company_logo: string | null;
  location: string | null;
  job_type: JobType;
  seniority: Seniority | null;
  category: string | null;
  tags: string[];
  description: string;
  apply_url: string;
  salary_min: number | null;
  salary_max: number | null;
  currency: Currency;
  is_featured: boolean;
  is_paid: boolean;
  status: JobStatus;
  source: string;
  posted_by: string | null;
  created_at: string;
  approved_at: string | null;
  expires_at: string | null;
}

// Human-readable labels for the UI.
export const JOB_TYPE_LABELS: Record<JobType, string> = {
  national: "Nigeria-based",
  remote_international: "Remote (International)",
  remote_anywhere: "Remote (Anywhere)",
};

export const SENIORITY_LABELS: Record<Seniority, string> = {
  intern: "Intern",
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  lead: "Lead / Principal",
};

// Turn a title + company into a stable, SEO-friendly slug.
export function makeSlug(title: string, company: string): string {
  const base = `${title}-at-${company}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  // Short random suffix avoids collisions between identical titles.
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

// Format a salary range for display.
export function formatSalary(job: Pick<Job, "salary_min" | "salary_max" | "currency">): string | null {
  if (!job.salary_min && !job.salary_max) return null;
  const symbol = job.currency === "NGN" ? "₦" : job.currency === "USD" ? "$" : job.currency === "GBP" ? "£" : "€";
  const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);
  if (job.salary_min && job.salary_max) return `${symbol}${fmt(job.salary_min)}–${symbol}${fmt(job.salary_max)}`;
  return `${symbol}${fmt((job.salary_min || job.salary_max)!)}`;
}
