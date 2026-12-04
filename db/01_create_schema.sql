-- NexusPontes: recriação integral em banco NOVO e isolado.
-- Requer PostgreSQL com Auth, auth.users, auth.uid() e papéis anon/authenticated/service_role.
-- Não executar no banco publicado nem em um banco já migrado.
BEGIN;
GRANT USAGE ON SCHEMA public TO authenticated, service_role;

-- Origem: drizzle/migrations/0000_nexuspontes_core.sql
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'gestor');

-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  account_type text NOT NULL DEFAULT 'cidadao' CHECK (account_type IN ('cidadao','gestor')),
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  bairro text NOT NULL DEFAULT '',
  age text NOT NULL DEFAULT '',
  education text NOT NULL DEFAULT '',
  area text NOT NULL DEFAULT '',
  skills text NOT NULL DEFAULT '',
  experience text NOT NULL DEFAULT '',
  interests text NOT NULL DEFAULT '',
  availability text NOT NULL DEFAULT '',
  salary_expectation text NOT NULL DEFAULT '',
  languages text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- User roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Own roles read" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins read roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Manager access applications
CREATE TABLE public.manager_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  agency text NOT NULL DEFAULT '',
  job_title text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','aprovado','recusado')),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
GRANT SELECT ON public.manager_applications TO authenticated;
GRANT ALL ON public.manager_applications TO service_role;
ALTER TABLE public.manager_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own application read" ON public.manager_applications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins read applications" ON public.manager_applications FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Opportunities
CREATE TABLE public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (char_length(role) BETWEEN 2 AND 120),
  org text NOT NULL CHECK (char_length(org) BETWEEN 2 AND 120),
  region text NOT NULL,
  area text NOT NULL,
  modality text NOT NULL,
  salary text NOT NULL DEFAULT '',
  education text NOT NULL DEFAULT '',
  experience text NOT NULL DEFAULT '',
  requirements text NOT NULL DEFAULT '',
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.opportunities TO authenticated;
GRANT ALL ON public.opportunities TO service_role;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in read opportunities" ON public.opportunities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers insert opportunities" ON public.opportunities FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'gestor'));
CREATE POLICY "Managers update opportunities" ON public.opportunities FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'gestor')) WITH CHECK (public.has_role(auth.uid(), 'gestor'));
CREATE POLICY "Managers delete opportunities" ON public.opportunities FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'gestor'));

-- Courses
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  institution text NOT NULL CHECK (char_length(institution) BETWEEN 2 AND 120),
  modality text NOT NULL,
  duration text NOT NULL DEFAULT '',
  level text NOT NULL DEFAULT '',
  location text NOT NULL,
  period text NOT NULL DEFAULT '',
  area text NOT NULL,
  spots integer NOT NULL DEFAULT 0 CHECK (spots >= 0 AND spots <= 10000),
  enrolled_count integer NOT NULL DEFAULT 0,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT ALL ON public.courses TO service_role;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in read courses" ON public.courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers insert courses" ON public.courses FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'gestor'));
CREATE POLICY "Managers update courses" ON public.courses FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'gestor')) WITH CHECK (public.has_role(auth.uid(), 'gestor'));
CREATE POLICY "Managers delete courses" ON public.courses FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'gestor'));

-- Keep enrolled_count controlled by the enrollment function only
CREATE OR REPLACE FUNCTION public.courses_protect_count()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.enrolled_count := 0;
  ELSIF current_setting('np.enrolling', true) IS DISTINCT FROM 'on' THEN
    NEW.enrolled_count := OLD.enrolled_count;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER courses_protect_count BEFORE INSERT OR UPDATE ON public.courses
FOR EACH ROW EXECUTE FUNCTION public.courses_protect_count();

-- Enrollments
CREATE TABLE public.course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, user_id)
);
GRANT SELECT ON public.course_enrollments TO authenticated;
GRANT ALL ON public.course_enrollments TO service_role;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own enrollments read" ON public.course_enrollments FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Managers read enrollments" ON public.course_enrollments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'gestor'));

