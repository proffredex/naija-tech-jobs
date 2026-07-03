import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Records one share, with the channel it went to. Fired by ShareButton.
// Same lightweight, fail-silent pattern as /api/track-click.

export async function POST(req: NextRequest) {
  try {
    const { job_id, channel } = await req.json();
    if (!job_id) return NextResponse.json({ ok: false }, { status: 400 });

    await supabaseAdmin.from("job_shares").insert({
      job_id,
      channel: channel || null,
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
