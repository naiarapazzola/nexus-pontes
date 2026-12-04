# Documentação Técnica — Arquitetura da Solução NexusPontes

## 1. Objetivo e escopo

O NexusPontes conecta cidadãos a oportunidades de trabalho, cursos de qualificação e serviços públicos no Recife. O gestor publica oportunidades e cursos, acompanha solicitações e consulta indicadores territoriais. O administrador também revisa pedidos de acesso de gestores. Esta documentação descreve o código entregue e não pressupõe funcionalidades futuras.

A solução mantém a identidade visual original, com fonte Manrope, modo claro/escuro, animações reduzíveis, cartões, mapa e componentes compartilhados. O mapa representa regiões do catálogo do projeto; não é um serviço de geocodificação ou um sistema geográfico oficial. Os indicadores e recomendações são cálculos determinísticos sobre os dados armazenados, não modelos de aprendizagem de máquina nem decisões automatizadas de contratação.

## 2. Visão arquitetural

Arquitetura em camadas: apresentação React, estado de interface e sessão, camada central de acesso a dados, regras puras e serviços gerenciados de autenticação/persistência. A navegação e a entrega inicial das páginas usam TanStack Start. As áreas autenticadas são renderizadas no navegador (`ssr: false`), porque a sessão está disponível no cliente.

```text
Cidadão / Gestor / Administrador
              |
              v
Navegador: React + TanStack Router + Tailwind CSS
   |                   |                    |
Páginas/controles   app-state.tsx         np-logic.ts
   |               sessão/interface     regras puras
   v
src/lib/data.ts: hooks React Query + cliente de dados
   |                         |
   | HTTPS / sessão JWT      | chamadas RPC
   v                         v
Lovable Cloud: Auth + API de dados + PostgreSQL
   |                         |
   +-- RLS / user_roles -----+
   +-- tabelas / sequência / funções / gatilhos

Entrega de páginas: TanStack Start -> hospedagem de borda
```

A aplicação não possui uma API de negócio própria intermediando todas as operações. A camada `data.ts` usa a API de dados gerenciada e funções PostgreSQL remotas. `src/start.ts` oferece middleware de erros, proteção CSRF para funções de servidor e envio de sessão para chamadas protegidas; `src/server.ts` trata erros de entrega de páginas. Esses pontos de infraestrutura não substituem a autorização do banco.

## 3. Componentes e responsabilidades

| Componente | Responsabilidade |
| --- | --- |
| `src/routes/` | Páginas, navegação por arquivos e metadados próprios |
| `src/router.tsx` | Cria roteador e QueryClient por instância; evita cache global compartilhado no servidor |
| `src/routes/__root.tsx` | Estrutura compartilhada, provedores e saída das páginas filhas |
| `src/components/np/Layout.tsx` | Cabeçalhos, navegação e rodapé |
| `src/components/np/Guard.tsx` | Redirecionamento sem sessão e mensagens para perfil incompatível/gestor não autorizado |
| `src/components/np/Overlays.tsx` | Pop-ups centralizados em `ModalHost`, foco e fechamento |
| `src/components/np/MapBoard.tsx` | Representação territorial com camadas e contagens |
| `src/lib/app-state.tsx` | Sessão de autenticação, tema, filtros, camada de mapa, pop-up e mensagens |
| `src/lib/data.ts` | Leitura, escrita, mapeamento de registros e invalidação do cache de dados |
| `src/lib/np-logic.ts` | Filtros, recomendações, percentuais, períodos, demanda, indicadores e CSV |
| `src/lib/catalog.ts` | Tipos, serviços públicos e listas fixas de opções |
| `src/integrations/supabase/` | Clientes gerados, tipagem do banco e suporte à sessão; o nome da pasta é uma convenção de implementação |
| `src/styles.css` | Tokens visuais e classes compartilhadas |
| `drizzle/migrations/` | Histórico SQL original da estrutura e das restrições |
| `db/` | Scripts de reprodução para avaliação isolada |
| `src/test/` | Testes das regras puras e do acesso/navegação |

Os dados de negócio não são mantidos como fonte definitiva no estado React. O estado de tela não substitui a persistência. O React Query mantém cache temporário e invalida consultas após gravações; ao sair, o cache é cancelado e limpo. Não há atualização em tempo real por assinaturas implementada.

## 4. Áreas e navegação

