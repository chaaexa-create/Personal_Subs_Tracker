"use client";

import { useState, useTransition } from "react";
import { Pencil, RotateCcw, Trash2, PauseCircle, Loader2, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatIDR, getDaysUntilDue } from "@/lib/utils";
import {
  deactivateSubscription,
  reactivateSubscription,
  deleteSubscription,
} from "@/app/actions/subscriptions";
import type { Subscription } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const AVATAR_COLORS: Record<string, string> = {
  A: "bg-red-500/20 text-red-300",
  B: "bg-orange-500/20 text-orange-300",
  C: "bg-amber-500/20 text-amber-300",
  D: "bg-yellow-500/20 text-yellow-300",
  E: "bg-green-500/20 text-green-300",
  F: "bg-teal-500/20 text-teal-300",
  G: "bg-cyan-500/20 text-cyan-300",
  H: "bg-sky-500/20 text-sky-300",
  I: "bg-blue-500/20 text-blue-300",
  J: "bg-indigo-500/20 text-indigo-300",
};

function getAvatarColor(name: string): string {
  const keys = Object.keys(AVATAR_COLORS);
  const idx = name.charCodeAt(0) % keys.length;
  return AVATAR_COLORS[keys[idx]] ?? "bg-zinc-500/20 text-zinc-300";
}

interface SubscriptionItemProps {
  subscription: Subscription;
  onEdit: (s: Subscription) => void;
  onPaywall: () => void;
}

export function SubscriptionItem({ subscription, onEdit, onPaywall }: SubscriptionItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  const { id, name, price, billing_cycle, next_bill_date, category, status } = subscription;
  const isActive = status === "active";
  const days = getDaysUntilDue(next_bill_date);
  const isUrgent = isActive && days >= 0 && days <= 3;
  const avatarColor = getAvatarColor(name);

  const monthlyDisplay =
    billing_cycle === "yearly"
      ? ` ≈ ${formatIDR(price / 12)}/bln`
      : "";

  function handleDeactivate() {
    startTransition(async () => {
      const result = await deactivateSubscription(id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`"${name}" dihentikan.`);
      }
    });
  }

  function handleReactivate() {
    startTransition(async () => {
      const result = await reactivateSubscription(id);
      if (result.error === "PAYWALL") {
        onPaywall();
      } else if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`"${name}" diaktifkan kembali.`);
      }
    });
  }

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    startTransition(async () => {
      const result = await deleteSubscription(id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`"${name}" dihapus permanen.`);
        setConfirmDelete(false);
      }
    });
  }

  return (
    <div
      className={cn(
        "group rounded-xl border bg-card transition-all",
        isActive
          ? isUrgent
            ? "border-orange-500/30"
            : "border-border"
          : "border-border/50 opacity-60"
      )}
    >
      {/* Main row */}
      <div className="flex items-center gap-3 px-4 py-3.5">
        {/* Avatar */}
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
            isActive ? avatarColor : "bg-muted text-muted-foreground"
          )}
        >
          {name.slice(0, 2).toUpperCase()}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm truncate">{name}</span>
            {!isActive && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 border-0 bg-muted text-muted-foreground">
                Berhenti
              </Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
            <span>{formatIDR(price)} / {billing_cycle === "monthly" ? "bln" : "thn"}</span>
            {monthlyDisplay && (
              <span className="text-muted-foreground/60 hidden sm:inline">{monthlyDisplay}</span>
            )}
            {isActive && (
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3 w-3" />
                {new Date(next_bill_date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                {" — "}
                <span className={cn(
                  days <= 0 ? "text-destructive font-medium" :
                  days <= 3 ? "text-orange-400 font-medium" :
                  days <= 7 ? "text-yellow-400" : ""
                )}>
                  {days < 0 ? "Sudah lewat" : days === 0 ? "Hari ini!" : `${days}h lagi`}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Edit button */}
        <button
          onClick={() => onEdit(subscription)}
          disabled={isPending}
          className="hidden sm:flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors disabled:opacity-40"
          title="Edit"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Action row */}
      <div className="flex items-center gap-2 border-t border-border/50 px-4 py-2.5">
        <button
          onClick={() => onEdit(subscription)}
          disabled={isPending}
          className="flex sm:hidden items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mr-1"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>

        <div className="flex-1" />

        {isPending ? (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground px-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Memproses…
          </span>
        ) : isActive ? (
          /* Active: only deactivate */
          <button
            onClick={handleDeactivate}
            disabled={isPending}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-40"
          >
            <PauseCircle className="h-3.5 w-3.5" />
            Berhenti Langganan
          </button>
        ) : (
          /* Cancelled: reactivate + hard delete */
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleReactivate}
              disabled={isPending}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-green-400 hover:bg-green-400/10 transition-colors disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Langganan Kembali
            </button>

            {confirmDelete ? (
              <div className="flex items-center gap-1">
                <span className="text-xs text-destructive font-medium">Yakin hapus?</span>
                <button
                  onClick={handleDelete}
                  disabled={isPending}
                  className="rounded-md px-2 py-1 text-xs font-semibold bg-destructive/15 text-destructive hover:bg-destructive/25 transition-colors"
                >
                  Hapus
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted transition-colors"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                onClick={handleDelete}
                disabled={isPending}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Permanen
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
