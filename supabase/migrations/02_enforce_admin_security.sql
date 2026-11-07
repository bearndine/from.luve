-- IMPORTANT: Run after 01_create_site_admins.sql AND after enrolling your real admin UID.
-- Prevents old broad authenticated-write policies from allowing edits by any logged-in user.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.site_admins)
 THEN RAISE EXCEPTION 'No authorized admin. Enroll your Auth user ID first, then rerun.';
 END IF;
END $$;
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['categories','products','faqs','settings','social_links'] LOOP
  EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I','admin all ' || t,t);
  EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I','explicit site-admin write ' || t,t);
  EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (EXISTS(SELECT 1 FROM public.site_admins a WHERE a.user_id=(SELECT auth.uid()))) WITH CHECK (EXISTS(SELECT 1 FROM public.site_admins a WHERE a.user_id=(SELECT auth.uid())))','explicit site-admin write ' || t,t);
 END LOOP;
END $$;
DROP POLICY IF EXISTS "admin upload photos" ON storage.objects;
DROP POLICY IF EXISTS "admin update photos" ON storage.objects;
DROP POLICY IF EXISTS "admin delete photos" ON storage.objects;
DROP POLICY IF EXISTS "site admin upload photos" ON storage.objects;
DROP POLICY IF EXISTS "site admin update photos" ON storage.objects;
DROP POLICY IF EXISTS "site admin delete photos" ON storage.objects;
CREATE POLICY "site admin upload photos" ON storage.objects FOR INSERT TO authenticated
 WITH CHECK (bucket_id='product-images' AND EXISTS(SELECT 1 FROM public.site_admins a WHERE a.user_id=(SELECT auth.uid())));
CREATE POLICY "site admin update photos" ON storage.objects FOR UPDATE TO authenticated
 USING (bucket_id='product-images' AND EXISTS(SELECT 1 FROM public.site_admins a WHERE a.user_id=(SELECT auth.uid())))
 WITH CHECK (bucket_id='product-images' AND EXISTS(SELECT 1 FROM public.site_admins a WHERE a.user_id=(SELECT auth.uid())));
CREATE POLICY "site admin delete photos" ON storage.objects FOR DELETE TO authenticated
 USING (bucket_id='product-images' AND EXISTS(SELECT 1 FROM public.site_admins a WHERE a.user_id=(SELECT auth.uid())));
COMMIT;
