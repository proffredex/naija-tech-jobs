"use client";

import { useState } from "react";
import { Job, JOB_TYPE_LABELS } from "@/lib/types";

interface ClickStat {
  job_id: string;
  title: string;
  company: string;
  is_featured: boolean;
  created_at: string;
  total: number;
  last_7_days: number;
  shares_total: number;
  shares_7d: number;
}

type Tab = "queue" | "stats";

// Your operator cockpit. Enter the password once, then switch between the
// review queue (approve/reject listings — the trust moat) and click stats
// (the numbers you paste into employer outreach, Template D).

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("queue");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<ClickStat[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function loadQueue(pw = password) {
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/approve", { headers: { "x-admin-password": pw } });
      if (res.status === 401) throw new Error("Wrong password");
      const data = await res.json();
      setJobs(data.jobs);
      setAuthed(true);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stats", { headers: { "x-admin-password": password } });
      if (res.status === 401) throw new Error("Wrong password");
      const data = await res.json();
      setStats(data.stats);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function act(id: string, action: "approve" | "reject") {
    await fetch("/api/admin/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({ id, action }),
    });
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }

  function switchTab(next: Tab) {
    setTab(next);
    if (next === "stats" && stats.length === 0) loadStats();
  }

  // Login gate
  if (!authed) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="font-display text-2xl font-bold text-ink-900">Admin</h1>
        <div className="mt-6 flex gap-2">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadQueue()}
            placeholder="Admin password"
            className="rounded-lg border border-sand-200 px-3 py-2 text-sm"
          />
          <button onClick={() => loadQueue()} className="rounded-lg bg-pine-700 px-4 py-2 text-sm text-sand-50">
            {loading ? "…" : "Sign in"}
          </button>
        </div>
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-display text-2xl font-bold text-ink-900">Admin</h1>

      {/* Tabs */}
      <div className="mt-4 flex gap-1 border-b border-sand-200">
        {(["queue", "stats"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => switchTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t
                ? "border-pine-700 text-pine-700"
                : "border-transparent text-ink-700/60 hover:text-ink-700"
            }`}
          >
            {t === "queue" ? "Review queue" : "Click stats"}
          </button>
        ))}
      </div>

      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

      {/* Review queue */}
      {tab === "queue" && (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-ink-700/70">{jobs.length} pending</p>
          {jobs.map((job) => (
            <div key={job.id} className="rounded-card border border-sand-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full bg-pine-50 px-2 py-0.5 text-pine-700">
                  {JOB_TYPE_LABELS[job.job_type]}
                </span>
                {job.is_paid ? (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-700">paid</span>
                ) : (
                  <span className="rounded-full bg-sand-100 px-2 py-0.5 text-ink-700">unpaid</span>
                )}
                <span className="text-ink-700/50">{job.source}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold">{job.title}</h3>
              <p className="text-sm text-ink-700">
                {job.company} · {job.location} · {job.posted_by}
              </p>
              <p className="mt-2 line-clamp-3 text-sm text-ink-700/80">{job.description}</p>
              <a href={job.apply_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-pine-600 underline">
                Check apply link ↗
              </a>
              <div className="mt-4 flex gap-2">
                <button onClick={() => act(job.id, "approve")} className="rounded-lg bg-pine-700 px-4 py-2 text-sm text-sand-50 hover:bg-pine-600">
                  Approve
                </button>
                <button onClick={() => act(job.id, "reject")} className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                  Reject
                </button>
              </div>
            </div>
          ))}
          {jobs.length === 0 && <p className="text-ink-700/60">Queue&rsquo;s empty. Nice.</p>}
        </div>
      )}

      {/* Click stats */}
      {tab === "stats" && (
        <div className="mt-6">
          <p className="mb-3 text-sm text-ink-700/70">
            Apply-clicks and shares per live job. Sorted by recent activity — the numbers you quote in employer
            outreach.
          </p>
          {loading ? (
            <p className="text-ink-700/60">Loading…</p>
          ) : stats.length === 0 ? (
            <p className="text-ink-700/60">No clicks recorded yet.</p>
          ) : (
            <div className="overflow-hidden rounded-card border border-sand-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-sand-100 text-left text-xs uppercase tracking-wide text-ink-700/60">
                  <tr>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-4 py-2.5 text-right">Clicks 7d</th>
                    <th className="px-4 py-2.5 text-right">Clicks all</th>
                    <th className="px-4 py-2.5 text-right">Shares 7d</th>
                    <th className="px-4 py-2.5 text-right">Shares all</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s) => (
                    <tr key={s.job_id} className="border-t border-sand-200">
                      <td className="px-4 py-3">
                        <span className="font-medium text-ink-900">{s.title}</span>
                        {s.is_featured && (
                          <span className="ml-2 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                            Featured
                          </span>
                        )}
                        <div className="text-xs text-ink-700/60">{s.company}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-pine-700">{s.last_7_days}</td>
                      <td className="px-4 py-3 text-right text-ink-700">{s.total}</td>
                      <td className="px-4 py-3 text-right font-semibold text-amber-600">{s.shares_7d}</td>
                      <td className="px-4 py-3 text-right text-ink-700">{s.shares_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
