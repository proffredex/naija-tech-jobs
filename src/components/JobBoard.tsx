"use client";

import { useMemo, useState } from "react";
import { Job } from "@/lib/types";
import JobCard from "./JobCard";
import JobFilters, { Filters } from "./JobFilters";
import SubscribeForm from "./SubscribeForm";

export default function JobBoard({ jobs }: { jobs: Job[] }) {
  const [filters, setFilters] = useState<Filters>({
    type: "all",
    currency: "all",
    category: "",
    q: "",
  });

  const categories = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.category).filter(Boolean) as string[])).sort(),
    [jobs]
  );

  const filtered = useMemo(() => {
    return jobs
      .filter((j) => (filters.type === "all" ? true : j.job_type === filters.type))
      .filter((j) =>
        filters.currency === "all"
          ? true
          : filters.currency === "NGN"
          ? j.currency === "NGN"
          : j.currency !== "NGN"
      )
      .filter((j) => (filters.category ? j.category === filters.category : true))
      .filter((j) => {
        if (!filters.q.trim()) return true;
        const hay = `${j.title} ${j.company} ${j.tags.join(" ")} ${j.category ?? ""}`.toLowerCase();
        return hay.includes(filters.q.toLowerCase());
      })
      // Featured first, then newest.
      .sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return +new Date(b.created_at) - +new Date(a.created_at);
      });
  }, [jobs, filters]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        <aside className="md:sticky md:top-6 md:self-start">
          <JobFilters filters={filters} onChange={setFilters} categories={categories} />
          <div className="mt-4">
            <SubscribeForm />
          </div>
        </aside>

        <section>
          <p className="mb-3 text-sm text-ink-700/70">
            {filtered.length} {filtered.length === 1 ? "role" : "roles"}
          </p>
          {filtered.length === 0 ? (
            <div className="rounded-card border border-dashed border-sand-200 p-10 text-center text-ink-700/70">
              No roles match these filters yet. Try widening them, or subscribe to hear when new ones land.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
