import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

// Dynamic sitemap: every approved job gets listed so Google indexes each
// job URL. This is the free-traffic engine — keep it working.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { data } = await supabase
    .from("jobs")
    .select("slug, created_at")
    .eq("status", "approved")
    .limit(5000);

  const jobs = (data ?? []).map((j: any) => ({
    url: `${site}/jobs/${j.slug}`,
    lastModified: j.created_at,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  return [
    { url: site, lastModified: new Date(), changeFrequency: "hourly", priority: 1 },
    { url: `${site}/how-we-vet`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site}/post`, changeFrequency: "monthly", priority: 0.5 },
    ...jobs,
  ];
}
