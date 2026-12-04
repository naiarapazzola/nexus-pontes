# Correspondência com o Edital de Convocação nº 02/2026.2

**Projeto Prático AV2 — Desafios do Banco de Oportunidades (Implementação)**  
UNINASSAU — Campus Recife (Graças). Professor responsável: Breno Holanda. Semestre: 2026.2. Edital lançado em 19/10/2026. Fonte: PDF do edital fornecido pela solicitante, três páginas.

## Entregáveis obrigatórios — seção 4

| Exigência | Material entregue | O que depende da equipe |
| --- | --- | --- |
| Link GitHub/GitLab contendo o código | Código-fonte completo no ZIP e guia `REPOSITORIO.md` | Criar/conectar repositório remoto e enviar sua URL; o ZIP não substitui o link exigido na submissão final |
| Scripts de criação e inserção de dados | `db/01_create_schema.sql`, `db/02_seed.sql`, instruções e migrações originais | Configurar ambiente isolado de avaliação quando execução externa for necessária |
| Atualização do Template de Documentação, foco na Arquitetura da Solução | `DOCUMENTACAO_AV2.md` e versão Word/PDF com as cinco seções da AV1; `ARQUITETURA.md`, `EXECUCAO.md` e `VALIDACAO.md` como detalhamento | Revisar os dados da equipe e explicar à banca as diferenças de escopo registradas |
| Demonstração ao vivo e pitch | Aplicação publicada e roteiro de aceitação em `EXECUCAO.md` | Realizar a apresentação e explicar as escolhas técnicas; não substituída pelos arquivos |

## Cronograma — seção 5

- **30/10/2026 — Checkpoint 1:** repositório criado com todos os membros adicionados; modelagem lógica e DDL inicial.
- **13/11/2026 — Checkpoint 2:** endpoints principais e conexão com banco funcionando. A aplicação usa a API de dados gerenciada e RPCs PostgreSQL, não um servidor REST de negócio separado; a equipe deve explicar essa arquitetura.
- **27/11/2026 — Checkpoint 3:** MVP integrado e funcional, interface consumindo os serviços de dados.
- **01/12 a 08/12/2026 — AV2:** pitch técnico, repositório final e demonstração ao vivo.

Preparação documental realizada em 04/12/2026, dentro da janela de apresentação. Esta entrega não atesta cumprimento retrospectivo dos checkpoints.

## Equipe — seção 2

O edital mantém a equipe original de cinco integrantes e recomenda divisão de papéis: interface, serviços de dados, banco, testes e liderança técnica. Todos os membros devem ser adicionados ao repositório. Os nomes foram transcritos do PDF preenchido da AV1; matrículas foram omitidas para a entrega de repositório. Atribuições e alterações de equipe não foram inventadas.

## Diferenças de escopo encontradas na AV1

A documentação da AV1 propõe modelos preditivos de demanda, probabilidades de contratação e integrações ID Recife/GO Recife/CAGED/IBGE. A aplicação atual não implementa esses recursos. Oferece jornadas persistentes, gestão, indicadores e recomendações determinísticas. A seção 3 do edital exige a aplicação concebida na AV1: portanto, há risco de aderência parcial, que o empacotamento e a documentação não resolvem. A equipe deve explicar essa diferença e discutir seu aceite com a banca, sem apresentar esses recursos como implementados.

## Critérios — seção 6

| Critério | Máximo | Evidências disponíveis |
| --- | --- | --- |
| Funcionalidade e aderência à AV1 | 3,0 | Aplicação, fluxos cidadão/gestor e roteiro de demonstração; avaliação final requer execução ao vivo e comparação com AV1 |
| Qualidade de código e boas práticas | 3,0 | Separação de camadas, regras puras, testes, componentes e documentação |
| Estrutura e persistência | 2,0 | Modelo lógico, DDL/DML, RLS e funções transacionais |
| Pitch e domínio técnico | 2,0 | Arquitetura para estudo da equipe; domínio e apresentação são responsabilidade dos integrantes |

Não há atribuição de nota, certificação de aprovação nem promessa de aderência integral. A documentação descreve funcionalidades existentes e limitações; não cria integrações oficiais ou recursos novos apenas para preencher os critérios.
