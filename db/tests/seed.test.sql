-- Teste somente em banco novo de avaliação, após schema e seed.
-- Não cria identidades nem modifica dados; termina com ROLLBACK.
BEGIN;
DO $$
BEGIN
  IF (SELECT count(*) FROM public.opportunities WHERE id IN ('ed170001-0000-4000-8000-000000000001', 'ed170001-0000-4000-8000-000000000002')) <> 2 THEN
    RAISE EXCEPTION 'Esperadas duas oportunidades do seed';
  END IF;
  IF (SELECT count(*) FROM public.courses WHERE id IN ('ed170002-0000-4000-8000-000000000001', 'ed170002-0000-4000-8000-000000000002')) <> 2 THEN
    RAISE EXCEPTION 'Esperados dois cursos do seed';
  END IF;
  IF (SELECT spots FROM public.courses WHERE id = 'ed170002-0000-4000-8000-000000000001') IS DISTINCT FROM 20 THEN
    RAISE EXCEPTION 'Curso de informática deve ter capacidade 20';
  END IF;
  IF (SELECT spots FROM public.courses WHERE id = 'ed170002-0000-4000-8000-000000000002') IS DISTINCT FROM 15 THEN
    RAISE EXCEPTION 'Curso administrativo deve ter capacidade 15';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname IN (
      'profiles', 'user_roles', 'manager_applications', 'opportunities', 'courses',
      'course_enrollments', 'notifications', 'activity_history', 'service_requests'
    ) AND NOT c.relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Todas as tabelas da aplicação devem ter RLS';
  END IF;
END $$;
ROLLBACK;
