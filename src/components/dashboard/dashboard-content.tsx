import { createClient } from "@/utils/supabase/server";
import type { Subscription } from "@/types";
import { getNearestDueDate } from "@/lib/utils";
import { MetricCards } from "./metric-cards";
import { SubscriptionCard } from "./subscription-card";
import { CategoryBreakdown } from "./category-breakdown";
import { DashboardEmptyState } from "./empty-state";
import { DueDateBanner } from "./due-date-banner";
import { PremiumAnalytics, AnalyticsTeaser } from "./premium-analytics";

export async function DashboardContent() {
  const supabase = await createClient();

  // Fetch subscriptions and current user in parallel
  const [{ data, error }, { data: authData }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("*")
      .eq("status", "active")
      .order("next_bill_date", { ascending: true }),
    supabase.auth.getUser(),
  ]);

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
        Gagal memuat data: {error.message}
      </div>
    );
  }

  // Fetch tier after resolving the user ID
  let tier: "free" | "premium" = "free";
  const userId = authData.user?.id;
  if (userId) {
    const { data: profileData } = await supabase
      .from("profiles")
      .select("tier")
      .eq("id", userId)
      .maybeSingle();
    if ((profileData as { tier?: string } | null)?.tier === "premium") {
      tier = "premium";
    }
  }

  const subscriptions = (data ?? []) as Subscription[];
  const nearest = getNearestDueDate(subscriptions);

  return (
    <div className="space-y-5">
      {/* Urgency banner — only visible when ≤ 3 days to due */}
      {nearest && <DueDateBanner subscription={nearest} />}

      {/* Financial metric widgets */}
      <MetricCards subscriptions={subscriptions} />

      {/* Active subscription list */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            Langganan Aktif
            {subscriptions.length > 0 && (
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                ({subscriptions.length})
              </span>
            )}
          </h2>
        </div>

        {subscriptions.length === 0 ? (
          <DashboardEmptyState />
        ) : (
          <div className="space-y-2">
            {subscriptions.map((sub) => (
              <SubscriptionCard key={sub.id} subscription={sub} />
            ))}
          </div>
        )}
      </section>

      {/* Category breakdown — only when there's data */}
      {subscriptions.length > 0 && (
        <CategoryBreakdown subscriptions={subscriptions} />
      )}

      {/* Advanced analytics — full view for premium, locked teaser for free */}
      {tier === "premium" ? (
        <PremiumAnalytics subscriptions={subscriptions} />
      ) : (
        <AnalyticsTeaser />
      )}
    </div>
  );
}