- Públicas: `/` (seleção de perfil), `/acesso` (entrada e cadastro), `/redefinir-senha`.
- Cidadão: `/cidadao`, oportunidades, cursos, serviços, solicitações, notificações, histórico e perfil.
- Gestor: `/gestor`, oportunidades, qualificação, solicitações, mapa, insights, relatórios, perfil e acessos.

Os layouts `/cidadao` e `/gestor` usam `ProfileArea`. Sem sessão, o usuário é enviado a `/acesso` com o perfil e o destino de retorno. O bloqueio de navegação serve à experiência de uso; a proteção efetiva de cada registro é aplicada no banco. A página de acessos também verifica a condição de administrador.

## 5. Modelo de dados

| Tabela | Chave e relações | Conteúdo |
| --- | --- | --- |
| `profiles` | `id` vinculado à identidade de autenticação | Tipo de conta, nome, e-mail e perfil profissional/territorial |
| `user_roles` | UUID; par único `user_id, role` | Papéis protegidos `admin` e `gestor` |
| `manager_applications` | UUID; `user_id` único vinculado a `profiles` | Órgão, cargo, status e revisão do acesso |
| `opportunities` | UUID | Cargo, organização, região, área, modalidade e requisitos |
| `courses` | UUID | Curso, instituição, local, período e capacidade |
| `course_enrollments` | UUID; vínculo com curso; par único `course_id, user_id` | Inscrições |
| `service_requests` | UUID; protocolo único | Solicitante, serviço, bairro, observação e status |
| `notifications` | UUID; `user_id` | Avisos e marcação de leitura |
| `activity_history` | UUID; `user_id` | Histórico de atividades |

```text
auth.users 1 ---- 1 profiles 1 ---- 0..1 manager_applications
     |                    
     +---- N user_roles

profiles.id <- vínculo lógico de usuário em solicitações/avisos/histórico
profiles.id <- vínculo lógico de usuário em inscrições
courses 1 ---- N course_enrollments
opportunities e courses: created_by registra autor lógico
```

Nem todo `user_id` possui chave estrangeira: inscrições, solicitações, notificações, histórico e campos de autoria usam UUIDs e vinculação lógica. A documentação não presume exclusão automática desses registros quando uma conta é removida. Há exclusão em cascata de perfil/papéis pela identidade, do pedido de gestor pelo perfil e das inscrições pelo curso. Datas usam `timestamptz`, IDs usam UUID e os protocolos usam uma sequência. A sequência pode ter lacunas legítimas após transações revertidas.

## 6. Autenticação e autorização

O acesso é por e-mail e senha com sessão gerenciada. Cadastro e recuperação dependem da configuração e entrega de e-mails do ambiente. Credenciais administrativas não são usadas no navegador. A configuração `VITE_*` é publicável; a autorização depende da sessão e das políticas de segurança, não do sigilo dessa configuração.

O tipo de conta solicitado no cadastro não equivale a um papel privilegiado. O gatilho `handle_new_user` cria perfil e, para gestor, pedido de acesso. A primeira conta de gestor, enquanto não houver administrador, recebe `admin` e `gestor`; um bloqueio transacional serializa essa verificação. Os demais gestores ficam pendentes. A aprovação usa `review_manager_application`, que verifica o papel `admin` antes de conceder `gestor`. O responsável deve cadastrar o administrador inicial antes de divulgar uma instalação nova.

| Recurso | Cidadão | Gestor aprovado | Administrador |
| --- | --- | --- | --- |
| Perfil, notificações, histórico próprios | Acesso próprio | Acesso próprio | Acesso próprio |
| Ler oportunidades e cursos | Sim | Sim | Sim, quando também possui `gestor` |
| Publicar/editar/remover oportunidades e cursos | Não | Sim | Sim, quando também possui `gestor` |
| Ler solicitações | Próprias | Todas | Todas, quando também possui `gestor` |
| Atualizar status de solicitações | Não | Sim | Sim, quando também possui `gestor` |
| Ler inscrições | Próprias | Todas | Todas, quando também possui `gestor` |
| Rever pedidos de gestor | Não | Não | Sim |

Gestores pendentes ou recusados não leem o catálogo. `can_view_catalog` permite cidadãos ou usuários com papel `gestor`. As nove tabelas têm RLS e concessões explícitas; privilégios de execução das funções expostas também são limitados. A RPC de inscrição exige sessão, valida duplicidade e disponibilidade, mas não verifica explicitamente `account_type = 'cidadao'`: o fluxo de interface é do cidadão, sem afirmar uma restrição adicional inexistente no SQL.

## 7. Fluxos transacionais

