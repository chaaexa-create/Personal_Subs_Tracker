export type BillingCycle = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "cancelled";
export type UserTier = "free" | "premium";

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  price: number;
  billing_cycle: BillingCycle;
  next_bill_date: string;
  category: string;
  status: SubscriptionStatus;
  created_at: string;
}

export interface Profile {
  id: string;
  updated_at: string | null;
  full_name: string | null;
  avatar_url: string | null;
  tier: UserTier;
}

export interface PopularService {
  name: string;
  category: string;
  defaultPrice?: number;
}
