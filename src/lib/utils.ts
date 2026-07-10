import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Subscription } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDaysUntilDue(nextBillDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(nextBillDate);
  due.setHours(0, 0, 0, 0);
  const diffMs = due.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getMonthlyEquivalent(subscription: Subscription): number {
  if (subscription.billing_cycle === "monthly") return subscription.price;
  return subscription.price / 12;
}

export function calculateTotalMonthlySpend(subscriptions: Subscription[]): number {
  return subscriptions
    .filter((s) => s.status === "active")
    .reduce((total, s) => total + getMonthlyEquivalent(s), 0);
}

export function getNearestDueDate(subscriptions: Subscription[]): Subscription | null {
  const active = subscriptions.filter((s) => s.status === "active");
  if (active.length === 0) return null;
  return active.reduce((nearest, s) => {
    return new Date(s.next_bill_date) < new Date(nearest.next_bill_date) ? s : nearest;
  });
}
