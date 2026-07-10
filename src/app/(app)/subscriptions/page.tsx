import { createClient } from "@/utils/supabase/server";
import { SubscriptionsClient } from "@/components/subscriptions/subscriptions-client";
import type { Subscription } from "@/types";

export default async function SubscriptionsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch ALL subscriptions (both active + cancelled), ordered by created_at DESC
  const { data: rows } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user?.id ?? "")
    .order("created_at", { ascending: false });

  const subscriptions = (rows ?? []) as Subscription[];
  const totalCount = subscriptions.length;

  // Fetch user tier
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const userTier =
    ((profileRow as { tier?: string } | null)?.tier ?? "free") as "free" | "premium";

  return (
    <SubscriptionsClient
      subscriptions={subscriptions}
      totalCount={totalCount}
      userTier={userTier}
    />
  );
}
