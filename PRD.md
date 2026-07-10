# Product Requirement Document (PRD)

## Project Name: Personal Subscription Tracker (Micro-SaaS)
**Stack:** Next.js 14+ (App Router), Tailwind CSS, Shadcn/ui, Supabase (Database, Auth, RLS)
**Target Market:** Indonesia (B2C)

---

## 1. Product Overview & Core Value
A web-based SaaS that helps individuals track their digital subscriptions (Netflix, Spotify, iCloud, etc.), visualizes monthly expenses, and sends automated renewal alerts. 
* **Free Tier:** Max 5 subscriptions tracked simultaneously, email-only notifications.
* **Premium Tier:** Unlimited subscriptions, WhatsApp/Telegram notifications, advanced analytics.

---

## 2. User Architecture & Database Schema

### 2.1 Multi-Tenancy Architecture
The application uses a **Single-Table Multi-Tenancy** approach. All user data is stored in the same table but strictly isolated using Supabase **Row Level Security (RLS)**. A user can only CRUD data where `user_id == auth.uid()`.

### 2.2 Supabase Schema Design

#### Table: `profiles`
*Tracks user subscription status and metadata.*
* `id`: `uuid` (Primary Key, references `auth.users.id` on delete cascade)
* `updated_at`: `timestamp with time zone`
* `full_name`: `text`
* `avatar_url`: `text`
* `tier`: `text` (Default: `'free'`, Options: `'free'`, `'premium'`)

#### Table: `subscriptions`
*Stores subscription data for all users.*
* `id`: `uuid` (Primary Key, default: `gen_random_uuid()`)
* `user_id`: `uuid` (Foreign Key, references `auth.users.id` on delete cascade)
* `name`: `text` (Not Null)
* `price`: `numeric` (Not Null)
* `billing_cycle`: `text` (Not Null, Options: `'monthly'`, `'yearly'`)
* `next_bill_date`: `date` (Not Null)
* `category`: `text` (Default: `'Uncategorized'`)
* `status`: `text` (Default: `'active'`, Options: `'active'`, `'cancelled'`)
* `created_at`: `timestamp with time zone` (Default: `now()`)

---

## 3. Core Features & Functional Requirements

### 3.1 Authentication & Onboarding
* **Routes:** `/login` page handles all entry.
* **Methods:**
  1. **Google OAuth** (Primary).
  2. **Magic Link Login** (Passwordless, email OTP/link via Supabase Auth).
* **Onboarding:** First-time login redirects to `/dashboard` with an empty-state screen guiding users to add their first subscription.

### 3.2 Landing Page (`/`)
* **Sections:** Hero Section (Clear value prop: "Stop Kebocoran Saldo"), How It Works, Pricing Table (Free vs Premium Tier comparison), CTA Button linking to `/login`.
* **Design:** Clean, modern, conversion-focused.

### 3.3 Main Dashboard (`/dashboard`) - The Focus View
* **Visibility:** ONLY displays metrics and cards for subscriptions with `status == 'active'`. 
* **Responsive Design:** Mobile-First configuration (highly optimized for smartphone viewport layout).
* **Widgets & Financial Metrics:**
  * **Total Monthly Spend:** Sum of all active monthly subscriptions (+ yearly divided by 12).
  * **Annual Projection:** Total monthly spend multiplied by 12 to show the psychological impact of yearly costs ("Kebocoran Saldo").
  * **Nearest Due Date:** Banner showing the closest upcoming billing date among active subscriptions.
* **Active Subscription Cards:** Clean, clutter-free list. Shows service name, price, cycle, and days remaining until the next billing date.

### 3.4 Subscription Management Page (`/subscriptions`) - The List View
* **Visibility:** Displays ALL subscriptions created by the user, split into clean filters/tabs: "Semua", "Aktif", and "Berhenti".
* **State Management & Contextual Actions:**
  * **If Subscription is 'active':** 
    * Display a **"Berhenti Langganan" (Deactivate)** button.
    * Clicking this updates `status` to `'cancelled'` in the database. This instantly removes the item from `/dashboard` metrics and cards, keeping the main dashboard completely clean.
  * **If Subscription is 'cancelled':**
    * Card must look visually distinct (e.g., lower opacity, greyed out, showing a "Berhenti" badge).
    * Display a **"Langganan Kembali" (Reactivate)** button. Clicking this toggles `status` back to `'active'`, returning it to `/dashboard` and calculations instantly.
    * Display a **"Hapus Permanen" (Hard Delete)** button. Clicking this executes a database `DELETE` to completely wipe the record, allowing the user to start fresh later if needed via the Add Form.

### 3.5 Subscription Form Modal (`Add / Edit`)
* Triggered by a floating action button (`+`) on mobile or "Tambah Langganan" button on desktop.
* **Fields:** Name, Price (IDR), Billing Cycle (Dropdown), Next Bill Date (Datepicker).
* **Auto-Complete Feature:** Hardcode a local dictionary of popular services (Netflix, Spotify, YouTube Premium, Disney+, iCloud, Canva). When typed, auto-fill standard names and default categories.
* **Paywall Guard:** Before opening the form or saving, query the total count of active + cancelled subscriptions for the user. If `count >= 5` and `profiles.tier == 'free'`, intercept and display the Premium Upsell Modal.

### 3.6 Paywall & Premium Upsell Modal
* Triggered when a free user exceeds 5 entries or tries to access premium features.
* **Copywriting:** Emphasize unlocking WhatsApp/Telegram instant alerts and unlimited tracking.
* **CTA:** "Upgrade ke Premium" (Placeholder for payment gateway integration like Midtrans/QRIS).

---

## 4. Notification Engine (Conceptual Backend Spec)
* Code templates and backend architecture must accommodate a background daily checker (Cron job):
* The worker runs daily, querying `subscriptions` where `next_bill_date - current_date == 3` AND `status == 'active'` (ignore cancelled items).
* Joins with `profiles` table to verify user `tier`.
* If `tier == 'free'`, trigger email service provider API (Resend / Nodemailer).
* If `tier == 'premium'`, route payload to WhatsApp API gateway or Telegram Bot API.

---

## 5. Non-Functional Requirements & UI Guidelines
* **Framework:** Next.js 14+ (App Router) using TypeScript.
* **Styling:** Tailwind CSS + Shadcn/ui (Radix Primitives) for accessible, fast UI rendering.
* **Theme:** Light/Dark mode compatibility (Default to Dark for a sleek, premium fintech feel).
* **State Management:** React Server Components (RSC) for initial data fetching, standard `useState` / Server Actions for responsive modal state toggles and CRUD updates.
* **RLS Security:** Ensure SQL migration commands to enable RLS on Supabase are provided (`ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;`).

---

## 6. Execution Instructions for Cursor Agent
1. **Phase 1:** Initialize Next.js project with Tailwind and Shadcn UI. Setup Mobile-First responsive layouts.
2. **Phase 2:** Generate Supabase client initialization via `@supabase/ssr` with proper environment variables.
3. **Phase 3:** Create Authentication routes (`/login`), setup Google OAuth and Magic Link, and implement middleware route guards protecting `/dashboard` and `/subscriptions`.
4. **Phase 4:** Build the `/dashboard` UI containing financial widgets filtering only active subscriptions.
5. **Phase 5:** Build the `/subscriptions` UI with active/cancelled tabs, deactivate buttons, reactivate buttons, and permanent delete controls.
6. **Phase 6:** Implement the client-side counter guard to trigger the premium paywall modal once the total subscription count hits 5 items.