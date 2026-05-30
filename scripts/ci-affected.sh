#!/usr/bin/env sh
# 本地模拟 CI：PR 时只跑相对 main 的 affected 包
set -e

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

BASE="${1:-origin/main}"

if git rev-parse "$BASE" >/dev/null 2>&1; then
  echo "[ci-affected] turbo --filter=...[$BASE]"
  pnpm lint
  pnpm turbo run type-check test build --filter="...[$BASE]"
else
  echo "[ci-affected] base $BASE not found — full run"
  pnpm verify
  pnpm build
fi
