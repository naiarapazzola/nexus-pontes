# Scripts do banco — NexusPontes

## Ordem de execução

1. `01_create_schema.sql`: recria as nove tabelas, sequência de protocolos, funções, gatilhos, concessões e políticas de segurança. É uma consolidação das três migrações de `drizzle/migrations/`, na mesma ordem, dentro de uma transação. Inclui as restrições de leitura do catálogo adicionadas após a revisão de segurança.
2. `02_seed.sql`: insere duas oportunidades e dois cursos fictícios, exclusivamente para avaliação. Pode ser repetido sem duplicar registros; não altera os registros existentes com os mesmos IDs.

**Não executar no Lovable Cloud do projeto publicado.** A aplicação continua com seus dados atuais e nenhum preenchimento automático foi adicionado. Não combine o script consolidado com a aplicação das migrações individuais no mesmo banco: escolha uma estratégia.

## Pré-requisitos

Banco novo PostgreSQL com serviço de autenticação e API compatíveis com o cliente da aplicação. Deve possuir previamente `auth.users` (colunas `id`, `email`, `raw_user_meta_data`), função `auth.uid()` e os papéis `anon`, `authenticated`, `service_role`. Esses objetos são infraestrutura de autenticação, não são criados por este projeto. Um PostgreSQL puro, sozinho, não executa a aplicação integralmente. A conta que aplica o script precisa de permissão para criar objetos em `public`, conceder privilégios e instalar o gatilho de ciclo de vida em `auth.users`.

O SQL não cria usuários nem altera credenciais. Cadastre as contas pela tela `/acesso` para disparar a criação do perfil e as regras de aprovação. Em uma instalação nova, crie primeiro o gestor responsável: a primeira conta de gestor recebe `admin` e `gestor`; as seguintes aguardam aprovação. Planeje essa primeira inscrição antes de abrir o ambiente ao público.

## Execução assistida

Em terminal com Bash e `psql`, configure `EVALUATION_DATABASE_URL` no ambiente com a conexão privada **do seu banco de avaliação** e execute:

```bash
bash scripts/prepare-database.sh --isolated --seed
```

Sem `--seed`, somente a estrutura é criada. O parâmetro `--isolated` é uma confirmação explícita, não uma verificação automática do destino: confira sua conexão antes de executar. A conexão não é fornecida neste pacote; não há senha administrativa exportável do Lovable Cloud. Em ferramentas SQL, execute os dois arquivos completos, na ordem indicada. Execute em máquina confiável, sem rastreamento de shell; prefira conexão sem senha na URL e um arquivo `.pgpass` com permissão `0600`.

Após a carga, `db/tests/seed.test.sql` verifica os quatro registros, as capacidades dos cursos e o RLS. Execute como administrador do banco isolado, antes de iniciar inscrições de avaliação; o teste termina com `ROLLBACK` e não modifica os dados.

## Conteúdo que fica no código

O catálogo de serviços públicos e as listas de opções/regiões estão em `src/lib/catalog.ts`, não em uma tabela. Recomendações, filtros e cálculos estão em `src/lib/np-logic.ts`. Não é necessário inserir esses catálogos no banco.

## Privacidade e alcance

Este pacote não é uma cópia dos dados de produção: não contém usuários, perfis pessoais, solicitações, notificações ou histórico reais. Os registros fictícios são opcionais e não aparecem na aplicação publicada a menos que alguém deliberadamente os execute naquele banco, o que não é indicado. Os dados de avaliação têm uso exclusivo para testes, não representam ofertas reais.
