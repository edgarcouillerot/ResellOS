#!/usr/bin/env bash
# Lance un Postgres jetable, applique les migrations Supabase et exécute les tests de sécurité.
set -euo pipefail
PG_BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
DATA_DIR="$(mktemp -d)"
PORT="${PGPORT_TEST:-54329}"
cleanup() { "$PG_BIN/pg_ctl" -D "$DATA_DIR" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DATA_DIR"; }
trap cleanup EXIT
if [ "$(id -u)" = "0" ]; then
  chown -R postgres "$DATA_DIR"
  RUN="runuser -u postgres --"
else
  RUN=""
fi
$RUN "$PG_BIN/initdb" -D "$DATA_DIR" -U postgres --auth=trust -E UTF8 >/dev/null
$RUN "$PG_BIN/pg_ctl" -D "$DATA_DIR" -o "-p $PORT -k $DATA_DIR -c listen_addresses=localhost" -w start >/dev/null
export DATABASE_URL="postgres://postgres@localhost:$PORT/postgres"
pnpm exec vitest run --config vitest.db.config.mts "$@"
