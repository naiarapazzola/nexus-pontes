# Documentação do Projeto — Banco de Oportunidades (AV2)

## 1. Informações da Equipe

| Campo | Informação |
| --- | --- |
| Nome da equipe | NexusLab |
| Nome da aplicação | NexusPontes |
| Disciplina | Machine Learning |
| Turma | 4NA |
| Desafio escolhido | Observatório de Emprego e Renda do Recife |
| Instituição | UNINASSAU — Campus Recife (Graças) |
| Professor responsável | Breno Holanda |

### Integrantes (5 pessoas)

Nomes transcritos do PDF da AV1: Eduardo Gonçalves da Luz Silva; Luís Gabriel da Silva; Matheus Lopes Viana Carvalho; Naiara Maia Pazzola; Breno Antônio Alexandrino da Silva. As matrículas não são reproduzidas no material destinado ao repositório público. A divisão de papéis técnicos não foi informada e não foi inventada.

## 2. Definição do Problema

O problema definido na AV1 é a assimetria de informações sobre emprego, competências e qualificação no Recife. Gestores precisam relacionar demandas territoriais às ações de capacitação; cidadãos têm dificuldade de identificar oportunidades compatíveis com seus interesses e com sua região. A falta de conexão pode gerar formação desalinhada, dificuldade de inserção profissional e uso pouco eficiente de recursos.

A implementação organiza informações e jornadas reais com persistência. Ela não comprova redução do desemprego nem substitui indicadores oficiais. A previsão de demanda, proposta na AV1, continua sendo uma evolução não implementada.

## 3. Proposta de Solução — escopo implementado na AV2

O NexusPontes oferece cadastro e acesso por e-mail e senha, perfis, catálogo de vagas e cursos, inscrição em cursos, solicitações com protocolo, notificações, histórico e área de gestão pública. Gestores aprovados publicam vagas e cursos, atualizam status e consultam indicadores e mapa por região. O administrador aprova pedidos de gestor; a primeira conta de gestor em instalação nova recebe administração e deve ser criada pelo responsável antes da divulgação.

A interface e a identidade visual do projeto foram preservadas. Dados de negócio são salvos no Lovable Cloud e recuperados entre acessos. O pacote de avaliação não exporta os registros reais do ambiente publicado.

### Correspondência com a AV1

| Proposta original | Situação na aplicação atual |
| --- | --- |
| Jornadas cidadão e gestor | Implementadas com controle de acesso e dados persistidos |
| Diagnóstico do perfil | Cadastro profissional e percentual de preenchimento |
| Dashboard e leitura territorial | Indicadores calculados e mapa esquemático por regiões |
| Recomendações personalizadas | Ordenação determinística de oportunidades por área/interesses/competências e bairro |
| Modelos preditivos de 6 a 12 meses, Prophet/ARIMA/XGBoost | Não implementados |
| KNN/Cosine Similarity e probabilidade de contratação | Não implementados |
| Login ID Recife e integração GO Recife | Não implementados; acesso próprio por e-mail e senha |
| CAGED, IBGE e APIs municipais | Não integrados; informações de negócio são cadastradas na aplicação |
| Heatmaps oficiais, skills gap e PostGIS | Não implementados; mapa por catálogo de regiões |
| Abertura automática de turma no GO Recife | Não implementada; publicação manual de cursos no NexusPontes |

As diferenças precisam ser apresentadas à banca. Não se declara aderência integral à proposta da AV1 nem funcionamento de serviços oficiais não conectados.

## 4. Aplicação funcional e jornada do usuário

**Aplicação:** https://nexus-pontes.lovable.app  
**Protótipo da AV1:** https://prototipo-navegavel-s33g1p.my.canva.site/nexuspontes  
O link do protótipo acima foi transcrito do PDF da AV1; sua disponibilidade externa não foi verificada. O DOCX da AV1 contém outro endereço Canva; foi adotado o PDF preenchido como referência para nomes e link histórico.

### Jornada A — Gestor municipal

