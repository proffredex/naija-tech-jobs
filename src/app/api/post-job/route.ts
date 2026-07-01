import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { initializeTransaction } from "@/lib/paystack";
import { makeSlug, JobType, Currency } from "@/lib/types";

// Employer submits a job → we save it as `pending` + unpaid, then kick off
// a Paystack checkout. The job only goes live after (a) payment succeeds and
// (b) you approve it. Two gates = quality control + revenue.

interface Body {
  title: string;
  company: string;
  email: string;
  location?: string;
  job_type: JobType;
  category?: string;
  tags?: string;
  description: string;
  apply_url: string;
  currency?: Currency;
  salary_min?: number;
  salary_max?: number;
  featured?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;

    // Minimal validation — never trust the client.
    for (const field of ["title", "company", "email", "description", "apply_url", "job_type"] as const) {
      if (!body[field]) return NextResponse.json({ error: `Missing ${field}` }, { status: 400 });
    }
    if (!/^https?:\/\//.test(body.apply_url)) {
      return NextResponse.json({ error: "apply_url must be a valid URL" }, { status: 400 });
    }

    const slug = makeSlug(body.title, body.company);
    const tags = (body.tags || "").split(",").map((t) => t.trim()).filter(Boolean);

    // 1. Insert the pending job (server-side, bypasses RLS).
    const { data: job, error } = await supabaseAdmin
      .from("jobs")
      .insert({
        slug,
        title: body.title,
        company: body.company,
        location: body.location || null,
        job_type: body.job_type,
        category: body.category || null,
        tags,
        description: body.description,
        apply_url: body.apply_url,
        currency: body.currency || "NGN",
        salary_min: body.salary_min || null,
        salary_max: body.salary_max || null,
        is_featured: !!body.featured,
        is_paid: false,
        status: "pending",
        source: "employer",
        posted_by: body.email,
      })
      .select()
      .single();

    if (error || !job) {
      console.error(error);
      return NextResponse.json({ error: "Could not save job" }, { status: 500 });
    }

    // 2. Start Paystack checkout.
    const priceNaira = Number(process.env.NEXT_PUBLIC_JOB_POST_PRICE_NGN || 25000);
    const amountKobo = priceNaira * 100;
    const reference = `job_${job.id}_${Date.now()}`;
    const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    await supabaseAdmin.from("payments").insert({
      job_id: job.id,
      reference,
      email: body.email,
      amount: amountKobo,
      currency: "NGN",
      status: "pending",
    });

    const { authorization_url } = await initializeTransaction({
      email: body.email,
      amountKobo,
      reference,
      callbackUrl: `${site}/api/paystack/verify?reference=${reference}`,
      metadata: { job_id: job.id, slug },
    });

    return NextResponse.json({ authorization_url });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
