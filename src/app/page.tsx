import { supabase } from "@/lib/supabase";
import { Job } from "@/lib/types";
import JobBoard from "@/components/JobBoard";

// Revalidate the homepage every 5 minutes so new approved jobs show up
// without a full redeploy.
export const revalidate = 300;

async function getJobs(): Promise<Job[]> {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "approved")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error("Failed to load jobs:", error.message);
    return [];
  }
  return (data as Job[]) ?? [];
}

export default async function HomePage() {
  const jobs = await getJobs();

  return (
    <>
      {/* Hero — the thesis: one board, both worlds, vetted. */}
      <section className="border-b border-sand-200 bg-gradient-to-b from-pine-700 to-pine-900 text-sand-50">
        <div className="mx-auto max-w-5xl px-5 py-14 md:py-20">
          <p className="text-sm font-medium uppercase tracking-wider text-amber-400">
            For Nigerian tech talent
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight md:text-5xl">
            Local roles and global-paying remote jobs — every listing vetted by hand.
          </h1>
          <p className="mt-4 max-w-xl text-sand-100/90">
            No fake postings. No pay-to-apply. Just real jobs at Nigerian startups and
            international companies hiring Nigerians to work remotely.
          </p>
        </div>
      </section>

      <JobBoard jobs={jobs} />
    </>
  );
}
