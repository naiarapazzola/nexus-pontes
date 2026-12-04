# NexusPontes

Aplicação de conexão entre cidadãos, oportunidades de trabalho, qualificação e serviços públicos no Recife, com área de gestão pública e controle de acesso.

**Aplicação publicada:** https://nexus-pontes.app

## Entrega para repositório e avaliação

| Item | Local |
| --- | --- |
| Código da aplicação | `src/`, `public/` e arquivos de configuração na raiz |
| Criação integral do banco | `db/01_create_schema.sql` |
| Inserção de dados fictícios opcionais | `db/02_seed.sql` |
| Instruções dos scripts | [db/README.md](db/README.md) |
| Documentação técnica da arquitetura | [docs/ARQUITETURA.md](docs/ARQUITETURA.md) |
| Atualização do modelo da AV1 | [docs/DOCUMENTACAO_AV2.md](docs/DOCUMENTACAO_AV2.md) e Word/PDF na mesma pasta do pacote |
| Execução e publicação | [docs/EXECUCAO.md](docs/EXECUCAO.md) |
| Como criar repositório GitHub/GitLab | [docs/REPOSITORIO.md](docs/REPOSITORIO.md) |
| Correspondência com o Edital nº 02/2026.2 | [docs/EDITAL.md](docs/EDITAL.md) |
| Verificações da entrega | [docs/VALIDACAO.md](docs/VALIDACAO.md) |
| Histórico original do banco | `drizzle/migrations/` |


## Execução local

Pré-requisitos: Node.js 22 ou superior, Bun e um ambiente próprio de autenticação/banco/API compatível, conforme a documentação.

```bash
bun install --frozen-lockfile
cp .env.example .env
# Preencha .env com a configuração publicável do seu ambiente de avaliação.
bun run dev
```

O endereço local é exibido no terminal. A interface precisa da configuração do serviço de autenticação para iniciar; o pacote não oferece modo offline nem inclui conexão ao banco publicado.

```bash
bun run test --maxWorkers=2
bun run build
```

## Tecnologias

React 19, TypeScript, TanStack Start/Router/Query, Tailwind CSS 4, Vite, PostgreSQL. As versões efetivamente usadas estão em `package.json` e `bun.lock`.

## Autoria 
Equipe: Eduardo Gonçalves da Luz Silva - Luís Gabriel da Silva - Matheus Lopes Viana Carvalho - Naiara Maia Pazzola - Breno Antônio Alexandrino da Silva
