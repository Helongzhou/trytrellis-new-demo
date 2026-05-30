#!/usr/bin/env python3
"""
Daily journal: append summaries, collect team digest, advisory compliance check.

Usage:
    python3 daily_journal.py append --summary "今日完成..."
    python3 daily_journal.py auto [--date YYYY-MM-DD] [--replace]
    python3 daily_journal.py log-commit
    python3 daily_journal.py session [--title "..."]
    python3 daily_journal.py collect [--date YYYY-MM-DD]
    python3 daily_journal.py check [--date YYYY-MM-DD] [--all]

Exit code for `check` is always 0 (warn only — does not block git/CI).
"""

from __future__ import annotations

import argparse
import re
import sys
from datetime import date, datetime
from pathlib import Path

from common.paths import (
    DIR_WORKFLOW,
    DIR_WORKSPACE,
    FILE_JOURNAL_PREFIX,
    get_active_journal_file,
    get_current_task,
    get_developer,
    get_repo_root,
    get_workspace_dir,
)
from common.git import run_git
from common.journal_auto import (
    append_runtime_commit_event,
    build_daily_summary_zh,
    build_session_content_zh,
    commits_on_date,
    trellis_tasks_summary,
    workspace_change_groups,
)

SESSION_HEADER = re.compile(r"^## (?:Session|会话) \d+[:：]", re.MULTILINE)
DAILY_SUMMARY_HEADER = re.compile(
    r"^## Daily Summary(?:\s+(\d{4}-\d{2}-\d{2}))?",
    re.MULTILINE,
)
BLOCK_HEADER = re.compile(
    r"^## (?:(?:Session|会话) \d+[:：]|Daily Summary(?:\s+\d{4}-\d{2}-\d{2})?).*",
    re.MULTILINE,
)
DATE_LINE = re.compile(r"^\*\*Date\*\*:\s*(\d{4}-\d{2}-\d{2})", re.MULTILINE)


def _today_str() -> str:
    return date.today().isoformat()


def _workspace_root(repo_root: Path) -> Path:
    return repo_root / DIR_WORKFLOW / DIR_WORKSPACE


def list_developers(repo_root: Path) -> list[str]:
    root = _workspace_root(repo_root)
    if not root.is_dir():
        return []
    names: list[str] = []
    for entry in sorted(root.iterdir()):
        if entry.is_dir() and not entry.name.startswith("."):
            names.append(entry.name)
    return names


def _journal_files(dev_dir: Path) -> list[Path]:
    files = list(dev_dir.glob(f"{FILE_JOURNAL_PREFIX}*.md"))
    files.sort(key=lambda p: int(re.search(r"(\d+)", p.stem).group(1)) if re.search(r"(\d+)", p.stem) else 0)
    return files


def _read_journals(dev_dir: Path) -> str:
    parts: list[str] = []
    for path in _journal_files(dev_dir):
        parts.append(path.read_text(encoding="utf-8"))
    return "\n".join(parts)


def _split_blocks(content: str) -> list[tuple[str, str]]:
    """Return (header_line, full_block) for Session/会话 and Daily Summary sections."""
    matches = list(BLOCK_HEADER.finditer(content))
    if not matches:
        return []

    blocks: list[tuple[str, str]] = []
    for i, match in enumerate(matches):
        start = match.start()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(content)
        header = match.group(0).strip()
        blocks.append((header, content[start:end].strip()))
    return blocks


def _block_date(block: str) -> str | None:
    header_match = DAILY_SUMMARY_HEADER.search(block)
    if header_match and header_match.group(1):
        return header_match.group(1)
    date_match = DATE_LINE.search(block)
    if date_match:
        return date_match.group(1)
    return None


def entries_for_date(dev_dir: Path, target_date: str) -> list[str]:
    content = _read_journals(dev_dir)
    return [
        block
        for _header, block in _split_blocks(content)
        if _block_date(block) == target_date
    ]


def has_journal_for_date(dev_dir: Path, target_date: str) -> bool:
    return len(entries_for_date(dev_dir, target_date)) > 0


