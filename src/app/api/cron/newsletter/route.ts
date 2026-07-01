import { NextRequest, NextResponse } from "next/server";
import { sendWeeklyNewsletter } from "@/lib/newsletter";

// Vercel Cron hits this route on the schedule set in vercel.json. Vercel sends
// an `Authorization: Bearer ${CRON_SECRET}` header — we reject anything else so
// the endpoint can't be triggered by randoms hitting the URL.

export const dynamic = "force-dynamic";
export const maxDuration = 60; // give the send loop room

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await sendWeeklyNewsletter();
    return NextResponse.json({ ok: true, ...result });
  } catch (e: any) {
    console.error("Newsletter cron failed:", e);
    return NextResponse.json({ error: e.message || "Send failed" }, { status: 500 });
  }
}
