"use client";

import { useState, useEffect } from "react";
import { Crown, MessageCircle, Infinity, Bell, Zap, Loader2, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FREE_TIER_LIMIT } from "@/lib/constants";

const premiumFeatures = [
  { icon: Infinity, text: "Langganan tidak terbatas" },
  { icon: MessageCircle, text: "Notifikasi WhatsApp & Telegram instan" },
  { icon: Bell, text: "Pengingat multi-saluran" },
  { icon: Zap, text: "Analitik pengeluaran lanjutan" },
];

interface PaywallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpgrade?: () => Promise<void>;
}

export function PaywallModal({ open, onOpenChange, onUpgrade }: PaywallModalProps) {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgraded, setUpgraded] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);

  // Reset internal state whenever the modal is dismissed
  useEffect(() => {
    if (!open) {
      setIsUpgrading(false);
      setUpgraded(false);
      setUpgradeError(null);
    }
  }, [open]);

  function handleOpenChange(val: boolean) {
    // Block accidental close while the upgrade request is in-flight
    if (isUpgrading) return;
    onOpenChange(val);
  }

  async function handleUpgrade() {
    if (!onUpgrade) {
      onOpenChange(false);
      return;
    }
    setIsUpgrading(true);
    setUpgradeError(null);
    try {
      await onUpgrade();
      setUpgraded(true);
      // Brief success flash, then let the parent close the modal
      setTimeout(() => onOpenChange(false), 1600);
    } catch (err) {
      setUpgradeError(
        err instanceof Error ? err.message : "Terjadi kesalahan. Silakan coba lagi."
      );
      setIsUpgrading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl mb-2 transition-colors ${
              upgraded ? "bg-green-500/15" : "bg-primary/10"
            }`}
          >
            {upgraded ? (
              <CheckCircle2 className="h-6 w-6 text-green-500" />
            ) : (
              <Crown className="h-6 w-6 text-primary" />
            )}
          </div>
          <DialogTitle className="text-lg">
            {upgraded ? "Selamat! Kamu sudah Premium 🎉" : "Batas Gratis Tercapai"}
          </DialogTitle>
          <DialogDescription>
            {upgraded
              ? "Tier kamu berhasil diupgrade ke Premium. Sekarang kamu bisa melacak langganan tanpa batas!"
              : <>
                  Kamu sudah memiliki <strong>{FREE_TIER_LIMIT} langganan</strong> — batas untuk
                  pengguna gratis. Upgrade ke <strong>Premium</strong> untuk melacak tanpa batas
                  dan dapatkan notifikasi WhatsApp/Telegram sebelum tagihan jatuh tempo.
                </>
            }
          </DialogDescription>
        </DialogHeader>

        {!upgraded && (
          <>
            {/* Feature list */}
            <ul className="space-y-2.5 py-1">
              {premiumFeatures.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-3.5 w-3.5 text-primary" />
                  </div>
                  {text}
                </li>
              ))}
            </ul>

            {/* Price callout */}
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
              <p className="text-xs text-muted-foreground">Mulai dari</p>
              <p className="text-2xl font-extrabold mt-0.5">Rp 29.000</p>
              <p className="text-xs text-muted-foreground">/ bulan</p>
            </div>

            {/* Inline upgrade error */}
            {upgradeError && (
              <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
                {upgradeError}
              </p>
            )}
          </>
        )}

        <DialogFooter>
          <Button
            className="w-full gap-2"
            onClick={handleUpgrade}
            disabled={isUpgrading || upgraded}
          >
            {isUpgrading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengupgrade…
              </>
            ) : upgraded ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Premium Aktif!
              </>
            ) : (
              <>
                <Crown className="h-4 w-4" />
                Upgrade ke Premium
              </>
            )}
          </Button>
          {!upgraded && (
            <button
              onClick={() => onOpenChange(false)}
              disabled={isUpgrading}
              className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1 disabled:opacity-40 disabled:pointer-events-none"
            >
              Nanti saja
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
