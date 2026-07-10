"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

type ActionResult = { error?: string };

function revalidateAll() {
  revalidatePath("/subscriptions");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
}

export async function upgradeToPremium(): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi kamu sudah berakhir. Silakan login ulang." };

  const { error } = await supabase
    .from("profiles")
    .update({ tier: "premium", updated_at: new Date().toISOString() } as never)
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}

export async function downgradeToFree(): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi kamu sudah berakhir. Silakan login ulang." };

  const { error } = await supabase
    .from("profiles")
    .update({ tier: "free", updated_at: new Date().toISOString() } as never)
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidateAll();
  return {};
}
