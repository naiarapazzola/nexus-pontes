-- Only citizens and approved managers may browse the job and course catalog.
CREATE OR REPLACE FUNCTION public.can_view_catalog(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _user_id IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = _user_id AND account_type = 'cidadao')
    OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = 'gestor')
  )
$$;
REVOKE EXECUTE ON FUNCTION public.can_view_catalog(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_catalog(uuid) TO authenticated;

DROP POLICY IF EXISTS "Signed-in read opportunities" ON public.opportunities;
CREATE POLICY "Citizens and managers read opportunities" ON public.opportunities
  FOR SELECT TO authenticated USING (public.can_view_catalog(auth.uid()));

DROP POLICY IF EXISTS "Signed-in read courses" ON public.courses;
CREATE POLICY "Citizens and managers read courses" ON public.courses
  FOR SELECT TO authenticated USING (public.can_view_catalog(auth.uid()));