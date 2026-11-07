-- STAGING Supabase SQL Editor: READ-ONLY audit after V6 migration.
-- SQL Editor does not impersonate anon users: test real JWT/RLS separately.
SELECT table_schema,table_name,table_type FROM information_schema.tables
WHERE table_schema='public' AND table_name LIKE 'studio_v6_%' ORDER BY table_name;
SELECT schemaname,tablename,rowsecurity FROM pg_tables
WHERE schemaname='public' AND tablename IN ('studio_v6_pages','studio_v6_revisions');
SELECT schemaname,tablename,policyname,roles,cmd,qual FROM pg_policies
WHERE schemaname='public' AND tablename IN ('studio_v6_pages','studio_v6_revisions')
ORDER BY tablename,policyname;
-- Public wrappers should be invoker, privileged implementations private.
SELECT n.nspname AS schema_name,p.proname,p.prosecdef AS is_security_definer
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE p.proname LIKE 'studio_v6_%' ORDER BY n.nspname,p.proname;
SELECT column_name FROM information_schema.columns
WHERE table_schema='public' AND table_name='studio_v6_public_pages' ORDER BY ordinal_position;
SELECT kind,slug,title,published_at FROM public.studio_v6_public_pages
ORDER BY published_at DESC LIMIT 20;