-- Notifications
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  text text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own notifications read" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own notifications update" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Activity history
CREATE TABLE public.activity_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  action text NOT NULL CHECK (char_length(action) BETWEEN 1 AND 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.activity_history TO authenticated;
GRANT ALL ON public.activity_history TO service_role;
ALTER TABLE public.activity_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own history read" ON public.activity_history FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own history insert" ON public.activity_history FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Service requests
CREATE SEQUENCE public.request_protocol_seq START 1245;
CREATE TABLE public.service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol text NOT NULL UNIQUE DEFAULT '',
  user_id uuid NOT NULL DEFAULT auth.uid(),
  citizen_name text NOT NULL DEFAULT '',
  bairro text NOT NULL DEFAULT '',
  service_id text NOT NULL,
  service text NOT NULL,
  agency text NOT NULL,
  category text NOT NULL DEFAULT '',
  deadline text NOT NULL DEFAULT '',
  note text NOT NULL CHECK (char_length(note) BETWEEN 5 AND 500),
  status text NOT NULL DEFAULT 'Recebida' CHECK (status IN ('Recebida','Em análise','Em andamento','Aguardando cidadão','Concluída','Cancelada')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.service_requests TO authenticated;
GRANT ALL ON public.service_requests TO service_role;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Citizens create own requests" ON public.service_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own requests read" ON public.service_requests FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Managers read requests" ON public.service_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'gestor'));
CREATE POLICY "Managers update requests" ON public.service_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'gestor')) WITH CHECK (public.has_role(auth.uid(), 'gestor'));

CREATE OR REPLACE FUNCTION public.service_requests_before_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p record;
BEGIN
  NEW.protocol := 'NP-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.request_protocol_seq')::text, 6, '0');
  NEW.status := 'Recebida';
  NEW.created_at := now();
  NEW.updated_at := now();
  SELECT name, bairro INTO p FROM public.profiles WHERE id = NEW.user_id;
  NEW.citizen_name := coalesce(p.name, '');
  NEW.bairro := coalesce(p.bairro, '');
  RETURN NEW;
END $$;
CREATE TRIGGER service_requests_before_insert BEFORE INSERT ON public.service_requests
FOR EACH ROW EXECUTE FUNCTION public.service_requests_before_insert();

CREATE OR REPLACE FUNCTION public.service_requests_after_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, text)
  VALUES (NEW.user_id, 'Solicitação registrada', 'Sua solicitação ' || NEW.protocol || ' (' || NEW.service || ') foi recebida.');
  INSERT INTO public.activity_history (user_id, action)
  VALUES (NEW.user_id, 'Registrou a solicitação ' || NEW.protocol || ' — ' || NEW.service || '.');
  RETURN NEW;
END $$;
CREATE TRIGGER service_requests_after_insert AFTER INSERT ON public.service_requests
FOR EACH ROW EXECUTE FUNCTION public.service_requests_after_insert();

-- Managers may only change the status; everything else stays as registered.
CREATE OR REPLACE FUNCTION public.service_requests_before_update()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE s text := NEW.status;
BEGIN
  NEW := OLD;
  NEW.status := s;
  IF s IS DISTINCT FROM OLD.status THEN
    NEW.updated_at := now();
    IF s = 'Concluída' THEN
      NEW.deadline := 'Atendimento concluído';
    ELSIF OLD.deadline = 'Atendimento concluído' THEN
      NEW.deadline := 'Em acompanhamento';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER service_requests_before_update BEFORE UPDATE ON public.service_requests
FOR EACH ROW EXECUTE FUNCTION public.service_requests_before_update();

CREATE OR REPLACE FUNCTION public.service_requests_after_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.notifications (user_id, title, text)
    VALUES (NEW.user_id, 'Atualização de solicitação', 'Sua solicitação ' || NEW.protocol || ' agora está: ' || NEW.status || '.');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER service_requests_after_update AFTER UPDATE ON public.service_requests
