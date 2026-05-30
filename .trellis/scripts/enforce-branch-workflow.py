#!/usr/bin/env python3
"""
Enforce Trellis Plan → Implement → Verify workflow on feature branches.

Usage:
    python3 enforce-branch-workflow.py remind     # post-checkout: print guidance
    python3 enforce-branch-workflow.py check-push # manual check (optional; not wired to git hook)

Set TRELLIS_SKIP_BRANCH_CHECK=1 to bypass (emergency only).
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

PROTECTED_BRANCHES = {"main", "master", "develop", "dev", "staging"}
FEATURE_PREFIXES = ("feat/", "feature/", "fix/", "refactor/", "chore/")


def repo_root() -> Path:
    here = Path(__file__).resolve().parent
    return here.parent.parent


def current_branch(root: Path) -> str:
    import subprocess

    result = subprocess.run(
        ["git", "branch", "--show-current"],
        cwd=root,
        capture_output=True,
        text=True,
        check=False,
    )
    return (result.stdout or "").strip()


def is_feature_branch(branch: str) -> bool:
    if branch in PROTECTED_BRANCHES:
        return False
    if branch.startswith(FEATURE_PREFIXES):
        return True
    # Any non-protected branch that isn't mainline counts as feature work
    return branch not in PROTECTED_BRANCHES


def iter_tasks(root: Path):
    tasks_dir = root / ".trellis" / "tasks"
    if not tasks_dir.is_dir():
        return
    for entry in sorted(tasks_dir.iterdir()):
        if not entry.is_dir() or entry.name == "archive":
            continue
        task_json = entry / "task.json"
        if task_json.is_file():
            yield entry, json.loads(task_json.read_text(encoding="utf-8"))


def find_task_for_branch(root: Path, branch: str) -> Path | None:
    for task_dir, data in iter_tasks(root):
        if data.get("branch") == branch:
            return task_dir
    return None


def has_prd(task_dir: Path) -> bool:
    prd = task_dir / "prd.md"
    return prd.is_file() and prd.stat().st_size > 100


def has_verified_marker(task_dir: Path) -> bool:
    marker = task_dir / ".verified"
    return marker.is_file()


def cmd_remind(root: Path) -> int:
    branch = current_branch(root)
    if not branch or not is_feature_branch(branch):
        return 0

    task_dir = find_task_for_branch(root, branch)
    print("\n[Trellis] Feature branch detected:", branch)
    if task_dir is None:
        print(
            "  No Trellis task bound to this branch.\n"
            "  Run: pnpm trellis:new-feature \"<title>\" " + branch
        )
        return 0

    status = json.loads((task_dir / "task.json").read_text()).get("status", "unknown")
    print(f"  Task: {task_dir.relative_to(root)} (status={status})")
    if status == "planning":
        print("  → Phase Plan: load grill-me or trellis-brainstorm, finish prd.md, then task.py start")
    elif status == "in_progress" and not has_verified_marker(task_dir):
        print("  → Phase Implement/Verify: trellis-implement → trellis-check → commit")
    return 0


def cmd_check_push(root: Path) -> int:
    if os.environ.get("TRELLIS_SKIP_BRANCH_CHECK") == "1":
        print("[Trellis] Branch check skipped (TRELLIS_SKIP_BRANCH_CHECK=1)", file=sys.stderr)
        return 0

    branch = current_branch(root)
    if not branch or not is_feature_branch(branch):
        return 0

    task_dir = find_task_for_branch(root, branch)
    if task_dir is None:
        print(
            f"\n[Trellis] push blocked: branch '{branch}' has no bound Trellis task.\n"
            f"  Create one: pnpm trellis:new-feature \"<title>\" {branch}\n"
            f"  Emergency bypass: TRELLIS_SKIP_BRANCH_CHECK=1 git push\n",
            file=sys.stderr,
        )
        return 1

    data = json.loads((task_dir / "task.json").read_text(encoding="utf-8"))
    status = data.get("status", "planning")

    if status == "planning":
        print(
            f"\n[Trellis] push blocked: task still in planning phase.\n"
            f"  Complete Plan (prd.md + jsonl curation) and run:\n"
            f"    python3 ./.trellis/scripts/task.py start {task_dir.relative_to(root)}\n",
            file=sys.stderr,
        )
        return 1

    if not has_prd(task_dir):
        print(
            f"\n[Trellis] push blocked: {task_dir.relative_to(root)}/prd.md missing or too short.\n",
            file=sys.stderr,
        )
        return 1

    if not has_verified_marker(task_dir):
        print(
            f"\n[Trellis] push blocked: Verify phase not recorded.\n"
            f"  Run trellis-check, then: pnpm trellis:verify\n"
            f"  Or manually: touch {task_dir.relative_to(root)}/.verified\n"
            f"  Or emergency bypass: TRELLIS_SKIP_BRANCH_CHECK=1 git push\n",
            file=sys.stderr,
        )
        return 1

    return 0


def main() -> int:
    root = repo_root()
    mode = sys.argv[1] if len(sys.argv) > 1 else "check-push"
    if mode == "remind":
        return cmd_remind(root)
    if mode == "check-push":
        return cmd_check_push(root)
    print(f"Unknown mode: {mode}", file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
