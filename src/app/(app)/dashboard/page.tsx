import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";

async function DashboardGreeting() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const name = (profile as { full_name: string | null } | null)?.full_name;
  const firstName = name?.split(" ")[0];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">
        {firstName ? `${greeting}, ${firstName} 👋` : "Dashboard"}
      </h1>
      <p className="text-muted-foreground text-sm mt-1">
        Ringkasan pengeluaran langganan aktifmu.
      </p>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div>
            <div className="h-8 w-48 animate-pulse rounded bg-muted" />
            <div className="h-4 w-64 animate-pulse rounded bg-muted mt-2" />
          </div>
        }
      >
        <DashboardGreeting />
      </Suspense>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
