import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Password-gated click stats for the admin. Calls the job_click_stats() SQL
// function (see supabase/click-tracking.sql) which returns per-job totals +
// last-7-days counts, already sorted by recent activity.

function authed(req: NextRequest): boolean {
  const pass = req.headers.get("x-admin-password");
  return !!pass && pass === process.env.ADMIN_PASSWORD;
}

export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabaseAdmin.rpc("job_click_stats");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ stats: data ?? [] });
}