FOR EACH ROW EXECUTE FUNCTION public.service_requests_after_update();

-- Profiles: account type and id never change; keep updated_at fresh
CREATE OR REPLACE FUNCTION public.profiles_before_update()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.id := OLD.id;
  NEW.account_type := OLD.account_type;
  NEW.created_at := OLD.created_at;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER profiles_before_update BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.profiles_before_update();

-- New account: profile + (for managers) an access application.
-- The very first manager account becomes administrator automatically.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  t text := CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'gestor' THEN 'gestor' ELSE 'cidadao' END;
  nm text := left(coalesce(NEW.raw_user_meta_data->>'name', ''), 120);
  first_admin boolean;
BEGIN
  INSERT INTO public.profiles (id, account_type, name, email)
  VALUES (NEW.id, t, nm, coalesce(NEW.email, ''));
  IF t = 'gestor' THEN
    PERFORM pg_advisory_xact_lock(724501);
    SELECT NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') INTO first_admin;
    INSERT INTO public.manager_applications (user_id, name, email, agency, job_title, status, reviewed_at)
    VALUES (
      NEW.id, nm, coalesce(NEW.email, ''),
      left(coalesce(NEW.raw_user_meta_data->>'agency', ''), 120),
      left(coalesce(NEW.raw_user_meta_data->>'job_title', ''), 120),
      CASE WHEN first_admin THEN 'aprovado' ELSE 'pendente' END,
      CASE WHEN first_admin THEN now() END
    );
    IF first_admin THEN
      INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin'), (NEW.id, 'gestor');
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enroll the signed-in citizen in a course (atomic seat check)
CREATE OR REPLACE FUNCTION public.enroll_course(_course_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Faça login para se inscrever.'; END IF;
  SELECT * INTO c FROM public.courses WHERE id = _course_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Curso não encontrado.'; END IF;
  IF EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_id = _course_id AND user_id = uid) THEN
    RAISE EXCEPTION 'Você já está inscrito neste curso.';
  END IF;
  IF c.enrolled_count >= c.spots THEN RAISE EXCEPTION 'Este curso está sem vagas disponíveis.'; END IF;
  INSERT INTO public.course_enrollments (course_id, user_id) VALUES (_course_id, uid);
  PERFORM set_config('np.enrolling', 'on', true);
  UPDATE public.courses SET enrolled_count = enrolled_count + 1 WHERE id = _course_id;
  PERFORM set_config('np.enrolling', 'off', true);
  INSERT INTO public.notifications (user_id, title, text)
  VALUES (uid, 'Inscrição confirmada', 'Sua inscrição no curso ' || c.name || ' foi registrada.');
  INSERT INTO public.activity_history (user_id, action) VALUES (uid, 'Inscreveu-se no curso ' || c.name || '.');
END $$;

-- Administrator approves or declines a manager access application
CREATE OR REPLACE FUNCTION public.review_manager_application(_application_id uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a record;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Apenas administradores podem aprovar acessos.'; END IF;
  SELECT * INTO a FROM public.manager_applications WHERE id = _application_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pedido não encontrado.'; END IF;
  IF a.user_id = auth.uid() THEN RAISE EXCEPTION 'Você não pode alterar o próprio acesso.'; END IF;
  UPDATE public.manager_applications
  SET status = CASE WHEN _approve THEN 'aprovado' ELSE 'recusado' END, reviewed_at = now()
  WHERE id = _application_id;
  IF _approve THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (a.user_id, 'gestor') ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM public.user_roles WHERE user_id = a.user_id AND role IN ('gestor', 'admin');
  END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.enroll_course(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.enroll_course(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.review_manager_application(uuid, boolean) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.review_manager_application(uuid, boolean) TO authenticated;


-- Origem: drizzle/migrations/0001_lock_internal_functions.sql
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.service_requests_before_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.service_requests_after_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.service_requests_after_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;


-- Origem: drizzle/migrations/0002_restrict_catalog_reads.sql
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

COMMIT;
