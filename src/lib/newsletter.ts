// Shared weekly-newsletter logic. Called by BOTH:
//   • the CLI script  src/emails/newsletter.ts   (manual, run yourself)
//   • the cron route   src/app/api/cron/newsletter/route.ts  (automated on Vercel)
// Keeping the logic here means there's one source of truth for the email.

import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { JOB_TYPE_LABELS, formatSalary, Job } from "./types";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function jobRow(job: Job): string {
  const salary = formatSalary(job);
  return `
    <tr><td style="padding:12px 0;border-bottom:1px solid #e7e0d3;">
      <a href="${SITE}/jobs/${job.slug}" style="color:#124637;font-weight:600;text-decoration:none;font-size:16px;">
        ${job.title}
      </a>
      <div style="color:#2e2a24;font-size:14px;">
        ${job.company}${job.location ? " · " + job.location : ""} ·
        <span style="color:#175a4a;">${JOB_TYPE_LABELS[job.job_type]}</span>
        ${salary ? ` · <strong>${salary}${job.currency !== "NGN" ? " (global pay)" : ""}</strong>` : ""}
      </div>
    </td></tr>`;
}

export interface SendResult {
  sent: number;
  jobCount: number;
  skipped?: string;
}

export async function sendWeeklyNewsletter(): Promise<SendResult> {
  const resend = new Resend(process.env.RESEND_API_KEY!);
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();

  const { data: jobs } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "approved")
    .gte("approved_at", weekAgo)
    .order("is_featured", { ascending: false })
    .order("approved_at", { ascending: false });

  if (!jobs || jobs.length === 0) {
    return { sent: 0, jobCount: 0, skipped: "No new jobs this week." };
  }

  const { data: subs } = await supabase.from("subscribers").select("email");
  if (!subs || subs.length === 0) {
    return { sent: 0, jobCount: jobs.length, skipped: "No subscribers yet." };
  }

  const html = `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1a1712;">
      <h1 style="font-size:20px;color:#124637;">${jobs.length} new roles for Nigerian tech talent</h1>
      <p style="color:#2e2a24;font-size:14px;">Local and remote, hand-checked this week.</p>
      <table style="width:100%;border-collapse:collapse;">${(jobs as Job[]).map(jobRow).join("")}</table>
      <p style="margin-top:24px;">
        <a href="${SITE}" style="background:#124637;color:#faf8f4;padding:10px 20px;border-radius:999px;text-decoration:none;font-size:14px;">
          Browse all jobs →
        </a>
      </p>
      <p style="color:#2e2a24;font-size:12px;margin-top:24px;">
        You subscribed at ${SITE}. Reply "unsubscribe" to opt out.
      </p>
    </div>`;

  const from = process.env.NEWSLETTER_FROM || "Naija Tech Jobs <onboarding@resend.dev>";
  const subject = `${jobs.length} new tech roles this week 🇳🇬`;

  let sent = 0;
  for (const s of subs) {
    try {
      await resend.emails.send({ from, to: s.email, subject, html });
      sent++;
    } catch (e) {
      console.error(`Failed to send to ${s.email}:`, e);
    }
  }

  return { sent, jobCount: jobs.length };
}
