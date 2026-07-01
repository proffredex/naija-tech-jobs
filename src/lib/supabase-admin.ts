import { createClient } from "@supabase/supabase-js";

// Server-only client using the service-role key. This BYPASSES row level
// security, so it must never be imported into a client component or exposed
// to the browser. Use it in route handlers / server actions only.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);
