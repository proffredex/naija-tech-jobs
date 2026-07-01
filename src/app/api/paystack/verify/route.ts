import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { verifyTransaction } from "@/lib/paystack";

// Paystack redirects the employer here after payment. We verify server-side
// (never trust the redirect alone), mark the payment + job as paid, and send
// the employer to a "we've received it, pending review" page. The job does
// NOT go live until you approve it in /admin.

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  if (!reference) {
    return NextResponse.redirect(`${site}/post?status=error`);
  }

  try {
    const data = await verifyTransaction(reference);

    if (data.status !== "success") {
      await supabaseAdmin.from("payments").update({ status: "failed" }).eq("reference", reference);
      return NextResponse.redirect(`${site}/post?status=failed`);
    }

    // Mark payment success.
    await supabaseAdmin.from("payments").update({ status: "success" }).eq("reference", reference);

    // Mark the job paid (still pending approval).
    const jobId = data.metadata?.job_id;
    if (jobId) {
      await supabaseAdmin.from("jobs").update({ is_paid: true }).eq("id", jobId);
    }

    return NextResponse.redirect(`${site}/post?status=success`);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(`${site}/post?status=error`);
  }
}
