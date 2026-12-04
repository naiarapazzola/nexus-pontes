# Verificações da entrega — 04/12/2026

## Resultado

- **12 testes automatizados aprovados**: 11 testes em `src/test/np-logic.test.ts` e 1 em `src/test/app-routing.test.tsx`, executados com Vitest e no máximo dois trabalhadores.
- **Consolidação SQL conferida**: os corpos das três migrações originais estão presentes, na ordem, sem alteração; transação e concessão de uso de `public` envolvem a consolidação.
- **Criação executada com sucesso** em PostgreSQL 17 temporário, sem conexão ao banco publicado. O teste disponibilizou uma simulação mínima de `auth.users`, `auth.uid()` e papéis de API antes de aplicar o script. Não foi uma instância completa do serviço gerenciado de Auth/API.
- **Seed executado duas vezes**: a primeira carga inseriu duas oportunidades e dois cursos; a segunda não duplicou registros.
- **Teste SQL persistente aprovado** (`db/tests/seed.test.sql`): verifica IDs dos quatro registros, capacidades 20 e 15 e RLS nas tabelas.
- **Fluxos SQL adicionais aprovados** em uma transação temporária revertida: cadastro do primeiro gestor com papéis; segundo gestor pendente; bloqueio de catálogo para pendente; aprovação pelo administrador; leitura por gestor aprovado; inscrição e contador; duplicidade recusada; solicitação com protocolo; avisos/histórico e notificação após conclusão.
- **Script Bash conferido**: sintaxe válida, rejeição de execução sem confirmação `--isolated` e execução completa de schema/seed em banco novo de avaliação.
- **Documentação Word validada**: estrutura do DOCX aprovada pelo validador; as cinco páginas do PDF gerado foram renderizadas e inspecionadas. Ajustadas quebras para manter parágrafos e jornadas juntos; sem texto cortado ou tabelas sobrepostas na revisão final.
- **Edital e AV1 conferidos**: preservadas as cinco seções do modelo; nomes da equipe transcritos do PDF preenchido e matrículas omitidas. Diferenças de escopo registradas em `EDITAL.md` e `DOCUMENTACAO_AV2.md`.

## Limites da verificação

Não foram testados nesta preparação: provisionamento integral de um ambiente externo, login via rede ao serviço de Auth de avaliação, chegada de e-mails, toda a jornada pelo navegador, desempenho/carga, restauração de backups ou auditoria completa de segurança. A simulação SQL não comprova que todos os provedores/hospedagens externos aceitam o script sem configuração adicional.

Nenhuma mudança de funcionalidade ou de dados foi feita na aplicação publicada. Não foram criados repositório remoto, contas de equipe, integração municipal ou modelos de Machine Learning. A evidência de testes SQL não substitui a demonstração ao vivo exigida na AV2.

## Como repetir

```bash
bunx vitest run src/test/np-logic.test.ts src/test/app-routing.test.tsx --maxWorkers=2
bash -n scripts/prepare-database.sh
```

Em banco novo e isolado com infraestrutura Auth/API, após executar schema e seed, execute `db/tests/seed.test.sql` como administrador. O roteiro funcional do ambiente de avaliação está em `EXECUCAO.md`.

## Arquivo de entrega

O ZIP é preparado por seleção explícita de código/configuração, documentação, assets e scripts. Exclui metadados Git, dependências, saídas de compilação, `.env`, caches e arquivos pessoais de produção. Um manifesto de integridade SHA-256 acompanha os arquivos no pacote. O código inclui clientes/tipos gerados necessários à execução; o histórico do repositório não é exportado.
