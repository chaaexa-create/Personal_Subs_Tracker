import { TrendingUp, CalendarClock, Wallet } from "lucide-react";
import { formatIDR, calculateTotalMonthlySpend, getNearestDueDate, getDaysUntilDue } from "@/lib/utils";
import type { Subscription } from "@/types";
import { cn } from "@/lib/utils";

interface MetricCardsProps {
  subscriptions: Subscription[];
}

function DueDateLabel({ days }: { days: number }) {
  if (days < 0) return <span className="text-muted-foreground text-xs">Sudah lewat</span>;
  if (days === 0) return <span className="text-destructive font-semibold text-xs">Hari ini!</span>;
  if (days === 1) return <span className="text-destructive font-semibold text-xs">Besok!</span>;
  if (days <= 3) return <span className="text-orange-400 font-semibold text-xs">{days} hari lagi</span>;
  if (days <= 7) return <span className="text-yellow-400 text-xs">{days} hari lagi</span>;
  return <span className="text-muted-foreground text-xs">{days} hari lagi</span>;
}

export function MetricCards({ subscriptions }: MetricCardsProps) {
  const monthlyTotal = calculateTotalMonthlySpend(subscriptions);
  const annualTotal = monthlyTotal * 12;
  const nearest = getNearestDueDate(subscriptions);
  const nearestDays = nearest ? getDaysUntilDue(nearest.next_bill_date) : null;

  const cards = [
    {
      id: "monthly",
      icon: Wallet,
      label: "Total Bulanan",
      value: formatIDR(monthlyTotal),
      sub: `${subscriptions.length} langganan aktif`,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-400/10",
      highlight: false,
    },
    {
      id: "annual",
      icon: TrendingUp,
      label: "Proyeksi Tahunan",
      value: formatIDR(annualTotal),
      sub: "Potensi kebocoran saldo",
      iconColor: "text-red-400",
      iconBg: "bg-red-400/10",
      highlight: annualTotal > 0,
    },
    {
      id: "due",
      icon: CalendarClock,
      label: "Jatuh Tempo Terdekat",
      value: nearest ? nearest.name : "—",
      sub: nearest && nearestDays !== null ? <DueDateLabel days={nearestDays} /> : "Tidak ada",
      iconColor: nearestDays !== null && nearestDays <= 3 ? "text-orange-400" : "text-green-400",
      iconBg: nearestDays !== null && nearestDays <= 3 ? "bg-orange-400/10" : "bg-green-400/10",
      highlight: nearestDays !== null && nearestDays <= 3,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map(({ id, icon: Icon, label, value, sub, iconColor, iconBg, highlight }) => (
        <div
          key={id}
          className={cn(
            "relative overflow-hidden rounded-xl border bg-card p-5 transition-all",
            highlight
              ? "border-orange-500/30 shadow-[0_0_0_1px_rgba(249,115,22,0.15)]"
              : "border-border"
          )}
        >
          {highlight && (
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent pointer-events-none" />
          )}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider truncate">
                {label}
              </p>
              <p className="mt-2 text-xl font-bold tracking-tight truncate">{value}</p>
              <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
            </div>
            <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", iconBg)}>
              <Icon className={cn("h-4 w-4", iconColor)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MetricCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-start justify-between">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
          </div>
          <div className="h-7 w-32 animate-pulse rounded bg-muted" />
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
