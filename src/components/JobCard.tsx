import Link from "next/link";
import { Job, JOB_TYPE_LABELS, formatSalary } from "@/lib/types";

export default function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job);
  const isGlobalPay = job.currency !== "NGN";

  return (
    <Link
      href={`/jobs/${job.slug}`}
      className={`block rounded-card border p-5 transition hover:shadow-md ${
        job.is_featured
          ? "border-amber-400 bg-white ring-1 ring-amber-400/40"
          : "border-sand-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {job.is_featured && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                Featured
              </span>
            )}
            <span className="rounded-full bg-pine-50 px-2 py-0.5 text-[11px] font-medium text-pine-700">
              {JOB_TYPE_LABELS[job.job_type]}
            </span>
          </div>
          <h3 className="mt-2 truncate font-display text-lg font-bold text-ink-900">
            {job.title}
          </h3>
          <p className="text-sm text-ink-700">
            {job.company} {job.location ? `· ${job.location}` : ""}
          </p>
        </div>
        {salary && (
          <div className="shrink-0 text-right">
            <p className={`font-semibold ${isGlobalPay ? "text-pine-600" : "text-ink-900"}`}>
              {salary}
            </p>
            {isGlobalPay && <p className="text-[11px] text-pine-600">global pay</p>}
          </div>
        )}
      </div>

      {job.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.tags.slice(0, 5).map((t) => (
            <span key={t} className="rounded bg-sand-100 px-2 py-0.5 text-xs text-ink-700">
              {t}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
