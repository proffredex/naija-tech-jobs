"use client";

import { useState } from "react";

// The subscriber list is the real asset — it's what you sell to employers and
// what actually delivers applicants. Keep this form in front of every visitor.

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit() {
    if (!email) return;
    setState("loading");
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setState(res.ok ? "done" : "error");
  }

  if (state === "done") {
    return (
      <div className="rounded-card border border-pine-100 bg-pine-50 p-4 text-sm text-pine-700">
        You&rsquo;re in. New roles land in your inbox weekly.
      </div>
    );
  }

  return (
    <div className="rounded-card border border-sand-200 bg-white p-4">
      <p className="font-display font-bold text-ink-900">Get new roles weekly</p>
      <p className="mt-1 text-sm text-ink-700/80">
        The best local &amp; remote jobs for Nigerian tech talent, every week. No spam.
      </p>
      <div className="mt-3 flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="you@email.com"
          className="min-w-0 flex-1 rounded-lg border border-sand-200 px-3 py-2 text-sm focus:border-pine-500"
          aria-label="Email address"
        />
        <button
          onClick={submit}
          disabled={state === "loading"}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-60"
        >
          {state === "loading" ? "…" : "Subscribe"}
        </button>
      </div>
      {state === "error" && <p className="mt-2 text-xs text-red-600">Something went wrong. Try again.</p>}
    </div>
  );
}
