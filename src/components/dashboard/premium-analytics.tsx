"use client";

import { useState } from "react";
import Link from "next/link";
import { Crown, TrendingUp } from "lucide-react";
import { cn, formatIDR, getMonthlyEquivalent } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import type { Subscription } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MonthPoint {
  label: string;
  shortLabel: string;
  total: number;
  recurring: number;
  oneTime: number;
  isCurrentMonth: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
] as const;

function buildProjection(subscriptions: Subscription[]): MonthPoint[] {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    let recurring = 0;
    let oneTime = 0;

    for (const sub of subscriptions) {
      if (sub.status !== "active") continue;
      if (sub.billing_cycle === "monthly") {
        recurring += sub.price;
      } else {
        // Yearly: contributes only in the month it actually bills
        const bill = new Date(sub.next_bill_date);
        const diffMonths =
          (y - bill.getFullYear()) * 12 + (m - bill.getMonth());
        if (diffMonths >= 0 && diffMonths % 12 === 0) oneTime += sub.price;
      }
    }

    return {
      label: `${MONTH_LABELS[m]} ${y}`,
      shortLabel: MONTH_LABELS[m],
      total: recurring + oneTime,
      recurring,
      oneTime,
      isCurrentMonth: i === 0,
    };
  });
}

// ─── Premium analytics (full chart) ──────────────────────────────────────────

interface PremiumAnalyticsProps {
  subscriptions: Subscription[];
}

