#!/bin/sh
set -eu

PORT="${PORT:-3000}"
HOSTNAME="${HOSTNAME:-0.0.0.0}"

exec npm run start --workspace @pipeline/web -- --hostname "$HOSTNAME" --port "$PORT"
