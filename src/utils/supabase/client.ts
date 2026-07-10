import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client.
 * Use inside Client Components and event handlers.
 * Reads cookies automatically via the browser.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
