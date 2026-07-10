import { PlusCircle, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DashboardEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
        <LayoutDashboard className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="font-semibold text-base mb-1">Belum ada langganan aktif</h3>
      <p className="text-muted-foreground text-sm max-w-xs leading-relaxed mb-6">
        Tambahkan langganan pertamamu — Netflix, Spotify, atau apapun yang kamu bayar setiap bulan.
      </p>
      <Link
        href="/subscriptions"
        className={cn(buttonVariants({ size: "sm" }), "gap-2")}
      >
        <PlusCircle className="h-4 w-4" />
        Tambah Langganan
      </Link>
    </div>
  );
}
