-- Dados fictícios EXCLUSIVOS para avaliação em ambiente isolado.
-- Não contém pessoas, contas, senhas, permissões ou dados do ambiente publicado.
-- Executar após 01_create_schema.sql, como administrador do banco isolado.
-- IDs fixos tornam a reexecução segura, sem duplicar ou sobrescrever registros.
BEGIN;
INSERT INTO public.opportunities
  (id, role, org, region, area, modality, salary, education, experience, requirements)
VALUES
  ('ed170001-0000-4000-8000-000000000001', 'Assistente administrativo', 'Instituição de Avaliação A', 'Boa Viagem', 'Administração', 'Presencial', 'R$ 1.800,00', 'Ensino médio', 'Não exigida', 'Organização e conhecimentos básicos de informática.'),
  ('ed170001-0000-4000-8000-000000000002', 'Analista de tecnologia', 'Instituição de Avaliação B', 'Várzea', 'Tecnologia', 'Híbrida', 'R$ 3.200,00', 'Ensino superior', '1 ano', 'Conhecimentos em desenvolvimento de aplicações web.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.courses
  (id, name, institution, modality, duration, level, location, period, area, spots)
VALUES
  ('ed170002-0000-4000-8000-000000000001', 'Informática para o trabalho', 'Instituição de Avaliação A', 'Presencial', '40 horas', 'Básico', 'Boa Viagem', 'Noite', 'Tecnologia', 20),
  ('ed170002-0000-4000-8000-000000000002', 'Rotinas administrativas', 'Instituição de Avaliação B', 'Online', '30 horas', 'Básico', 'Várzea', 'Manhã', 'Administração', 15)
ON CONFLICT (id) DO NOTHING;
COMMIT;
