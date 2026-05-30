#!/usr/bin/env bash
# Scaffold a feature branch + Trellis task (Plan → Implement → Verify entry point).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

TITLE="${1:-}"
BRANCH="${2:-}"

if [[ -z "$TITLE" ]]; then
  echo "Usage: pnpm trellis:new-feature \"<task title>\" [branch-name]"
  echo "Example: pnpm trellis:new-feature \"Add user login\" feat/user-login"
  exit 1
fi

if [[ -z "$BRANCH" ]]; then
  SLUG="$(echo "$TITLE" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9]/-/g' | sed 's/-\+/-/g' | sed 's/^-//;s/-$//')"
  BRANCH="feat/${SLUG}"
fi

CURRENT="$(git branch --show-current 2>/dev/null || true)"
BASE="${CURRENT:-main}"

if [[ "$CURRENT" != "$BRANCH" ]]; then
  git checkout -b "$BRANCH" 2>/dev/null || git checkout "$BRANCH"
fi

SLUG="$(basename "$BRANCH" | sed 's/\//-/g')"
python3 ./.trellis/scripts/task.py create "$TITLE" --slug "$SLUG"
TASK_DIR="$(find .trellis/tasks -maxdepth 1 -type d -name "*-${SLUG}" 2>/dev/null | sort | tail -1)"
if [[ -z "$TASK_DIR" ]]; then
  echo "Error: could not locate task directory for slug ${SLUG}" >&2
  exit 1
fi
python3 ./.trellis/scripts/task.py set-branch "$TASK_DIR" "$BRANCH"
python3 ./.trellis/scripts/task.py set-base-branch "$TASK_DIR" "$BASE"

echo ""
echo "✓ Branch: $BRANCH (from $BASE)"
echo "✓ Task:   $TASK_DIR"
echo ""
echo "Next — Phase Plan:"
echo "  1. Load skill: grill-me (deep) or trellis-brainstorm (light)"
echo "  2. Write prd.md + research/ under $TASK_DIR"
echo "  3. Curate implement.jsonl + check.jsonl"
echo "  4. python3 ./.trellis/scripts/task.py start $TASK_DIR"
echo ""
echo "Then — Phase Implement → Verify:"
echo "  trellis-implement → trellis-check → touch $TASK_DIR/.verified → commit → push"
