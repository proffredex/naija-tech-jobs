import { createClient } from "@supabase/supabase-js";

// Public (browser-safe) client. Uses the anon key + RLS, so it can only
// read approved jobs. Never do privileged writes with this.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
