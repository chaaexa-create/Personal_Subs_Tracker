import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatIDR, getDaysUntilDue, getMonthlyEquivalent } from "@/lib/utils";
import type { Subscription } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  Hiburan:       "bg-purple-500/15 text-purple-300",
  Musik:         "bg-pink-500/15 text-pink-300",
  Penyimpanan:   "bg-sky-500/15 text-sky-300",
  Produktivitas: "bg-blue-500/15 text-blue-300",
  Edukasi:       "bg-green-500/15 text-green-300",
  Kesehatan:     "bg-emerald-500/15 text-emerald-300",
  Gaming:        "bg-yellow-500/15 text-yellow-300",
  Berita:        "bg-orange-500/15 text-orange-300",
};

function getAvatarColor(name: string): string {
  const colors = [
    "bg-red-500/20 text-red-300",
    "bg-orange-500/20 text-orange-300",
    "bg-amber-500/20 text-amber-300",
    "bg-green-500/20 text-green-300",
    "bg-teal-500/20 text-teal-300",
    "bg-blue-500/20 text-blue-300",
    "bg-indigo-500/20 text-indigo-300",
    "bg-purple-500/20 text-purple-300",
    "bg-pink-500/20 text-pink-300",
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

interface DueBadgeProps {
  days: number;
}
function DueBadge({ days }: DueBadgeProps) {
  if (days < 0)
    return (
      <span className="text-xs text-muted-foreground">Sudah lewat</span>
    );
  if (days === 0)
    return (
      <span className="text-xs font-semibold text-destructive animate-pulse">
        Hari ini!
      </span>
    );
  if (days === 1)
    return (
      <span className="text-xs font-semibold text-destructive">Besok!</span>
    );
  if (days <= 3)
    return (
      <span className="text-xs font-medium text-orange-400">{days}h lagi</span>
    );
  if (days <= 7)
    return (
      <span className="text-xs font-medium text-yellow-400">{days}h lagi</span>
    );
  return (
    <span className="text-xs text-muted-foreground">{days} hari lagi</span>
  );
}

interface SubscriptionCardProps {
  subscription: Subscription;
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const { name, price, billing_cycle, next_bill_date, category } = subscription;
  const days = getDaysUntilDue(next_bill_date);
  const monthlyEq = getMonthlyEquivalent(subscription);
  const isUrgent = days >= 0 && days <= 3;
  const categoryColor =
    CATEGORY_COLORS[category] ?? "bg-muted text-muted-foreground";
  const avatarColor = getAvatarColor(name);

  const billingLabel =
    billing_cycle === "monthly" ? "/ bln" : `/ thn (≈${formatIDR(monthlyEq)}/bln)`;

  return (
    <div
      className={cn(
        "group flex items-center gap-4 rounded-xl border bg-card px-4 py-3.5 transition-all hover:bg-card/80",
        isUrgent
          ? "border-orange-500/30"
          : "border-border"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
          avatarColor
        )}
        aria-hidden
      >
        {name.slice(0, 2).toUpperCase()}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm truncate">{name}</span>
          <Badge
            variant="secondary"
            className={cn(
              "hidden sm:inline-flex text-[10px] px-1.5 py-0 h-4 font-medium border-0",
              categoryColor
            )}
          >
            {category}
          </Badge>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-xs text-muted-foreground">
            {formatIDR(price)} {billingLabel}
          </span>
        </div>
      </div>

      {/* Due date */}
      <div className="flex shrink-0 flex-col items-end gap-1">
        <DueBadge days={days} />
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <CalendarDays className="h-3 w-3" />
          {new Date(next_bill_date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
          })}
        </div>
      </div>
    </div>
  );
}

export function SubscriptionCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3.5">
      <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
        <div className="h-3 w-12 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
