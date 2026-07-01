"use client";

// Renders the "Apply" link and logs a click on the way out. Uses fetch with
// keepalive so the request survives even as the new tab opens. We never
// preventDefault — tracking must never get between an applicant and the job.

export default function ApplyButton({
  jobId,
  applyUrl,
  company,
}: {
  jobId: string;
  applyUrl: string;
  company: string;
}) {
  function track() {
    try {
      fetch("/api/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: jobId }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* ignore */
    }
  }

  return (
    <a
      href={applyUrl}
      onClick={track}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-block rounded-full bg-pine-700 px-6 py-3 font-medium text-sand-50 hover:bg-pine-600"
    >
      Apply on {company}&rsquo;s site &rarr;
    </a>
  );
}
