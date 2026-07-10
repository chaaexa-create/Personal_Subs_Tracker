"use client";

import { useState, useEffect, useTransition } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addSubscription, updateSubscription } from "@/app/actions/subscriptions";
import { POPULAR_SERVICES, SUBSCRIPTION_CATEGORIES } from "@/lib/constants";
import type { Subscription, BillingCycle } from "@/types";
import { toast } from "sonner";

interface FormState {
  name: string;
  price: string;
  billing_cycle: BillingCycle;
  next_bill_date: string;
  category: string;
}

function buildDefaultDate(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().split("T")[0];
}

function initForm(sub?: Subscription | null): FormState {
  if (sub) {
    return {
      name: sub.name,
      price: String(sub.price),
      billing_cycle: sub.billing_cycle,
      next_bill_date: sub.next_bill_date,
      category: sub.category,
    };
  }
  return {
    name: "",
    price: "",
    billing_cycle: "monthly",
    next_bill_date: buildDefaultDate(),
    category: "Uncategorized",
  };
}

interface SubscriptionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: Subscription | null;
  onPaywall: () => void;
}

export function SubscriptionFormDialog({
  open,
  onOpenChange,
  editing,
  onPaywall,
}: SubscriptionFormDialogProps) {
  const [form, setForm] = useState<FormState>(() => initForm(editing));
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset form when dialog opens or editing target changes
  useEffect(() => {
    if (open) {
      setForm(initForm(editing));
      setFormError(null);
    }
  }, [open, editing]);

  const isEditing = Boolean(editing);

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, name: val }));

    // Autocomplete: match against popular services
    const match = POPULAR_SERVICES.find(
      (s) => s.name.toLowerCase() === val.toLowerCase()
    );
    if (match) {
      setForm((prev) => ({
        ...prev,
        name: match.name,
        category: match.category,
        price: match.defaultPrice != null ? String(match.defaultPrice) : prev.price,
      }));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const name = form.name.trim();
    const price = parseFloat(form.price);

    if (!name) { setFormError("Nama layanan wajib diisi."); return; }
    if (!form.price || isNaN(price) || price < 0) { setFormError("Harga harus berupa angka yang valid."); return; }
    if (!form.next_bill_date) { setFormError("Tanggal tagihan wajib diisi."); return; }

    const input = {
      name,
      price,
      billing_cycle: form.billing_cycle,
      next_bill_date: form.next_bill_date,
      category: form.category || "Uncategorized",
    };

    startTransition(async () => {
      const result = isEditing
        ? await updateSubscription(editing!.id, input)
        : await addSubscription(input);

      if (result.error === "PAYWALL") {
        onOpenChange(false);
        onPaywall();
        return;
      }
      if (result.error) {
        setFormError(result.error);
        return;
      }

      toast.success(isEditing ? `"${name}" berhasil diperbarui.` : `"${name}" berhasil ditambahkan.`);
      onOpenChange(false);
    });
  }

  const inputClass =
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Langganan" : "Tambah Langganan Baru"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui informasi langganan kamu."
              : "Catat layanan berlangganan baru yang kamu bayar."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Name with autocomplete */}
          <div className="space-y-1.5">
            <Label htmlFor="name">Nama Layanan</Label>
            <Input
              id="name"
              list="popular-services"
              value={form.name}
              onChange={handleNameChange}
              placeholder="cth. Netflix, Spotify, iCloud…"
              autoComplete="off"
              required
            />
            <datalist id="popular-services">
              {POPULAR_SERVICES.map((s) => (
                <option key={s.name} value={s.name} />
              ))}
            </datalist>
          </div>

          {/* Price */}
          <div className="space-y-1.5">
            <Label htmlFor="price">Harga (IDR)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Rp
              </span>
              <Input
                id="price"
                type="number"
                min="0"
                step="500"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="pl-9"
                placeholder="54000"
                required
              />
            </div>
          </div>

          {/* Billing cycle + Next bill date side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="billing_cycle">Siklus Tagihan</Label>
              <select
                id="billing_cycle"
                value={form.billing_cycle}
                onChange={(e) =>
                  setForm((p) => ({ ...p, billing_cycle: e.target.value as BillingCycle }))
                }
                className={inputClass}
              >
                <option value="monthly">Bulanan</option>
                <option value="yearly">Tahunan</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="next_bill_date">Tagihan Berikutnya</Label>
              <input
                id="next_bill_date"
                type="date"
                value={form.next_bill_date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, next_bill_date: e.target.value }))
                }
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label htmlFor="category">Kategori</Label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className={inputClass}
            >
              {SUBSCRIPTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Inline form error */}
          {formError && (
            <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
              {formError}
            </p>
          )}

          <DialogFooter showCloseButton>
            <Button type="submit" disabled={isPending} className="gap-2 sm:w-auto w-full">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? "Simpan Perubahan" : "Tambah Langganan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
