"use client";

import { useState } from "react";

// Share a single job. On phones it opens the native share sheet (WhatsApp, X,
// Messages…), which is how jobs actually spread in Nigeria. On desktop it
// falls back to explicit buttons — WhatsApp first, then X, LinkedIn, copy-link.
// Every share fires a lightweight tracking ping so /admin can show share counts.

export default function ShareButton({
  jobId,
  title,
  company,
}: {
  jobId: string;
  title: string;
  company: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  function pageUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }
  function shareText() {
    return `${title} at ${company} — via Naija Tech Jobs`;
  }

  // Fire-and-forget share tracking. Never blocks the actual share.
  function track(channel: string) {
    try {
      fetch("/api/track-share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: jobId, channel }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* ignore */
    }
  }

  async function handleClick() {
    const url = pageUrl();
    const text = shareText();
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try {
        await (navigator as any).share({ title, text, url });
        track("native");
        return;
      } catch {
        // cancelled or failed — fall through to the menu
      }
    }
    setOpen((o) => !o);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl());
      setCopied(true);
      track("copy");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  const url = typeof window !== "undefined" ? pageUrl() : "";
  const text = shareText();
  const enc = encodeURIComponent;
  const whatsapp = `https://wa.me/?text=${enc(`${text} ${url}`)}`;
  const twitter = `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`;
  const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`;

  const item =
    "block w-full rounded-lg px-3 py-2 text-left text-sm text-ink-900 hover:bg-sand-100";

  return (
    <div className="relative inline-block">
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-2 rounded-full border border-sand-200 bg-white px-4 py-2 text-sm font-medium text-ink-900 hover:bg-sand-100"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
          <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
        </svg>
        Share
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 z-20 mt-2 w-52 rounded-card border border-sand-200 bg-white p-1.5 shadow-lg">
            <a className={item} href={whatsapp} target="_blank" rel="noreferrer" onClick={() => { track("whatsapp"); setOpen(false); }}>
              WhatsApp
            </a>
            <a className={item} href={twitter} target="_blank" rel="noreferrer" onClick={() => { track("x"); setOpen(false); }}>
              X (Twitter)
            </a>
            <a className={item} href={linkedin} target="_blank" rel="noreferrer" onClick={() => { track("linkedin"); setOpen(false); }}>
              LinkedIn
            </a>
            <button className={item} onClick={copyLink}>
              {copied ? "Link copied ✓" : "Copy link"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
