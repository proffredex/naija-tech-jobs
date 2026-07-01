"use client";

import { JobType, JOB_TYPE_LABELS } from "@/lib/types";

export interface Filters {
  type: JobType | "all";
  currency: "all" | "NGN" | "global";
  category: string;
  q: string;
}

const TYPES: (JobType | "all")[] = ["all", "national", "remote_international", "remote_anywhere"];

export default function JobFilters({
  filters,
  onChange,
  categories,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  categories: string[];
}) {
  return (
    <div className="rounded-card border border-sand-200 bg-white p-4">
      {/* Search */}
      <input
        type="search"
        value={filters.q}
        onChange={(e) => onChange({ ...filters, q: e.target.value })}
        placeholder="Search role, company, or skill…"
        className="w-full rounded-lg border border-sand-200 px-3 py-2.5 text-sm focus:border-pine-500"
        aria-label="Search jobs"
      />

      {/* Job type — the local vs global switch */}
      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-700/60">
          Work location
        </p>
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => onChange({ ...filters, type: t })}
              className={`rounded-full px-3 py-1.5 text-sm transition ${
                filters.type === t
                  ? "bg-pine-700 text-sand-50"
                  : "bg-sand-100 text-ink-700 hover:bg-sand-200"
              }`}
            >
              {t === "all" ? "All" : JOB_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Pay currency — how seekers find global-salary roles */}
      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-700/60">Pay</p>
        <div className="flex gap-1.5">
          {[
            { v: "all", label: "Any" },
            { v: "global", label: "Global (USD/GBP/EUR)" },
            { v: "NGN", label: "Naira" },
          ].map((c) => (
            <button
              key={c.v}
              onClick={() => onChange({ ...filters, currency: c.v as Filters["currency"] })}
              className={`rounded-full px-3 py-1.5 text-sm transition ${
                filters.currency === c.v
                  ? "bg-amber-500 text-white"
                  : "bg-sand-100 text-ink-700 hover:bg-sand-200"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      {categories.length > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-700/60">
            Category
          </p>
          <select
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            className="w-full rounded-lg border border-sand-200 px-3 py-2 text-sm focus:border-pine-500"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
