/**
 * Auto-generated Supabase database types.
 * Regenerate after schema changes with:
 *   npx supabase gen types typescript --project-id <your-project-id> > src/types/database.ts
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          updated_at: string | null;
          full_name: string | null;
          avatar_url: string | null;
          tier: "free" | "premium";
        };
        Insert: {
          id: string;
          updated_at?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          tier?: "free" | "premium";
        };
        Update: {
          id?: string;
          updated_at?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          tier?: "free" | "premium";
        };
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          price: number;
          billing_cycle: "monthly" | "yearly";
          next_bill_date: string;
          category: string;
          status: "active" | "cancelled";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          price: number;
          billing_cycle: "monthly" | "yearly";
          next_bill_date: string;
          category?: string;
          status?: "active" | "cancelled";
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          price?: number;
          billing_cycle?: "monthly" | "yearly";
          next_bill_date?: string;
          category?: string;
          status?: "active" | "cancelled";
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
