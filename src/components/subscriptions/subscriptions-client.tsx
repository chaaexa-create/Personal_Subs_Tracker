"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SubscriptionItem } from "./subscription-item";
import { SubscriptionFormDialog } from "./subscription-form-dialog";
import { PaywallModal } from "./paywall-modal";
import { upgradeToPremium } from "@/app/actions/profile";
import type { Subscription } from "@/types";
import { FREE_TIER_LIMIT } from "@/lib/constants";

interface SubscriptionsClientProps {
  subscriptions: Subscription[];
  totalCount: number;
  userTier: "free" | "premium";
}

function EmptyTab({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-14 text-center px-4 mt-4">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

export function SubscriptionsClient({
  subscriptions,
  totalCount,
  userTier,
}: SubscriptionsClientProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [search, setSearch] = useState("");

  async function handleUpgrade() {
    const result = await upgradeToPremium();
    if (result.error) throw new Error(result.error);
    // Refresh server components so the new tier is reflected everywhere
    router.refresh();
  }

  const isFreeLimitReached = userTier === "free" && totalCount >= FREE_TIER_LIMIT;

  function openAddDialog() {
    if (isFreeLimitReached) {
      setPaywallOpen(true);
      return;
    }
    setEditing(null);
    setFormOpen(true);
  }

  function openEditDialog(sub: Subscription) {
    setEditing(sub);
    setFormOpen(true);
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditing(null);
  }

  // Filter by search query
  const filtered = subscriptions.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  const active = filtered.filter((s) => s.status === "active");
  const cancelled = filtered.filter((s) => s.status === "cancelled");

  const activeCount = subscriptions.filter((s) => s.status === "active").length;
  const cancelledCount = subscriptions.filter((s) => s.status === "cancelled").length;

  return (
    <>
      <div className="space-y-5">
        {/* Header row */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Langganan</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Kelola semua langganan digitalmu.
              {userTier === "free" && (
                <span className="ml-1 text-muted-foreground/70">
                  ({totalCount}/{FREE_TIER_LIMIT} gratis)
                </span>
              )}
            </p>
          </div>
          {/* Desktop add button */}
          <Button
            onClick={openAddDialog}
            size="sm"
            className="hidden sm:flex gap-2 shrink-0"
          >
            <Plus className="h-4 w-4" />
            Tambah Langganan
          </Button>
        </div>

        {/* Search */}
        {subscriptions.length > 0 && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Cari nama atau kategori…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="semua">
          <TabsList>
            <TabsTrigger value="semua">
              Semua
              {subscriptions.length > 0 && (
                <span className="ml-1.5 text-[10px] opacity-60">({subscriptions.length})</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="aktif">
              Aktif
              {activeCount > 0 && (
                <span className="ml-1.5 text-[10px] opacity-60">({activeCount})</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="berhenti">
              Berhenti
              {cancelledCount > 0 && (
                <span className="ml-1.5 text-[10px] opacity-60">({cancelledCount})</span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* All */}
          <TabsContent value="semua">
            {filtered.length === 0 ? (
              <EmptyTab
                message={
                  search
                    ? `Tidak ada langganan yang cocok dengan "${search}".`
                    : "Belum ada langganan. Tambahkan yang pertama!"
                }
              />
            ) : (
              <div className="space-y-2 mt-4">
                {filtered.map((sub) => (
                  <SubscriptionItem
                    key={sub.id}
                    subscription={sub}
                    onEdit={openEditDialog}
                    onPaywall={() => setPaywallOpen(true)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Active */}
          <TabsContent value="aktif">
            {active.length === 0 ? (
              <EmptyTab message="Tidak ada langganan aktif." />
            ) : (
              <div className="space-y-2 mt-4">
                {active.map((sub) => (
                  <SubscriptionItem
                    key={sub.id}
                    subscription={sub}
                    onEdit={openEditDialog}
                    onPaywall={() => setPaywallOpen(true)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Cancelled / history */}
          <TabsContent value="berhenti">
            {cancelled.length === 0 ? (
              <EmptyTab message="Belum ada langganan yang dihentikan." />
            ) : (
              <div className="space-y-2 mt-4">
                {cancelled.map((sub) => (
                  <SubscriptionItem
                    key={sub.id}
                    subscription={sub}
                    onEdit={openEditDialog}
                    onPaywall={() => setPaywallOpen(true)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Mobile FAB */}
      <button
        onClick={openAddDialog}
        aria-label="Tambah langganan"
        className="fixed bottom-20 right-4 sm:hidden z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 active:scale-95 transition-all text-2xl"
      >
        +
      </button>

      {/* Modals */}
      <SubscriptionFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        editing={editing}
        onPaywall={() => {
          setFormOpen(false);
          setPaywallOpen(true);
        }}
      />

      <PaywallModal
        open={paywallOpen}
        onOpenChange={setPaywallOpen}
        onUpgrade={handleUpgrade}
      />
    </>
  );
}
