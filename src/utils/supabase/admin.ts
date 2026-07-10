import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client.
 * Bypasses Row Level Security — use ONLY in server-side trusted contexts
 * such as cron jobs, webhooks, and payment callbacks.
 * NEVER import this in Client Components or expose to the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable."
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
