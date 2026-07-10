import { formatIDR, getMonthlyEquivalent } from "@/lib/utils";
import type { Subscription } from "@/types";

const CATEGORY_BAR_COLORS: Record<string, string> = {
  Hiburan:       "bg-purple-500",
  Musik:         "bg-pink-500",
  Penyimpanan:   "bg-sky-500",
  Produktivitas: "bg-blue-500",
  Edukasi:       "bg-green-500",
  Kesehatan:     "bg-emerald-500",
  Gaming:        "bg-yellow-500",
  Berita:        "bg-orange-500",
  Lainnya:       "bg-slate-500",
  Uncategorized: "bg-zinc-500",
};

interface CategoryBreakdownProps {
  subscriptions: Subscription[];
}

export function CategoryBreakdown({ subscriptions }: CategoryBreakdownProps) {
  if (subscriptions.length === 0) return null;

  // Aggregate monthly spend per category
  const categoryMap = new Map<string, number>();
  for (const sub of subscriptions) {
    const monthly = getMonthlyEquivalent(sub);
    categoryMap.set(sub.category, (categoryMap.get(sub.category) ?? 0) + monthly);
  }

  const total = Array.from(categoryMap.values()).reduce((a, b) => a + b, 0);

  // Sort by spend descending
  const entries = Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Pengeluaran per Kategori</h3>
        <span className="text-xs text-muted-foreground">per bulan</span>
      </div>

      {/* Stacked bar */}
      <div className="flex h-2.5 w-full overflow-hidden rounded-full gap-px">
        {entries.map(([category, amount]) => {
          const pct = total > 0 ? (amount / total) * 100 : 0;
          const color = CATEGORY_BAR_COLORS[category] ?? "bg-zinc-500";
          return (
            <div
              key={category}
              className={`${color} transition-all first:rounded-l-full last:rounded-r-full`}
              style={{ width: `${pct}%` }}
              title={`${category}: ${formatIDR(amount)}`}
            />
          );
        })}
      </div>

      {/* Legend rows */}
      <div className="space-y-2.5">
        {entries.map(([category, amount]) => {
          const pct = total > 0 ? (amount / total) * 100 : 0;
          const color = CATEGORY_BAR_COLORS[category] ?? "bg-zinc-500";
          return (
            <div key={category} className="flex items-center gap-3">
              <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
              <span className="flex-1 text-xs text-muted-foreground truncate">
                {category}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-24 hidden sm:block">
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${color} opacity-60`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-medium w-20 text-right">
                  {formatIDR(amount)}
                </span>
                <span className="text-[10px] text-muted-foreground w-8 text-right">
                  {pct.toFixed(0)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
