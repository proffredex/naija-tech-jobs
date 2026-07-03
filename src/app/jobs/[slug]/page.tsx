import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import { Job, JOB_TYPE_LABELS, SENIORITY_LABELS, formatSalary } from "@/lib/types";
import ApplyButton from "@/components/ApplyButton";
import ShareButton from "@/components/ShareButton";

export const revalidate = 300;

async function getJob(slug: string): Promise<Job | null> {
  const { data } = await supabase
    .from("jobs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "approved")
    .single();
  return (data as Job) ?? null;
}

// Per-job metadata → every role is its own share-able, indexable page.
export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const job = await getJob(params.slug);
  if (!job) return { title: "Job not found" };
  const title = `${job.title} at ${job.company}`;
  return {
    title,
    description: `${title} — ${JOB_TYPE_LABELS[job.job_type]}. Apply via Naija Tech Jobs.`,
    openGraph: { title, type: "article" },
  };
}

export default async function JobPage({ params }: { params: { slug: string } }) {
  const job = await getJob(params.slug);
  if (!job) notFound();

  const salary = formatSalary(job);

  // Google for Jobs structured data — this is what gets you into the
  // rich "jobs" results. Worth getting right.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.created_at,
    validThrough: job.expires_at,
    hiringOrganization: { "@type": "Organization", name: job.company },
    jobLocationType: job.job_type === "national" ? undefined : "TELECOMMUTE",
    applicantLocationRequirements:
      job.job_type === "remote_anywhere"
        ? { "@type": "Country", name: "Anywhere" }
        : { "@type": "Country", name: "Nigeria" },
    ...(job.location && {
      jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location } },
    }),
    ...(job.salary_min && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: job.currency,
        value: { "@type": "QuantitativeValue", minValue: job.salary_min, maxValue: job.salary_max ?? job.salary_min, unitText: "YEAR" },
      },
    }),
  };

  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex flex-wrap items-center gap-2">
        {job.is_featured && (
          <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold uppercase text-white">
            Featured
          </span>
        )}
        <span className="rounded-full bg-pine-50 px-2.5 py-0.5 text-xs font-medium text-pine-700">
          {JOB_TYPE_LABELS[job.job_type]}
        </span>
        {job.seniority && (
          <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-xs text-ink-700">
            {SENIORITY_LABELS[job.seniority]}
          </span>
        )}
      </div>

      <h1 className="mt-4 font-display text-3xl font-bold text-ink-900">{job.title}</h1>
      <p className="mt-1 text-lg text-ink-700">
        {job.company} {job.location ? `· ${job.location}` : ""}
      </p>
      {salary && (
        <p className="mt-2 font-semibold text-pine-600">
          {salary} {job.currency !== "NGN" && <span className="text-sm font-normal">(global pay)</span>}
        </p>
      )}

      {job.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.tags.map((t) => (
            <span key={t} className="rounded bg-sand-100 px-2 py-0.5 text-sm text-ink-700">
              {t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-center gap-3">
        <span className="text-sm text-ink-700/60">Know someone who&rsquo;d be a fit?</span>
        <ShareButton jobId={job.id} title={job.title} company={job.company} />
      </div>

      <div className="prose-job mt-8 whitespace-pre-wrap text-ink-900">{job.description}</div>

      {/* We always link OUT to the real application — no pay-to-apply, ever. */}
      <div className="mt-10 rounded-card border border-sand-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <ApplyButton jobId={job.id} applyUrl={job.apply_url} company={job.company} />
          <ShareButton jobId={job.id} title={job.title} company={job.company} />
        </div>
        <p className="mt-3 text-xs text-ink-700/60">
          You apply directly with the employer. We never ask for payment to apply.
        </p>
      </div>
    </article>
  );
}