1. Solicita acesso por e-mail e senha, informando instituição e cargo.
2. Aguarda aprovação, salvo o administrador inicial da instalação.
3. Acessa indicadores, solicitações e informações territoriais.
4. Publica ou edita vagas e cursos; acompanha inscrições.
5. Atualiza status de atendimento; a mudança gera aviso ao cidadão.
6. Se administrador, revisa os pedidos de acesso dos demais gestores.

### Jornada B — Cidadão

1. Cria sua conta e entra por e-mail e senha.
2. Completa dados profissionais, interesses e bairro.
3. Consulta oportunidades, cursos e serviços públicos.
4. Inscreve-se em curso com capacidade disponível.
5. Registra solicitação e recebe protocolo.
6. Consulta notificações, histórico e solicitações; recarrega a página e recupera os dados salvos.

## 5. Evolução para a AV2 — Arquitetura da Solução

### 5.1 Arquitetura e tecnologias efetivas

A solução é uma aplicação web React 19/TypeScript com TanStack Start e Router. Tailwind CSS 4 mantém tokens e classes visuais compartilhadas. TanStack Query centraliza cache e atualização dos dados. O banco PostgreSQL, a autenticação e a API de dados são serviços gerenciados no Lovable Cloud. As versões exatas estão em `package.json` e `bun.lock`.

A stack inicialmente proposta na AV1 (Next.js, Python/FastAPI ou Flask, modelos Python, PostGIS, Docker/Render/Vercel) não é a stack efetivamente implementada. Não existe API preditiva Python no código entregue. Os endpoints de negócio usados pela interface são os da API gerenciada e as funções remotas PostgreSQL.

```text
Usuários: cidadão / gestor / administrador
                   |
React + TanStack Router + Tailwind CSS
                   |
     +-------------+-------------+
     |                           |
app-state.tsx                 np-logic.ts
sessão e interface            regras puras
     |
data.ts: React Query + cliente de dados
     |
HTTPS + sessão / consultas / RPC
     |
Lovable Cloud: Auth + API + PostgreSQL
RLS + papéis + tabelas + funções + gatilhos
```

### 5.2 Responsabilidades e organização

`src/routes/` contém páginas e navegação. `src/components/np/` contém controles, layout, mapa e pop-ups compartilhados. `app-state.tsx` guarda apenas sessão e estado de interface. `data.ts` é a única camada de leitura e escrita de dados de negócio pela interface. `np-logic.ts` reúne filtros e indicadores testáveis. `catalog.ts` fornece serviços públicos e opções fixas. `src/styles.css` concentra o sistema visual.

O roteador cria um QueryClient por instância; os dados são consultados com React Query. Após gravações, consultas são invalidadas; ao sair, o cache é limpo. Não há assinaturas de atualização em tempo real implementadas. As áreas cidadão e gestor usam `ssr: false`, porque a sessão é obtida no navegador. `src/start.ts` e `src/server.ts` tratam infraestrutura de sessão para funções de servidor, proteção CSRF e erros de entrega de páginas.

### 5.3 Modelo lógico e persistência

São nove tabelas: `profiles`, `user_roles`, `manager_applications`, `opportunities`, `courses`, `course_enrollments`, `service_requests`, `notifications` e `activity_history`. Identificadores são UUIDs; datas usam `timestamptz`. Protocolos usam sequência e são únicos. Inscrições têm par único curso/usuário.

Perfis e papéis se vinculam à identidade de autenticação. Pedidos de gestor referenciam perfis, e inscrições referenciam cursos. Outros `user_id` são vínculos lógicos sem chave estrangeira: não se presume exclusão em cascata desses registros quando a identidade é removida.

`db/01_create_schema.sql` consolida as três migrações originais, na ordem, incluindo RLS e restrições de leitura do catálogo. `db/02_seed.sql` insere duas vagas e dois cursos fictícios, sem usuários ou senhas, apenas em banco de avaliação isolado. Um PostgreSQL puro não basta: Auth e API compatíveis precisam ser provisionados previamente. Nenhum script foi aplicado ao banco publicado nesta entrega.

