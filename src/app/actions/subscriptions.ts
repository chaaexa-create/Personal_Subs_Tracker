"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { FREE_TIER_LIMIT } from "@/lib/constants";
import type { BillingCycle } from "@/types";

type ActionResult = { error?: string };

export interface SubscriptionInput {
  name: string;
  price: number;
  billing_cycle: BillingCycle;
  next_bill_date: string;
  category: string;
}

/** Revalidate both pages after any mutation */
function revalidateAll() {
  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
}

/** Count all subscriptions (any status) for the current user */
async function getSubscriptionCount(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { count } = await supabase
    .from("subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

/** Get the user's tier from profiles */
async function getUserTier(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", userId)
    .maybeSingle();
  return (data as { tier: string } | null)?.tier ?? "free";
}

// ─── ADD ──────────────────────────────────────────────────────────────────────

export async function addSubscription(input: SubscriptionInput): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi kamu sudah berakhir. Silakan login ulang." };

  // Paywall guard
  const [count, tier] = await Promise.all([
    getSubscriptionCount(supabase, user.id),
    getUserTier(supabase, user.id),
  ]);

  if (count >= FREE_TIER_LIMIT && tier === "free") {
    return { error: "PAYWALL" };
  }

  const { error } = await supabase.from("subscriptions").insert({
    user_id: user.id,
    name: input.name.trim(),
    price: input.price,
    billing_cycle: input.billing_cycle,
    next_bill_date: input.next_bill_date,
    category: input.category || "Uncategorized",
    status: "active",
  } as never);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export async function updateSubscription(id: string, input: SubscriptionInput): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi kamu sudah berakhir. Silakan login ulang." };

  const { error } = await supabase
    .from("subscriptions")
    .update({
      name: input.name.trim(),
      price: input.price,
      billing_cycle: input.billing_cycle,
      next_bill_date: input.next_bill_date,
      category: input.category || "Uncategorized",
    } as never)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}

// ─── DEACTIVATE ───────────────────────────────────────────────────────────────

export async function deactivateSubscription(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi." };

  const { error } = await supabase
    .from("subscriptions")
    .update({ status: "cancelled" } as never)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}

// ─── REACTIVATE ───────────────────────────────────────────────────────────────

export async function reactivateSubscription(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi." };

  // Paywall guard: only active subscriptions count when reactivating
  const [tier, { count: activeCount }] = await Promise.all([
    getUserTier(supabase, user.id),
    supabase
      .from("subscriptions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "active"),
  ]);

  if ((activeCount ?? 0) >= FREE_TIER_LIMIT && tier === "free") {
    return { error: "PAYWALL" };
  }

  const { error } = await supabase
    .from("subscriptions")
    .update({ status: "active" } as never)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}

// ─── HARD DELETE ──────────────────────────────────────────────────────────────

export async function deleteSubscription(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Tidak terautentikasi." };

  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}
