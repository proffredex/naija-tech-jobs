import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Records one apply-click. Fired by the ApplyButton just before the user
// leaves for the employer's site. Deliberately lightweight: no auth, returns
// fast, failures are swallowed so a tracking hiccup never blocks an applicant.
//
// Note: this is naive (no per-visitor dedup / bot filtering). Good enough to
// show employers real signal early. Add a visitor hash + rate limit later if
// you need cleaner numbers.

export async function POST(req: NextRequest) {
  try {
    const { job_id } = await req.json();
    if (!job_id) return NextResponse.json({ ok: false }, { status: 400 });

    await supabaseAdmin.from("job_clicks").insert({
      job_id,
      referrer: req.headers.get("referer") || null,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    // Never let tracking errors surface to the user.
    return new NextResponse(null, { status: 204 });
  }
}
