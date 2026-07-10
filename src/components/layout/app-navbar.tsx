"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { LayoutDashboard, List, LogOut, User, Loader2, Crown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/app/actions/auth";
import { downgradeToFree } from "@/app/actions/profile";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/subscriptions", label: "Langganan", icon: List },
];

interface AppNavbarProps {
  userEmail?: string | null;
  userAvatar?: string | null;
  userName?: string | null;
  userTier?: "free" | "premium";
}

function SignOutButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center gap-2 text-sm text-destructive disabled:opacity-50 cursor-pointer"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}

export function AppNavbar({ userEmail, userAvatar, userName, userTier = "free" }: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isResetting, startResetTransition] = useTransition();

  const initials = userName
    ? userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : userEmail?.[0]?.toUpperCase() ?? "U";

  function handleDowngrade() {
    startResetTransition(async () => {
      await downgradeToFree();
      router.refresh();
    });
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 max-w-screen-md items-center justify-between px-4">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-xs font-bold">ST</span>
          </div>
          <span className="font-semibold text-sm">SubTrack</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                pathname === href
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-border hover:ring-primary transition-all">
              <AvatarImage src={userAvatar ?? ""} alt={userName ?? "User"} />
              <AvatarFallback className="text-xs font-medium">
                {userEmail ? initials : <User className="h-4 w-4" />}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {userEmail && (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-0.5">
                      {userName && (
                        <span className="font-semibold text-sm truncate">{userName}</span>
                      )}
                      <span className="text-xs text-muted-foreground truncate">
                        {userEmail}
                      </span>
                      {/* Tier badge */}
                      <span
                        className={cn(
                          "mt-1 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          userTier === "premium"
                            ? "bg-primary/15 text-primary"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {userTier === "premium" && <Crown className="h-2.5 w-2.5" />}
                        {userTier === "premium" ? "Premium" : "Free"}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}

            {/* Dev testing: reset tier to free when premium */}
            {userTier === "premium" && (
              <>
                <DropdownMenuItem
                  className="gap-2 text-xs text-muted-foreground focus:text-foreground cursor-pointer"
                  onClick={handleDowngrade}
                  disabled={isResetting}
                >
                  {isResetting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" />
                  )}
                  {isResetting ? "Mereset…" : "Reset ke Free (Dev)"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}

            <DropdownMenuItem variant="destructive" className="p-0">
              <form action={signOut} className="w-full px-1.5 py-1">
                <SignOutButton />
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
