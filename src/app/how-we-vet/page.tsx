import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How we vet every job",
  description:
    "Every listing on Naija Tech Jobs is checked by a human before it goes live. No scams, no pay-to-apply, no fake remote roles. Here's exactly how we vet.",
};

// The public face of the vetting checklist. Trust is the moat, so we make the
// vetting visible instead of hiding it. This page doubles as a link you can
// drop in communities to explain why the board is different.

const checks: { title: string; body: string }[] = [
  {
    title: "We confirm the company is real",
    body: "A working website or a findable LinkedIn presence, and an application link that actually belongs to the company. Look-alike domains don't make it through.",
  },
  {
    title: "You never pay to apply",
    body: "No application fees. No “training” fees. No bank details up front. If a listing asks a candidate for money at any stage, it's rejected on sight — no exceptions.",
  },
  {
    title: "The role has to be real and specific",
    body: "Concrete responsibilities and requirements for actual tech work. Vague “earn from home, no experience” postings are exactly what we exist to keep out.",
  },
  {
    title: "Remote roles must actually accept Nigerians",
    body: "We check the fine print. A role tagged “remote, international” genuinely welcomes Nigeria-based applicants — no “must be US-based” buried at the bottom.",
  },
  {
    title: "Compensation has to be believable",
    body: "Salaries are sanity-checked against the role and market. Bait numbers designed to lure applicants get the listing rejected.",
  },
  {
    title: "You apply directly with the employer",
    body: "Every “Apply” button links straight to the company's own application page. We're a directory, not a middleman — we never sit between you and the job.",
  },
];

export default function HowWeVetPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-sm font-medium uppercase tracking-wider text-amber-600">Our promise</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ink-900">
        Every job here is checked by a human first.
      </h1>
      <p className="mt-4 text-lg text-ink-700">
        The Nigerian job market is full of fake “remote” roles and pay-to-apply scams. We built this
        board to be the opposite: a place where every single listing is reviewed by a person before
        it ever goes live. Here's exactly what that review looks like.
      </p>

      <div className="mt-10 space-y-4">
        {checks.map((c, i) => (
          <div key={i} className="rounded-card border border-sand-200 bg-white p-5">
            <div className="flex gap-4">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pine-700 text-sm font-semibold text-sand-50">
                {i + 1}
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-ink-900">{c.title}</h2>
                <p className="mt-1 text-ink-700">{c.body}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-card border border-pine-100 bg-pine-50 p-6">
        <h2 className="font-display text-lg font-bold text-pine-700">See something wrong?</h2>
        <p className="mt-1 text-ink-700">
          If a listing ever slips through that shouldn't have, tell us and we'll pull it fast. The
          trust of this community is the whole point — we'd rather have a smaller board that's
          completely clean than a big one that isn't.
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="rounded-full bg-pine-700 px-5 py-2.5 font-medium text-sand-50 hover:bg-pine-600">
          Browse vetted jobs →
        </Link>
        <Link href="/post" className="rounded-full border border-sand-200 px-5 py-2.5 font-medium text-ink-900 hover:bg-sand-100">
          Post a job
        </Link>
      </div>
    </div>
  );
}