def _remove_blocks_for_date(content: str, target_date: str) -> str:
    """Remove Daily Summary blocks matching target_date."""
    blocks = _split_blocks(content)
    if not blocks:
        return content

    kept: list[str] = []
    for _header, block in blocks:
        if block.startswith("## Daily Summary") and _block_date(block) == target_date:
            continue
        kept.append(block)

    if not kept:
        # Preserve journal header before first block
        first_match = BLOCK_HEADER.search(content)
        if first_match:
            return content[: first_match.start()].rstrip() + "\n"
        return content

    header_end = BLOCK_HEADER.search(content)
    prefix = content[: header_end.start()].rstrip() + "\n" if header_end else ""
    return prefix + "\n\n".join(kept) + "\n"


def cmd_auto(target_date: str, replace: bool) -> int:
    repo_root = get_repo_root()
    developer = get_developer(repo_root)
    if not developer:
        print(
            "Error: Developer not initialized. Run: "
            "python3 ./.trellis/scripts/init_developer.py <name>",
            file=sys.stderr,
        )
        return 1

    journal_file = get_active_journal_file(repo_root)
    if not journal_file:
        print("Error: No active journal file found", file=sys.stderr)
        return 1

    block = build_daily_summary_zh(repo_root, target_date, developer)

    if replace and journal_file.is_file():
        existing = journal_file.read_text(encoding="utf-8")
        journal_file.write_text(_remove_blocks_for_date(existing, target_date), encoding="utf-8")

    with journal_file.open("a", encoding="utf-8") as f:
        f.write("\n" + block.strip() + "\n")

    rel = journal_file.relative_to(repo_root)
    print(f"[OK] 自动日报已写入 {rel}（中文，含 Git + 工作区 + Trellis 任务）")
    print("  建议：git add .trellis/workspace && git commit -m \"chore: 更新 journal\"")
    return 0


def cmd_log_commit() -> int:
    """Post-commit hook: record latest commit to runtime buffer."""
    repo_root = get_repo_root()
    developer = get_developer(repo_root)
    if not developer:
        return 0

    rc, out, _ = run_git(["log", "-1", "--format=%h|%s"], cwd=repo_root)
    if rc != 0 or not out.strip():
        return 0

    parts = out.strip().split("|", 1)
    commit_hash = parts[0]
    message = parts[1] if len(parts) > 1 else ""
    today = _today_str()

    append_runtime_commit_event(repo_root, developer, today, commit_hash, message)
    print(f"[journal] 已记录提交 {commit_hash}", file=sys.stderr)
    return 0


def cmd_session(title: str | None) -> int:
    """Record a Chinese session block from today's git + workspace facts."""
    from add_session import (
        create_new_journal_file,
        get_current_session,
        get_latest_journal_info,
        update_index,
    )
    from common.config import get_max_journal_lines

    repo_root = get_repo_root()
    developer = get_developer(repo_root)
    if not developer:
        print("Error: Developer not initialized", file=sys.stderr)
        return 1

    dev_dir = get_workspace_dir(repo_root)
    if not dev_dir:
        print("Error: Workspace directory not found", file=sys.stderr)
        return 1

    today = _today_str()
    _, branch_out, _ = run_git(["branch", "--show-current"], cwd=repo_root)
    branch = branch_out.strip() or None

    tasks = trellis_tasks_summary(repo_root, today, developer)
    session_title = title or tasks.get("current_title") or "今日工作"
    commits = commits_on_date(repo_root, today)
    _, groups = workspace_change_groups(repo_root)

    bullets: list[str] = []
    if commits:
        bullets.append(f"提交 {len(commits)} 次")
    if groups:
        bullets.append(f"涉及 {sum(groups.values())} 个路径变更")
    summary = "；".join(bullets) if bullets else "（见下方 Git 与文件分布）"

    index_file = dev_dir / "index.md"
    journal_file, current_num, current_lines = get_latest_journal_info(dev_dir)
    current_session = get_current_session(index_file)
    new_session = current_session + 1
    max_lines = get_max_journal_lines(repo_root)

    session_content = build_session_content_zh(
        new_session,
        session_title,
        today,
        branch,
        tasks.get("current_title"),
        commits,
        groups,
        summary,
    )
    content_lines = len(session_content.splitlines())

    target_file = journal_file
    target_num = current_num
    if journal_file and current_lines + content_lines > max_lines:
        target_num = current_num + 1
        target_file = create_new_journal_file(dev_dir, target_num, developer, today, max_lines)

    if target_file:
        with target_file.open("a", encoding="utf-8") as f:
            f.write(session_content)

    commit_hashes = ",".join(c["hash"] for c in commits) if commits else "-"
    active_file = f"{FILE_JOURNAL_PREFIX}{target_num}.md"
    if not update_index(
        index_file,
        dev_dir,
        session_title,
        commit_hashes,
        new_session,
        active_file,
        today,
        branch,
    ):
        return 1

    print(f"[OK] 中文会话 {new_session} 已写入 {active_file}")
    return 0