export function PremiumAnalytics({ subscriptions }: PremiumAnalyticsProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = buildProjection(subscriptions);
  const maxVal = Math.max(...data.map((d) => d.total), 1);
  const annualTotal = data.reduce((s, d) => s + d.total, 0);
  const avgMonthly = annualTotal / 12;

  const topSubs = [...subscriptions]
    .sort((a, b) => getMonthlyEquivalent(b) - getMonthlyEquivalent(a))
    .slice(0, 3);

  if (subscriptions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/30">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <h3 className="text-sm font-semibold">Analitik Lanjutan</h3>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
            PREMIUM
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          Tambahkan langganan untuk melihat tren pengeluaran dan proyeksi tahunanmu.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/30">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <h3 className="text-sm font-semibold">Analitik Lanjutan</h3>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
            PREMIUM
          </span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <TrendingUp className="w-3.5 h-3.5" />
          <span className="text-xs">12 bulan ke depan</span>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-muted/40 px-3 py-2.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
            Proyeksi Tahunan
          </p>
          <p className="text-base font-bold tabular-nums">{formatIDR(annualTotal)}</p>
        </div>
        <div className="rounded-lg bg-muted/40 px-3 py-2.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
            Rata-rata / Bulan
          </p>
          <p className="text-base font-bold tabular-nums">{formatIDR(avgMonthly)}</p>
        </div>
      </div>

      {/* Bar chart */}
      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-3">
          Tren Pengeluaran Bulanan
        </p>

        {/* Bars */}
        <div
          className="flex items-end gap-[3px] h-[100px]"
          role="img"
          aria-label="Grafik batang proyeksi pengeluaran per bulan"
        >
          {data.map((point, i) => {
            const heightPct = Math.max((point.total / maxVal) * 100, 2);
            const isHovered = hoveredIdx === i;
            const isCurrent = point.isCurrentMonth;
            const hasYearly = point.oneTime > 0;
            const yearlyPct = hasYearly ? (point.oneTime / point.total) * 100 : 0;
            const recurringPct = 100 - yearlyPct;

            return (
              <div
                key={point.label}
                className="relative flex-1 cursor-default"
                style={{ height: `${heightPct}%` }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Tooltip */}
                {isHovered && (
                  <div
                    className={cn(
                      "absolute bottom-full mb-2 z-20 w-[144px] rounded-lg border border-border",
                      "bg-popover text-popover-foreground shadow-lg p-2.5 pointer-events-none",
                      // flip left when near right edge
                      i >= 9 ? "right-0" : "left-1/2 -translate-x-1/2"
                    )}
                  >
                    <p className="text-[11px] font-semibold mb-1.5">{point.label}</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground">Total</span>
                        <span className="font-medium">{formatIDR(point.total)}</span>
                      </div>
                      {point.recurring > 0 && (
                        <div className="flex justify-between text-[10px]">
                          <span className="text-muted-foreground">Bulanan</span>
                          <span>{formatIDR(point.recurring)}</span>
                        </div>
                      )}
                      {point.oneTime > 0 && (
                        <div className="flex justify-between text-[10px]">
                          <span className="text-amber-600 dark:text-amber-400">Tahunan</span>
                          <span className="text-amber-600 dark:text-amber-400 font-medium">
                            {formatIDR(point.oneTime)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Stacked bar: amber (top) = yearly, primary (bottom) = monthly */}
                <div className="absolute inset-0 flex flex-col overflow-hidden rounded-t-[3px]">
                  {hasYearly && (
                    <div
                      className="w-full shrink-0 bg-amber-400 dark:bg-amber-500 rounded-t-[3px]"
                      style={{ height: `${yearlyPct}%` }}
                    />
                  )}
                  <div
                    className={cn(
                      "w-full flex-1 transition-colors duration-100",
                      isCurrent
                        ? "bg-primary"
                        : isHovered
                        ? "bg-primary/70"
                        : "bg-primary/45"
                    )}
                    style={hasYearly ? undefined : { borderRadius: "3px 3px 0 0" }}
                  />
                </div>

                {/* Invisible expand hit area for thin bars */}
                <div className="absolute -inset-x-0.5 inset-y-0" />
              </div>
            );
          })}
        </div>

        {/* Month labels */}
        <div className="flex gap-[3px] mt-1.5">
          {data.map((point) => (
            <div key={point.label} className="flex-1 text-center">
              <span
                className={cn(
                  "text-[9px]",
                  point.isCurrentMonth
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {point.shortLabel}
              </span>
            </div>
          ))}
        </div>

        {/* Chart legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-3 rounded-[2px] bg-primary/45" />
            <span className="text-[10px] text-muted-foreground">Bulanan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-3 rounded-[2px] bg-amber-400 dark:bg-amber-500" />
            <span className="text-[10px] text-muted-foreground">Tagihan tahunan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-3 rounded-[2px] bg-primary" />
            <span className="text-[10px] text-muted-foreground">Bulan ini</span>
          </div>
        </div>
      </div>

      {/* Top subscriptions by cost */}
      {topSubs.length > 0 && (
        <div>
          <p className="text-[11px] font-medium text-muted-foreground mb-2.5">
            Langganan Terbesar
          </p>
          <div className="space-y-2.5">
            {topSubs.map((sub, rank) => {
              const monthly = getMonthlyEquivalent(sub);
              const barPct =
                avgMonthly > 0
                  ? Math.min((monthly / avgMonthly) * 100, 100)
                  : 0;
              return (
                <div key={sub.id} className="flex items-center gap-3">
                  <span className="text-[10px] text-muted-foreground w-3 shrink-0 tabular-nums">
                    {rank + 1}
                  </span>
                  <span className="text-xs flex-1 truncate">{sub.name}</span>
                  <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden hidden sm:block shrink-0">
                    <div
                      className="h-full rounded-full bg-primary/60"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium tabular-nums shrink-0">
                    {formatIDR(monthly)}
                    <span className="text-[10px] font-normal text-muted-foreground">/bln</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Analytics teaser (locked preview for free tier) ─────────────────────────

export function AnalyticsTeaser() {
  const mockHeights = [42, 58, 44, 62, 50, 72, 46, 68, 54, 82, 50, 62];

  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 relative overflow-hidden min-h-[200px]">
      {/* Blurred mock preview */}
      <div
        className="p-5 space-y-4 blur-[3px] select-none pointer-events-none"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-full bg-amber-200 dark:bg-amber-800" />
          <div className="h-2.5 w-28 rounded bg-muted" />
          <div className="h-4 w-14 rounded bg-muted" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-muted/60 h-14" />
          <div className="rounded-lg bg-muted/60 h-14" />
        </div>
        <div className="flex items-end gap-[3px] h-[80px]">
          {mockHeights.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-[3px] bg-primary/25"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      {/* Lock overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70 backdrop-blur-[1px] px-4">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/40 mb-3">
          <Crown className="w-5 h-5 text-amber-500" />
        </div>
        <p className="text-sm font-semibold mb-1">Analitik Lanjutan</p>
        <p className="text-xs text-muted-foreground text-center max-w-52 mb-4 leading-relaxed">
          Lihat tren pengeluaran 12 bulan dan proyeksi tahunan langgananmu
        </p>
        <Link
          href="/subscriptions"
          className={cn(
            buttonVariants({ size: "sm" }),
            "bg-amber-500 hover:bg-amber-600 text-white dark:bg-amber-500 dark:hover:bg-amber-600"
          )}
        >
          Upgrade ke Premium
        </Link>
      </div>
    </div>
  );
}
