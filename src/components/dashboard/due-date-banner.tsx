import { AlertTriangle, Bell } from "lucide-react";
import { getDaysUntilDue, formatIDR } from "@/lib/utils";
import type { Subscription } from "@/types";
import { cn } from "@/lib/utils";

interface DueDateBannerProps {
  subscription: Subscription;
}

export function DueDateBanner({ subscription }: DueDateBannerProps) {
  const days = getDaysUntilDue(subscription.next_bill_date);

  // Only render banner if due within 3 days
  if (days > 3 || days < 0) return null;

  const isToday = days === 0;
  const isTomorrow = days === 1;

  const dueText = isToday
    ? "jatuh tempo HARI INI"
    : isTomorrow
    ? "jatuh tempo BESOK"
    : `jatuh tempo dalam ${days} hari`;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3.5",
        isToday || isTomorrow
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-orange-500/40 bg-orange-500/10 text-orange-400"
      )}
      role="alert"
    >
      {isToday || isTomorrow ? (
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
      ) : (
        <Bell className="h-4 w-4 shrink-0 mt-0.5" />
      )}
      <div className="text-sm">
        <span className="font-semibold">{subscription.name}</span>{" "}
        <span className="opacity-90">{dueText} —</span>{" "}
        <span className="font-semibold">{formatIDR(subscription.price)}</span>
        {subscription.billing_cycle === "yearly" && (
          <span className="opacity-75 text-xs"> /tahun</span>
        )}
      </div>
    </div>
  );
}
