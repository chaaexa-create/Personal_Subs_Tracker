import { createClient } from "@/utils/supabase/server";
import { AppNavbar } from "@/components/layout/app-navbar";
import { BottomNav } from "@/components/layout/bottom-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userName: string | null = null;
  let userAvatar: string | null = null;
  let userTier: "free" | "premium" = "free";

  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, avatar_url, tier")
      .eq("id", user.id)
      .maybeSingle();
    const profile = data as {
      full_name: string | null;
      avatar_url: string | null;
      tier: string | null;
    } | null;
    userName = profile?.full_name ?? null;
    userAvatar = profile?.avatar_url ?? null;
    userTier = (profile?.tier === "premium" ? "premium" : "free");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppNavbar
        userEmail={user?.email}
        userAvatar={userAvatar}
        userName={userName}
        userTier={userTier}
      />
      <main className="flex-1 container mx-auto max-w-screen-md px-4 py-6 pb-24 sm:pb-6">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
