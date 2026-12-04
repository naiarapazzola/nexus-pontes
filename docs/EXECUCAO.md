# Execução e implantação

## 1. Ambiente de avaliação independente

O código usa serviços gerenciados de autenticação, API de dados e PostgreSQL. Não entregue ao avaliador credenciais do ambiente publicado. Prepare uma instância compatível independente, com infraestrutura de Auth/API, e configure nela URLs de origem e de retorno para a aplicação local ou de avaliação. A URL de callback deve ser absoluta e corresponder ao domínio usado. O pacote não provisiona esses serviços nem migra contas existentes.

## 2. Dependências e configuração

Use Node.js 22+ e Bun. `bun.lock` fixa a resolução de dependências e deve acompanhar o repositório.

```bash
bun install --frozen-lockfile
cp .env.example .env
```

Preencha `.env` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` do seu ambiente próprio. Os nomes são os exigidos pelo cliente gerado; somente URL de API e chave publicável entram nesses campos. `VITE_SUPABASE_PROJECT_ID` identifica o ambiente quando exigido pela integração. Nunca use chave administrativa/senha em variáveis `VITE_*`. Antes de criar `.env`, adicione a regra de exclusão indicada em `REPOSITORIO.md` ao `.gitignore` do repositório extraído.

Se o runtime de servidor do ambiente escolhido precisar dessas configurações em execução, forneça `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` nas configurações de hospedagem; os valores também devem corresponder ao seu próprio ambiente. Os fluxos de negócio atuais usam o navegador e a API gerenciada.

## 3. Preparar banco

Siga `db/README.md`: aplique `db/01_create_schema.sql` em um banco novo e isolado com infraestrutura de Auth existente, depois opcionalmente `db/02_seed.sql`. Não reaplique os arquivos no banco publicado nem aplique a consolidação após as migrações individuais.

O seed contém duas oportunidades e dois cursos fictícios. Ele não cria contas, não aprova gestores e não inclui usuários reais.

## 4. Executar e testar

```bash
bun run dev
bun run test --maxWorkers=2
bun run build
```

Use o endereço mostrado pelo comando de desenvolvimento. Para avaliar fluxos:

1. Cadastre primeiro o gestor responsável em `/acesso`; confirme o e-mail quando exigido pelo ambiente.
2. Cadastre outro gestor e confira o estado pendente.
3. Com o administrador, aprove o segundo gestor em Acessos.
4. Cadastre um cidadão, complete seu perfil e consulte o catálogo.
5. Inscreva o cidadão em um curso e registre uma solicitação.
6. Recarregue e verifique a persistência; com gestor, altere o status; com cidadão, verifique o aviso.
7. Confira que gestor pendente não acessa o catálogo e que um cidadão não publica cursos/oportunidades.

Esse é o roteiro de aceitação para a instalação do avaliador, não uma afirmação de que o ambiente publicado foi retestado nesta entrega. Teste também chegada de confirmação e recuperação de senha em caixas postais reais.

## 5. Publicação

Na Lovable, use **Publish → Publish changes**. O endereço da aplicação existente é https://nexus-pontes.lovable.app. O link do site não substitui o link do repositório exigido pelo edital.

Para hospedagem independente, mantenha o bootstrap TanStack Start e siga o alvo de hospedagem suportado pela configuração Vite/Nitro presente. Não trate o projeto como uma página estática com apenas `index.html`; ele possui entrega de páginas no servidor. Mudanças de alvo de hospedagem e provisionamento de Auth/API são configuração adicional e não foram efetuadas nesta entrega.

## 6. Atualizações e limites

- Código só chega à aplicação publicada quando publicado.
- Migrações/dados aplicados no ambiente ativo produzem efeito imediato, independentemente da publicação.
- Uma alteração de segredos no ambiente publicado exige nova publicação para ser lida pela versão pública.
- Não execute o seed da avaliação no ambiente ativo.
- O pacote não inclui dados, sessões, e-mails, backups ou segredos do ambiente ativo.
