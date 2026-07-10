import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { sendEmail, buildBillReminderEmail } from "@/lib/email";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubscriptionRow {
  id: string;
  user_id: string;
  name: string;
  price: number;
  billing_cycle: "monthly" | "yearly";
  next_bill_date: string;
}

interface ProfileRow {
  id: string;
  full_name: string | null;
  tier: "free" | "premium";
}

interface NotificationResult {
  subscriptionId: string;
  userId: string;
  channel: "email" | "whatsapp" | "telegram" | "skipped";
  success: boolean;
  reason?: string;
}

// ─── Security ─────────────────────────────────────────────────────────────────

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;

  // Path 1: Authorization: Bearer <token>  (Vercel Cron standard)
  const authHeader = request.headers.get("authorization");
  if (authHeader === `Bearer ${cronSecret}`) return true;

  // Path 2: ?token=<token>  (browser / curl testing convenience)
  const urlToken = new URL(request.url).searchParams.get("token");
  if (urlToken === cronSecret) return true;

  return false;
}

// ─── Premium notification stubs ───────────────────────────────────────────────

/**
 * Placeholder: replace with your WhatsApp Business API provider
 * (e.g. Twilio, WATI, Fonnte). Receive the payload and call their REST API.
 */
async function sendWhatsApp(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  // TODO: integrate with WhatsApp provider
  // Example (Fonnte):
  //   await fetch("https://api.fonnte.com/send", {
  //     method: "POST",
  //     headers: { "Authorization": process.env.FONNTE_TOKEN! },
  //     body: new URLSearchParams({ target: phoneNumber, message }),
  //   });
  console.log(`[whatsapp] Would send to ${phoneNumber}:\n${message}`);
  return true; // placeholder always succeeds
}

/**
 * Placeholder: replace with your Telegram Bot API call.
 * Requires TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID stored per user in profiles.
 */
async function sendTelegram(
  chatId: string,
  message: string
): Promise<boolean> {
  // TODO: integrate with Telegram Bot API
  // await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "HTML" }),
  // });
  console.log(`[telegram] Would send to chat ${chatId}:\n${message}`);
  return true; // placeholder always succeeds
}

// ─── Route Handler ────────────────────────────────────────────────────────────

/**
 * GET /api/cron/notify
 *
 * Called daily by Vercel Cron (configured in vercel.json).
 * Queries subscriptions due in exactly 3 days and sends reminders:
 *   - Free tier  → email via Resend
 *   - Premium    → WhatsApp + Telegram (+ email fallback)
 *
 * Protected by CRON_SECRET bearer token.
 */
export async function GET(request: NextRequest) {
  // ── Auth ──────────────────────────────────────────────────────────────────
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://your-app.vercel.app";

  // ── Target date: today + 3 ────────────────────────────────────────────────
  const today = new Date();
  const target = new Date(today);
  target.setDate(today.getDate() + 3);
  const targetDate = target.toISOString().split("T")[0]; // YYYY-MM-DD

  console.log(`[cron/notify] Running for target date: ${targetDate}`);

  // ── Fetch subscriptions due on target date ─────────────────────────────────
  const supabase = createAdminClient();

  const { data: subscriptions, error: subError } = await supabase
    .from("subscriptions")
    .select("id, user_id, name, price, billing_cycle, next_bill_date")
    .eq("next_bill_date", targetDate)
    .eq("status", "active");

  if (subError) {
    console.error("[cron/notify] Failed to fetch subscriptions:", subError);
    return NextResponse.json(
      { error: "DB query failed", detail: subError.message },
      { status: 500 }
    );
  }

  const rows = (subscriptions ?? []) as SubscriptionRow[];
  if (rows.length === 0) {
    return NextResponse.json({
      ok: true,
      date: targetDate,
      processed: 0,
      message: "No subscriptions due.",
    });
  }

  // ── Fetch profiles for affected users ─────────────────────────────────────
  const userIds = [...new Set(rows.map((s) => s.user_id))];

  const { data: profileRows, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, tier")
    .in("id", userIds);

  if (profileError) {
    console.error("[cron/notify] Failed to fetch profiles:", profileError);
    return NextResponse.json(
      { error: "Profile query failed", detail: profileError.message },
      { status: 500 }
    );
  }

  const profileMap = new Map<string, ProfileRow>(
    ((profileRows ?? []) as ProfileRow[]).map((p) => [p.id, p])
  );

  // ── Fetch auth emails for affected users ──────────────────────────────────
  const emailMap = new Map<string, string>();
  await Promise.allSettled(
    userIds.map(async (uid) => {
      const { data } = await supabase.auth.admin.getUserById(uid);
      if (data.user?.email) emailMap.set(uid, data.user.email);
    })
  );

  // ── Process each subscription ─────────────────────────────────────────────
  const results: NotificationResult[] = [];

  for (const sub of rows) {
    const profile = profileMap.get(sub.user_id);
    const email = emailMap.get(sub.user_id);
    const tier = profile?.tier ?? "free";

    if (!email) {
      results.push({
        subscriptionId: sub.id,
        userId: sub.user_id,
        channel: "skipped",
        success: false,
        reason: "No email address found",
      });
      continue;
    }

    const reminderData = {
      userName: profile?.full_name ?? null,
      serviceName: sub.name,
      price: sub.price,
      billingCycle: sub.billing_cycle,
      nextBillDate: sub.next_bill_date,
      daysUntilDue: 3,
      appUrl,
    };

    if (tier === "free") {
      // ── Free → Email only ───────────────────────────────────────────────
      const html = buildBillReminderEmail(reminderData);
      const ok = await sendEmail({
        to: email,
        subject: `⏰ ${sub.name} ditagih 3 hari lagi — SubTrack`,
        html,
      });
      results.push({
        subscriptionId: sub.id,
        userId: sub.user_id,
        channel: "email",
        success: ok,
      });
    } else {
      // ── Premium → WhatsApp + Telegram (+ email fallback) ─────────────────
      const message =
        `⏰ *Pengingat Tagihan SubTrack*\n\n` +
        `Langganan *${sub.name}* kamu akan ditagih *3 hari lagi*.\n\n` +
        `💰 ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(sub.price)} ` +
        `/ ${sub.billing_cycle === "monthly" ? "bulan" : "tahun"}\n` +
        `📅 Tanggal: ${new Date(sub.next_bill_date + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}\n\n` +
        `Lihat dashboard: ${appUrl}/dashboard`;

      // WhatsApp — phone number should be stored in profiles (not yet in schema)
      // TODO: add `phone_number` column to profiles table when going to production
      const waOk = await sendWhatsApp(`placeholder_${sub.user_id}`, message);

      // Telegram — chat_id should be stored in profiles (not yet in schema)
      // TODO: add `telegram_chat_id` column to profiles table
      const tgOk = await sendTelegram(`placeholder_${sub.user_id}`, message);

      // Email is always sent as a reliable backup for premium users too
      const html = buildBillReminderEmail(reminderData);
      await sendEmail({
        to: email,
        subject: `⏰ ${sub.name} ditagih 3 hari lagi — SubTrack`,
        html,
      });

      results.push({
        subscriptionId: sub.id,
        userId: sub.user_id,
        channel: waOk ? "whatsapp" : tgOk ? "telegram" : "email",
        success: waOk || tgOk,
      });
    }
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  const succeeded = results.filter((r) => r.success).length;
  console.log(
    `[cron/notify] Done. ${succeeded}/${results.length} notifications sent for ${targetDate}.`
  );

  return NextResponse.json({
    ok: true,
    date: targetDate,
    processed: results.length,
    succeeded,
    results,
  });
}
