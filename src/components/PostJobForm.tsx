"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { JOB_TYPE_LABELS, JobType } from "@/lib/types";

const PRICE = process.env.NEXT_PUBLIC_JOB_POST_PRICE_NGN || "25000";

export default function PostJobForm() {
  const status = useSearchParams().get("status");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    company: "",
    email: "",
    location: "",
    job_type: "national" as JobType,
    category: "",
    tags: "",
    description: "",
    apply_url: "",
    currency: "NGN",
    salary_min: "",
    salary_max: "",
    featured: false,
  });

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/post-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          salary_min: form.salary_min ? Number(form.salary_min) : undefined,
          salary_max: form.salary_max ? Number(form.salary_max) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      // Redirect the employer to Paystack checkout.
      window.location.href = data.authorization_url;
    } catch (e: any) {
      setError(e.message);
      setSubmitting(false);
    }
  }

  if (status === "success") {
    return (
      <div className="mx-auto max-w-lg px-5 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-pine-700">Payment received ✓</h1>
        <p className="mt-3 text-ink-700">
          Thanks — your listing is in the review queue. We check every job by hand (that&rsquo;s the
          point), so it&rsquo;ll go live within 24 hours once approved. We&rsquo;ll email you at the
          address you gave.
        </p>
      </div>
    );
  }

  const input =
    "w-full rounded-lg border border-sand-200 px-3 py-2.5 text-sm focus:border-pine-500";
  const label = "mb-1 block text-sm font-medium text-ink-900";

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="font-display text-3xl font-bold text-ink-900">Post a job</h1>
      <p className="mt-2 text-ink-700">
        Reach vetted Nigerian tech talent — local and remote. ₦{PRICE} per listing, live for 30
        days, and featured in the weekly newsletter that actually drives applicants.
      </p>

      {(status === "failed" || status === "error") && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Payment didn&rsquo;t go through. Nothing was charged — you can try again below.
        </div>
      )}
      {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-6 space-y-4">
        <div>
          <label className={label}>Job title *</label>
          <input className={input} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Senior React Engineer" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Company *</label>
            <input className={input} value={form.company} onChange={(e) => set("company", e.target.value)} />
          </div>
          <div>
            <label className={label}>Your email * (for approval updates)</label>
            <input className={input} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Work location *</label>
            <select className={input} value={form.job_type} onChange={(e) => set("job_type", e.target.value as JobType)}>
              {(Object.keys(JOB_TYPE_LABELS) as JobType[]).map((t) => (
                <option key={t} value={t}>{JOB_TYPE_LABELS[t]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>City / region</label>
            <input className={input} value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="Lagos, Nigeria / Remote" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Category</label>
            <input className={input} value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="Engineering" />
          </div>
          <div>
            <label className={label}>Tags (comma-separated)</label>
            <input className={input} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="React, TypeScript, Remote" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label}>Currency</label>
            <select className={input} value={form.currency} onChange={(e) => set("currency", e.target.value)}>
              <option value="NGN">NGN</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          <div>
            <label className={label}>Salary min /yr</label>
            <input className={input} type="number" value={form.salary_min} onChange={(e) => set("salary_min", e.target.value)} />
          </div>
          <div>
            <label className={label}>Salary max /yr</label>
            <input className={input} type="number" value={form.salary_max} onChange={(e) => set("salary_max", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={label}>Application URL * (where candidates apply)</label>
          <input className={input} value={form.apply_url} onChange={(e) => set("apply_url", e.target.value)} placeholder="https://company.com/careers/123" />
        </div>
        <div>
          <label className={label}>Job description *</label>
          <textarea className={`${input} min-h-[180px]`} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-900">
          <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
          Feature this listing (pinned to top + highlighted)
        </label>

        <button
          onClick={submit}
          disabled={submitting}
          className="w-full rounded-full bg-pine-700 px-6 py-3 font-medium text-sand-50 hover:bg-pine-600 disabled:opacity-60"
        >
          {submitting ? "Starting checkout…" : `Continue to payment — ₦${PRICE}`}
        </button>
        <p className="text-center text-xs text-ink-700/60">
          Every listing is reviewed by a human before it goes live.
        </p>
      </div>
    </div>
  );
}
