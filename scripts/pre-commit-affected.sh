#!/usr/bin/env sh
# Pre-commit: lint + type-check only affected packages (turbo).
set -e

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

# First commit or orphan: fall back to full verify
if ! git rev-parse HEAD >/dev/null 2>&1; then
  echo "[pre-commit] 首次提交，运行全量 lint + type-check"
  pnpm lint
  pnpm type-check
else
  echo "[pre-commit] turbo affected lint + type-check"
  pnpm turbo run lint type-check --filter=...[HEAD]
fi

python3 ./.trellis/scripts/daily_journal.py check || true
