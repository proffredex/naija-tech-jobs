import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Simple shared-password gate. Fine for a solo operator at launch; swap for
// Supabase Auth once you have a team. The password check happens server-side.

function authed(req: NextRequest): boolean {
  const pass = req.headers.get("x-admin-password");
  return !!pass && pass === process.env.ADMIN_PASSWORD;
}

// GET → list pending jobs to review.
export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabaseAdmin
    .from("jobs")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });
  return NextResponse.json({ jobs: data ?? [] });
}

// POST → approve or reject a job by id.
export async function POST(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, action } = await req.json();
  if (!id || !["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const update =
    action === "approve"
      ? { status: "approved" as const, approved_at: new Date().toISOString() }
      : { status: "rejected" as const };

  const { error } = await supabaseAdmin.from("jobs").update(update).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
