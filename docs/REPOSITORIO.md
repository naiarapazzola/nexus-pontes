# Criar repositório para entrega ao edital

O pacote ZIP contém o código e a documentação, mas não é um repositório remoto já criado. O endereço da aplicação pública não é o endereço do código-fonte. Não há histórico Git incluído no arquivo.

## Opção A — Criar repositório a partir do ZIP

1. Extraia o ZIP e abra a pasta `nexuspontes-edital`.
2. No GitHub ou GitLab, crie um repositório vazio chamado `nexuspontes`, sem inicializar README/licença automáticos.
3. Defina a visibilidade conforme as orientações do professor. Adicione todos os cinco integrantes da equipe ao repositório, como exige o Checkpoint 1 do edital. Se o repositório for privado, conceda também acesso aos avaliadores.
4. Envie **o conteúdo da pasta**, mantendo `.env.example`, `.gitignore`, `src/`, `db/`, `docs/`, `drizzle/` e arquivos de configuração.
5. Confira que README, scripts e arquitetura abrem no site do repositório e copie a URL da página principal para a submissão.

Antes de executar a aplicação ou enviar arquivos, acrescente estas regras ao `.gitignore` do repositório extraído para impedir o envio da configuração privada:

```gitignore
.env
.env.*
!.env.example
*.tsbuildinfo
```

Se usar Git local, execute somente na pasta extraída, não no projeto conectado na Lovable, depois de adicionar as regras acima:

```bash
git init
git add .
git commit -m "Entrega NexusPontes: código, banco e arquitetura"
git branch -M main
```

Adicione o endereço remoto fornecido pelo GitHub/GitLab:

```bash
git remote add origin URL_DO_REPOSITORIO_CRIADO
git push -u origin main
```

`URL_DO_REPOSITORIO_CRIADO` é uma indicação a substituir pela URL real, não um repositório já disponível. Faça a autenticação pelo mecanismo do provedor; nunca grave tokens no código ou no remoto.

## Opção B — Sincronização pela Lovable

Em **Project Settings → Git**, conecte GitHub ou GitLab com sua conta. A conexão cria um novo repositório privado; não vincula um repositório preexistente. Depois ajuste a visibilidade/acesso conforme o edital. Conectar o código não publica o site e não exporta os dados do banco. A criação/conexão deve ser realizada pelo responsável com acesso à conta do provedor.

## Checklist de submissão

- [ ] URL do repositório acessível aos avaliadores, conforme as regras de visibilidade.
- [ ] Código da aplicação e arquivo de dependências/lockfile.
- [ ] `db/01_create_schema.sql` e `db/02_seed.sql`.
- [ ] Documentação de arquitetura e instruções de execução.
- [ ] Nenhum `.env`, segredo, sessão, matrícula ou registro de produção no repositório; revisar autorização para divulgar os nomes acadêmicos da equipe.
- [ ] Instância de avaliação configurada quando execução for exigida.
- [ ] Autoria, licença e demais declarações conferidas com o edital.

A documentação foi confrontada com o Edital nº 02/2026.2 e atualizada nas cinco seções do modelo AV1. A criação do link remoto, a inclusão dos integrantes e a apresentação ao vivo ainda dependem da equipe; as diferenças de escopo estão em `EDITAL.md`.
