"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/utils/supabase/server";

function getOrigin(requestHeaders: Awaited<ReturnType<typeof headers>>) {
  // The browser always sends the `origin` header on form POSTs — use it directly.
  const origin = requestHeaders.get("origin");
  if (origin) return origin;

  // Behind a reverse proxy (e.g. Vercel, Railway) the original host is forwarded here.
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  if (forwardedHost) return `https://${forwardedHost}`;

  return "http://localhost:3000";
}

/**
 * Initiates Google OAuth flow.
 * Supabase returns a redirect URL → we redirect the browser there.
 */
export async function signInWithGoogle() {
  const supabase = await createClient();
  const origin = getOrigin(await headers());

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    redirect("/login?error=Gagal+memulai+login+Google.+Coba+lagi.");
  }

  redirect(data.url);
}

/**
 * Sends a Magic Link / OTP email to the provided address.
 * After sending, redirects back to /login with a success message.
 */
export async function signInWithMagicLink(formData: FormData) {
  const email = (formData.get("email") as string | null)?.trim();

  if (!email || !email.includes("@")) {
    redirect("/login?error=Masukkan+alamat+email+yang+valid.");
  }

  const supabase = await createClient();
  const origin = getOrigin(await headers());

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      shouldCreateUser: true,
    },
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/login?message=${encodeURIComponent("Magic link terkirim! Cek inbox atau folder spam kamu.")}`);
}

/**
 * Signs the current user out and redirects to /login.
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
