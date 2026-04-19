#!/bin/sh
set -eu

npx prisma migrate deploy --schema apps/web/prisma/schema.prisma

if [ "${RUN_DB_SEED:-false}" = "true" ]; then
  npm run seed --workspace @pipeline/web
fi