### Cadastro e aprovação

1. A tela de acesso envia o cadastro ao serviço de autenticação.
2. O ciclo de vida da identidade dispara a criação de perfil e eventual pedido de gestor.
3. Administrador lê os pedidos e chama a função de revisão.
4. A função altera o pedido e os papéis em uma única transação.

### Solicitação de serviço

1. Cidadão escolhe um serviço do catálogo e informa a observação.
2. `submitRequest` insere a solicitação.
3. Gatilho gera protocolo, fixa status inicial `Recebida`, registra data e copia nome/bairro do perfil.
4. Outro gatilho cria aviso e histórico.
5. A interface recebe o protocolo e invalida as consultas relacionadas.
6. Ao mudar o status, o banco preserva os demais campos e notifica o cidadão.

### Inscrição em curso

1. A interface chama `enroll_course` com o identificador do curso.
2. A função bloqueia a linha do curso com `FOR UPDATE`.
3. Confere sessão, existência, duplicidade e capacidade.
4. Insere inscrição, incrementa contador e cria aviso/histórico atomicamente.
5. A interface atualiza cursos, inscrições e avisos pela invalidação de consultas.

O perfil é atualizado por uma operação da camada de dados e seu histórico por outra operação: esse par específico não é uma única transação. Os gatilhos impedem mudança do ID e tipo de conta do perfil. Os efeitos de protocolo e inscrição não dependem de cálculos no navegador.

## 8. Regras analíticas

`np-logic.ts` concentra regras sem dependência de React: preenchimento de perfil, vagas restantes nunca negativas, filtros por área/região/modalidade/status, janelas de 30/90 dias ou ano, séries temporais, taxa de conclusão, tempo médio, contagem de pessoas distintas, demanda territorial, insights e CSV. Recomendações ordenam por correspondência de área/interesses/competências e bairro; não fornecem probabilidade de contratação. Métricas sem dados retornam estados vazios ou indicadores sem valor em vez de resultados fabricados.

## 9. Implantação, operação e dependências

A aplicação é entregue por TanStack Start, com Vite e configuração de hospedagem de borda do projeto. O runtime de publicação não é um processo Node.js tradicional de longa duração: dependências de servidor são empacotadas. A solução depende de autenticação, API de dados PostgreSQL e e-mail; um banco PostgreSQL puro não substitui sozinho esses serviços. A configuração do ambiente de avaliação e instruções estão em `EXECUCAO.md` e `db/README.md`.

Publicar código na Lovable atualiza a aplicação pública somente na publicação; alterações do banco aplicado são independentes e imediatas. Esta entrega não aplica migrações nem dados no ambiente ativo. A exportação do código não exporta contas, configuração de provedores, segredos, backups nem dados de produção.

## 10. Segurança, privacidade e limitações

- Sessões autenticadas, RLS e papéis protegidos são os controles principais.
- O pacote omite `.env`, sessões e credenciais; `.env.example` está vazio.
- Inscrições têm restrição única e verificação de capacidade sob bloqueio.
- As funções de privilégio elevado usam `search_path` explícito e execução controlada nas migrações.
- A regra de primeiro gestor administrador exige inicialização controlada.
- Não há comprovação, nesta entrega, de teste de carga, recuperação de desastre, auditoria completa de segurança ou conformidade jurídica LGPD.
- Políticas de retenção, consentimento, exclusão de dados, acesso institucional e procedimentos de backup precisam ser definidos pelo operador antes de uso oficial com cidadãos.
- A matriz descreve permissões do código, não integração com serviços oficiais de órgãos públicos.
- Confirmação/recuperação de e-mail precisam ser testadas no ambiente de avaliação com caixa postal real.

## 11. Verificação e rastreabilidade

As evidências desta preparação estão em `VALIDACAO.md`. Os scripts do banco são rastreáveis ao histórico de migrações; o seed é separado e opcional. Os testes existentes cobrem regras puras e navegação, não uma auditoria integral do ambiente publicado. A reprodução integral precisa de configuração externa de Auth/API e de usuários cadastrados pela aplicação.

O Edital nº 02/2026.2, seção 4, exige atualização do Template de Documentação com foco em arquitetura. `DOCUMENTACAO_AV2.md` e sua versão Word/PDF preservam as cinco seções do modelo recebido da AV1; este documento fornece detalhamento técnico complementar. A matriz em `EDITAL.md` relaciona a entrega aos requisitos e registra as diferenças entre o escopo original e a implementação atual.
