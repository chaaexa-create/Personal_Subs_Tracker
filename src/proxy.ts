import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

/**
 * Next.js 16+ proxy (previously called middleware).
 * Runs on every request to refresh the Supabase session
 * and enforce authentication route guards.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static        (static files)
     * - _next/image         (Next.js image optimization)
     * - favicon.ico         (browser icon)
     * - auth/*              (OAuth callback & token routes — MUST be excluded so the
     *                        middleware's getUser() does not consume the PKCE
     *                        code_verifier / state cookie before the route handler
     *                        can call exchangeCodeForSession())
     * - public folder assets (svg, png, jpg, etc.)
     *
     * Route guards are applied inside updateSession:
     *   /dashboard and /subscriptions → require auth
     *   /login → redirect to /dashboard if already authed
     */
    "/((?!_next/static|_next/image|favicon.ico|auth/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
