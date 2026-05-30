#!/usr/bin/env bash
# Run quality gates and mark the current branch's Trellis task as verified.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

echo "→ lint"
pnpm lint

echo "→ type-check"
pnpm type-check

echo "→ test"
pnpm test

BRANCH="$(git branch --show-current 2>/dev/null || true)"
if [[ -z "$BRANCH" ]]; then
  echo "✓ Quality gates passed (not in a git branch — skipped .verified)"
  exit 0
fi

TASK_DIR="$(python3 - <<'PY'
import json
import subprocess
from pathlib import Path

root = Path(".")
branch = subprocess.run(
    ["git", "branch", "--show-current"],
    capture_output=True,
    text=True,
    check=False,
).stdout.strip()
tasks_dir = root / ".trellis" / "tasks"
if not branch or not tasks_dir.is_dir():
    raise SystemExit(0)
for entry in sorted(tasks_dir.iterdir()):
    if not entry.is_dir() or entry.name == "archive":
        continue
    task_json = entry / "task.json"
    if not task_json.is_file():
        continue
    data = json.loads(task_json.read_text(encoding="utf-8"))
    if data.get("branch") == branch:
        print(entry)
        raise SystemExit(0)
PY
)"

if [[ -z "$TASK_DIR" ]]; then
  echo "✓ Quality gates passed (no Trellis task bound to branch '$BRANCH' — skipped .verified)"
  exit 0
fi

touch "$TASK_DIR/.verified"
echo "✓ Marked verified: $TASK_DIR/.verified"
echo "  Ready to commit and push (pre-push will allow)."
