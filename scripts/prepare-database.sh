#!/usr/bin/env bash
# Somente para uma instância de avaliação isolada e compatível com Auth/Data API.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ "${1:-}" != "--isolated" ]]; then
  printf '%s\n' 'Uso: bash scripts/prepare-database.sh --isolated [--seed]' >&2
  printf '%s\n' 'Executar somente em um banco NOVO e isolado. Nunca no banco publicado.' >&2
  exit 1
fi
if [[ -n "${2:-}" && "${2}" != "--seed" ]] || [[ $# -gt 2 ]]; then
  printf '%s\n' 'Argumentos inválidos.' >&2
  exit 1
fi
: "${EVALUATION_DATABASE_URL:?Defina EVALUATION_DATABASE_URL para seu banco isolado. Não compartilhe esse valor.}"
command -v psql >/dev/null || { printf '%s\n' 'Instale o cliente PostgreSQL (psql).' >&2; exit 1; }
# A URL não é impressa; execute em máquina confiável, sem rastreamento de shell.
# Prefira conexão sem senha na URL e um arquivo .pgpass com permissão 0600.
psql -X --dbname="$EVALUATION_DATABASE_URL" --set=ON_ERROR_STOP=1 --file="$ROOT/db/01_create_schema.sql"
if [[ "${2:-}" == "--seed" ]]; then
  psql -X --dbname="$EVALUATION_DATABASE_URL" --set=ON_ERROR_STOP=1 --file="$ROOT/db/02_seed.sql"
fi
printf '%s\n' 'Scripts concluídos no ambiente isolado informado.'
