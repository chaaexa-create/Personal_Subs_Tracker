import { MetricCardsSkeleton } from "./metric-cards";
import { SubscriptionCardSkeleton } from "./subscription-card";

export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <MetricCardsSkeleton />

      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <SubscriptionCardSkeleton key={i} />
          ))}
        </div>
      </div>

      {/* Category breakdown skeleton */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="h-4 w-44 animate-pulse rounded bg-muted" />
        <div className="h-2.5 w-full animate-pulse rounded-full bg-muted" />
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-muted" />
              <div className="h-3 flex-1 animate-pulse rounded bg-muted" />
              <div className="h-3 w-16 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
