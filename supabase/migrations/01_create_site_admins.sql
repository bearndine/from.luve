-- Run as project owner in Supabase SQL Editor. Does not affect the live website.
CREATE TABLE IF NOT EXISTS public.site_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_admins ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "site admin can see self" ON public.site_admins;
CREATE POLICY "site admin can see self" ON public.site_admins
FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
-- In Supabase Dashboard > Authentication > Users, copy your CURRENT admin User UID.
-- THEN run this separate statement in SQL Editor, replacing the placeholder:
-- INSERT INTO public.site_admins(user_id) VALUES ('YOUR-REAL-ADMIN-AUTH-UUID') ON CONFLICT DO NOTHING;
-- Do not use an email or the publishable API key for this.