def cmd_append(summary: str, blockers: str, tomorrow: str) -> int:
    repo_root = get_repo_root()
    ensure = get_developer(repo_root)
    if not ensure:
        print(
            "Error: Developer not initialized. Run: "
            "python3 ./.trellis/scripts/init_developer.py <name>",
            file=sys.stderr,
        )
        return 1

    journal_file = get_active_journal_file(repo_root)
    if not journal_file:
        print("Error: No active journal file found", file=sys.stderr)
        return 1

    today = _today_str()
    if has_journal_for_date(journal_file.parent, today):
        print(
            f"[WARN] Journal already has an entry for {today}. "
            "Appending another Daily Summary block.",
            file=sys.stderr,
        )

    block = f"""

## Daily Summary

**Date**: {today}

### 今日完成

{summary.strip()}

### 明日计划

{tomorrow.strip() or "（待填）"}

### 阻塞 / 风险

{blockers.strip() or "无"}
"""
    with journal_file.open("a", encoding="utf-8") as f:
        f.write(block)

    print(f"[OK] Daily summary appended to {journal_file.relative_to(repo_root)}")
    print("  Commit workspace changes when ready (add_session auto-commit or manual git).")
    return 0


def cmd_collect(target_date: str) -> int:
    repo_root = get_repo_root()
    workspace = _workspace_root(repo_root)
    out_dir = repo_root / DIR_WORKFLOW / "reports" / "daily" / target_date
    out_dir.mkdir(parents=True, exist_ok=True)

    developers = list_developers(repo_root)
    if not developers:
        print("[WARN] No developer workspaces found under .trellis/workspace/", file=sys.stderr)
        return 0

    summary_lines = [
        f"# 团队日报汇总 — {target_date}",
        "",
        f"> 自动生成于 {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        "",
    ]
    submitted: list[str] = []
    missing: list[str] = []

    for name in developers:
        dev_dir = workspace / name
        entries = entries_for_date(dev_dir, target_date)
        member_path = out_dir / f"{name}.md"

        if entries:
            submitted.append(name)
            body = "\n\n---\n\n".join(entries)
            member_path.write_text(
                f"# {name} — {target_date}\n\n{body}\n",
                encoding="utf-8",
            )
            summary_lines.append(f"## {name}")
            summary_lines.append("")
            # First paragraph of summary section if present
            excerpt = _excerpt(entry=entries[-1])
            summary_lines.append(excerpt)
            summary_lines.append("")
        else:
            missing.append(name)
            member_path.write_text(
                f"# {name} — {target_date}\n\n（当日无 journal 记录）\n",
                encoding="utf-8",
            )

    summary_lines.append("---")
    summary_lines.append("")
    summary_lines.append(f"**已提交**: {len(submitted)}/{len(developers)}")
    if submitted:
        summary_lines.append(f"- {', '.join(submitted)}")
    if missing:
        summary_lines.append("")
        summary_lines.append(f"**未提交**: {len(missing)}")
        summary_lines.append(f"- {', '.join(missing)}")

    (out_dir / "summary.md").write_text("\n".join(summary_lines) + "\n", encoding="utf-8")

    print(f"[OK] Daily digest written to {out_dir.relative_to(repo_root)}/")
    print(f"  Members: {len(submitted)} submitted, {len(missing)} missing")
    return 0