### 5.4 Controle de acesso e segurança

A navegação bloqueia usuários sem sessão ou com perfil incompatível; RLS aplica a autorização efetiva no banco. Perfis, notificações e histórico são acessados pelo proprietário. Cidadãos leem o catálogo; gestores aprovados também podem publicar/alterar vagas e cursos e acompanhar solicitações. Gestores pendentes/recusados não leem o catálogo. Somente `admin` pode revisar pedidos de gestor.

Papéis são armazenados em `user_roles`, não concedidos por campos editáveis do perfil. `review_manager_application` valida o administrador antes de alterar o acesso. O primeiro gestor recebe administração por gatilho de cadastro; a instalação deve ser inicializada sob controle do responsável. A função `enroll_course` verifica sessão, curso, duplicidade e capacidade; o fluxo da interface é do cidadão, mas a função não valida explicitamente esse tipo de conta.

Configurações públicas não substituem RLS. O pacote não contém `.env`, sessões, chaves privadas nem dados de produção. Nomes acadêmicos fornecidos no PDF foram preservados; matrículas foram omitidas para a versão de repositório. Avaliação jurídica, política de retenção, exclusão de dados e auditoria completa continuam sob responsabilidade do operador.

### 5.5 Processamento e consistência

Ao registrar solicitação, o banco gera protocolo, fixa status inicial `Recebida`, registra nome/bairro e cria aviso/histórico. Ao atualizar status, o banco preserva os demais campos e envia notificação ao cidadão. Ao inscrever em curso, a função bloqueia a linha, confere capacidade e duplicidade, grava inscrição, atualiza contador e cria avisos/histórico na mesma transação.

Regras determinísticas calculam vagas disponíveis, preenchimento do perfil, períodos, séries, demanda, taxa de conclusão e recomendações por correspondência. Não são previsões de Machine Learning. A atualização do perfil e seu registro de histórico são operações separadas; não se declara atomicidade para esse par.

### 5.6 Execução, implantação e avaliação

Para avaliação independente: configure Auth/API/banco próprio, aplique os scripts em banco novo, instale dependências com `bun install --frozen-lockfile`, copie `.env.example` para `.env` e preencha somente a configuração publicável do ambiente próprio. Execute `bun run dev`. Antes disso, adicione exclusões de `.env` ao `.gitignore`, conforme `docs/REPOSITORIO.md`.

O pacote traz documentação de execução, scripts e código, sem contas ou configuração privada do ambiente publicado. A hospedagem usa TanStack Start em ambiente de borda; não é somente um HTML estático. Na Lovable, mudanças de código só chegam ao público após publicação; mudanças de banco aplicado são imediatas.

Foram aprovados 12 testes existentes. A criação do banco, repetição do seed, RLS e fluxos SQL foram verificados em PostgreSQL temporário com infraestrutura mínima de Auth simulada. Não foi retestada nesta entrega toda a jornada pelo navegador, a chegada de e-mails, carga ou recuperação de desastre. `docs/VALIDACAO.md` detalha o alcance.

### 5.7 Repositório, edital e próximos passos

O Edital nº 02/2026.2 exige URL GitHub/GitLab, scripts, atualização deste modelo e demonstração ao vivo/pitch, com apresentação entre 01 e 08/12/2026. A equipe deve criar/conectar o repositório, adicionar os cinco integrantes e enviar o link. O ZIP não é substituto do link remoto na submissão final. `docs/EDITAL.md` relaciona os requisitos aos materiais.

A documentação foi atualizada preservando as cinco seções do modelo AV1; conteúdo técnico detalhado está em `docs/ARQUITETURA.md`. Para reduzir o risco de reprovação por diferença de escopo, a equipe deve explicar as lacunas de previsões e integrações oficiais à banca; implementá-las exigiria um novo trabalho com dados e acesso institucional. Não foram acrescentadas nesta entrega documental.
