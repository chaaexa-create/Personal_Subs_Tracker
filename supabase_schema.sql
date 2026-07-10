-- ============================================================
-- SubTrack — Supabase Database Schema
-- Copy-paste seluruh file ini ke:
--   Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================


-- ============================================================
-- 1. TABLE: profiles
--    Dibuat otomatis saat user pertama kali login via trigger.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid        NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at  timestamptz,
  full_name   text,
  avatar_url  text,
  tier        text        NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium'))
);

COMMENT ON TABLE public.profiles IS 'Stores user profile metadata and subscription tier.';


-- ============================================================
-- 2. TABLE: subscriptions
-- ============================================================

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id             uuid        NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name           text        NOT NULL,
  price          numeric     NOT NULL CHECK (price >= 0),
  billing_cycle  text        NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  next_bill_date date        NOT NULL,
  category       text        NOT NULL DEFAULT 'Uncategorized',
  status         text        NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.subscriptions IS 'Stores all subscription entries for every user.';
COMMENT ON COLUMN public.subscriptions.price IS 'Price in IDR (Indonesian Rupiah).';


-- ============================================================
-- 3. INDEXES — mempercepat query per user
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id
  ON public.subscriptions (user_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status
  ON public.subscriptions (user_id, status);

CREATE INDEX IF NOT EXISTS idx_subscriptions_next_bill_date
  ON public.subscriptions (next_bill_date)
  WHERE status = 'active';


-- ============================================================
-- 4. ROW LEVEL SECURITY (RLS)
--    Setiap user HANYA bisa CRUD data miliknya sendiri.
-- ============================================================

-- profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- subscriptions
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscriptions"
  ON public.subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscriptions"
  ON public.subscriptions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own subscriptions"
  ON public.subscriptions FOR DELETE
  USING (auth.uid() = user_id);


-- ============================================================
-- 5. FUNCTION + TRIGGER: auto-create profile on sign-up
--    Dipanggil otomatis setiap kali user baru mendaftar.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Hapus trigger lama jika ada, lalu buat ulang
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- 6. REALTIME (opsional) — aktifkan untuk live UI updates
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.subscriptions;


-- ============================================================
-- SELESAI — Jalankan query di atas, lalu:
-- 1. Salin Project URL dan Anon Key dari:
--    Supabase Dashboard → Settings → API
-- 2. Isi .env.local di root proyek:
--    NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
--    NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
-- ============================================================