def _excerpt(entry: str, max_lines: int = 12) -> str:
    in_summary = False
    lines: list[str] = []
    for line in entry.splitlines():
        if line.strip() == "### 今日完成" or line.strip() == "### Summary":
            in_summary = True
            continue
        if in_summary and line.startswith("### "):
            break
        if in_summary and line.strip():
            lines.append(line.strip())
        if len(lines) >= max_lines:
            break
    if lines:
        return "\n".join(f"- {ln}" if not ln.startswith("-") else ln for ln in lines)
    # fallback: first few non-empty lines
    fallback = [ln.strip() for ln in entry.splitlines() if ln.strip()][:5]
    return "\n".join(f"- {ln}" for ln in fallback) or "（见成员文件）"


def cmd_check(target_date: str, check_all: bool, developer: str | None) -> int:
    repo_root = get_repo_root()
    workspace = _workspace_root(repo_root)

    if check_all:
        names = list_developers(repo_root)
        if not names:
            print("[journal-check] No workspace members found — skip.", file=sys.stderr)
            return 0
    else:
        dev = developer or get_developer(repo_root)
        if not dev:
            print(
                "[journal-check] Developer not initialized — skip personal check.",
                file=sys.stderr,
            )
            return 0
        names = [dev]

    missing: list[str] = []
    for name in names:
        dev_dir = workspace / name
        if not dev_dir.is_dir():
            missing.append(name)
            continue
        if not has_journal_for_date(dev_dir, target_date):
            missing.append(name)

    if missing:
        print(
            f"[journal-check] WARN: No journal entry dated {target_date} for: "
            + ", ".join(missing),
            file=sys.stderr,
        )
        print(
            "[journal-check] If you had task work or a blocker today, sync before leaving:",
            file=sys.stderr,
        )
        print(
            "  python3 ./.trellis/scripts/daily_journal.py auto --replace",
            file=sys.stderr,
        )
        print(
            "  python3 ./.trellis/scripts/daily_journal.py append --summary \"...\"",
            file=sys.stderr,
        )
        print(
            "[journal-check] Or use add_session.py after /trellis:finish-work.",
            file=sys.stderr,
        )
        print(
            "[journal-check] (No entry on pure Q&A / no-task days is OK — warn only, never blocks.)",
            file=sys.stderr,
        )
    else:
        checked = ", ".join(names)
        print(f"[journal-check] OK: journal updated for {target_date} ({checked})", file=sys.stderr)

    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Daily journal tools")
    sub = parser.add_subparsers(dest="command", required=True)

    p_append = sub.add_parser("append", help="Append Daily Summary to active journal")
    p_append.add_argument("--summary", required=True, help="今日完成（必填）")
    p_append.add_argument("--tomorrow", default="", help="明日计划")
    p_append.add_argument("--blockers", default="", help="阻塞 / 风险")

    p_auto = sub.add_parser("auto", help="Auto-generate Chinese Daily Summary from git/tasks")
    p_auto.add_argument("--date", default=_today_str(), help="YYYY-MM-DD (default: today)")
    p_auto.add_argument(
        "--replace",
        action="store_true",
        help="Replace existing Daily Summary for this date before writing",
    )

    p_log = sub.add_parser("log-commit", help="Post-commit: buffer latest commit (internal hook)")

    p_session = sub.add_parser("session", help="Write Chinese session block from git facts")
    p_session.add_argument("--title", default="", help="Session title (default: current task)")

    p_collect = sub.add_parser("collect", help="Aggregate all members' journals for a date")
    p_collect.add_argument("--date", default=_today_str(), help="YYYY-MM-DD (default: today)")

    p_check = sub.add_parser("check", help="Advisory check (never fails exit code)")
    p_check.add_argument("--date", default=_today_str(), help="YYYY-MM-DD (default: today)")
    p_check.add_argument(
        "--all",
        action="store_true",
        help="Check every member under workspace/ (CI)",
    )
    p_check.add_argument(
        "--developer",
        help="Check specific developer (default: current .developer)",
    )

    args = parser.parse_args()

    if args.command == "append":
        return cmd_append(args.summary, args.blockers, args.tomorrow)
    if args.command == "auto":
        return cmd_auto(args.date, args.replace)
    if args.command == "log-commit":
        return cmd_log_commit()
    if args.command == "session":
        return cmd_session(args.title or None)
    if args.command == "collect":
        return cmd_collect(args.date)
    if args.command == "check":
        return cmd_check(args.date, args.all, args.developer)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
