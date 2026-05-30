"""
从 Git 提交、工作区变更与 Trellis 任务自动生成中文 journal 内容。
"""

from __future__ import annotations

import json
import re
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path

from .git import run_git
from .paths import DIR_WORKFLOW, get_current_task, get_developer, get_repo_root, get_tasks_dir
from .tasks import iter_active_tasks, load_task

RUNTIME_DAILY = ".runtime/daily"


def _date_bounds(target_date: str) -> tuple[str, str]:
    """Return git --since / --until for a calendar day (local)."""
    start = f"{target_date} 00:00:00"
    next_day = (date.fromisoformat(target_date) + timedelta(days=1)).isoformat()
    end = f"{next_day} 00:00:00"
    return start, end


def commits_on_date(repo_root: Path, target_date: str) -> list[dict[str, str]]:
    since, until = _date_bounds(target_date)
    rc, out, _ = run_git(
        [
            "log",
            f"--since={since}",
            f"--until={until}",
            "--format=%h|%s|%an|%ad",
            "--date=short",
        ],
        cwd=repo_root,
    )
    if rc != 0 or not out.strip():
        return []

    commits: list[dict[str, str]] = []
    for line in out.splitlines():
        parts = line.split("|", 3)
        if len(parts) >= 2:
            commits.append(
                {
                    "hash": parts[0],
                    "message": parts[1],
                    "author": parts[2] if len(parts) > 2 else "",
                    "date": parts[3] if len(parts) > 3 else target_date,
                }
            )
    return commits


def workspace_change_groups(repo_root: Path) -> tuple[list[str], Counter[str]]:
    """Return raw status lines and grouped counts by top-level area."""
    rc, out, _ = run_git(["status", "--porcelain"], cwd=repo_root)
    if rc != 0:
        return [], Counter()

    lines = [ln for ln in out.splitlines() if ln.strip()]
    groups: Counter[str] = Counter()

    # 展开到具体文件（含未跟踪目录内的文件），统计更准确
    rc_files, files_out, _ = run_git(
        ["ls-files", "-o", "-m", "--exclude-standard"],
        cwd=repo_root,
    )
    file_paths: list[str] = []
    if rc_files == 0 and files_out.strip():
        file_paths = [p.strip() for p in files_out.splitlines() if p.strip()]
    else:
        for line in lines:
            path = line[3:].strip()
            if " -> " in path:
                path = path.split(" -> ", 1)[1]
            file_paths.append(path)

    for path in file_paths:
        groups[_path_area(path)] += 1

    return lines, groups


def _path_area(path: str) -> str:
    parts = Path(path).parts
    if not parts:
        return "(根目录)"
    if parts[0] == "apps" and len(parts) >= 2:
        return f"apps/{parts[1]}"
    if parts[0] in ("packages", ".trellis", "docs", "scripts", ".github"):
        return parts[0] if len(parts) == 1 else f"{parts[0]}/{parts[1]}"
    return parts[0]


def trellis_tasks_summary(repo_root: Path, target_date: str, developer: str | None) -> dict:
    tasks_dir = get_tasks_dir(repo_root)
    active: list[str] = []
    completed_today: list[str] = []

    for t in iter_active_tasks(tasks_dir):
        line = f"[{t.status}] {t.title}（{t.dir_name}）"
        if developer and t.assignee and t.assignee != developer:
            continue
        active.append(line)

    archive_root = tasks_dir / "archive"
    if archive_root.is_dir():
        for task_json in archive_root.rglob("task.json"):
            data = json.loads(task_json.read_text(encoding="utf-8"))
            completed_at = data.get("completedAt") or data.get("completed_at")
            if completed_at != target_date:
                continue
            assignee = data.get("assignee", "")
            if developer and assignee and assignee != developer:
                continue
            title = data.get("title") or task_json.parent.name
            completed_today.append(f"[已完成] {title}（{task_json.parent.name}）")

    current = get_current_task(repo_root)
    current_title = None
    if current:
        ct = load_task(repo_root / current)
        if ct:
            current_title = ct.title

    return {
        "active": active,
        "completed_today": completed_today,
        "current_title": current_title,
        "current_path": current,
    }


def runtime_commit_events(repo_root: Path, developer: str, target_date: str) -> list[dict]:
    path = (
        repo_root
        / DIR_WORKFLOW
        / RUNTIME_DAILY
        / developer
        / f"{target_date}.jsonl"
    )
    if not path.is_file():
        return []
    events: list[dict] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            events.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return events


def append_runtime_commit_event(
    repo_root: Path,
    developer: str,
    target_date: str,
    commit_hash: str,
    message: str,
) -> None:
    path = (
        repo_root
        / DIR_WORKFLOW
        / RUNTIME_DAILY
        / developer
        / f"{target_date}.jsonl"
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    event = {
        "time": datetime.now().isoformat(timespec="seconds"),
        "hash": commit_hash,
        "message": message,
    }
    with path.open("a", encoding="utf-8") as f:
        f.write(json.dumps(event, ensure_ascii=False) + "\n")


def _format_commit_list(commits: list[dict[str, str]]) -> str:
    if not commits:
        return "（当日无 Git 提交）"
    lines = [f"- `{c['hash']}` {c['message']}" for c in commits]
    return "\n".join(lines)


def _format_group_table(groups: Counter[str]) -> str:
    if not groups:
        return "（工作区干净）"
    rows = sorted(groups.items(), key=lambda x: (-x[1], x[0]))
    lines = ["| 区域 | 变更路径数 |", "|------|------------|"]
    for area, count in rows:
        lines.append(f"| `{area}` | {count} |")
    return "\n".join(lines)


def _format_task_section(tasks: dict) -> str:
    parts: list[str] = []
    if tasks.get("current_title"):
        parts.append(f"- **当前任务**：{tasks['current_title']}")
    if tasks.get("completed_today"):
        parts.extend(f"- {x}" for x in tasks["completed_today"])
    if tasks.get("active"):
        parts.append("")
        parts.append("**进行中任务**：")
        parts.extend(f"- {x}" for x in tasks["active"])
    if not parts:
        return "（无 Trellis 任务记录；大段工作未建 task 时，journal 只能反映 Git/文件变更）"
    return "\n".join(parts)


def build_daily_summary_zh(
    repo_root: Path | None = None,
    target_date: str | None = None,
    developer: str | None = None,
) -> str:
    if repo_root is None:
        repo_root = get_repo_root()
    if target_date is None:
        target_date = date.today().isoformat()
    if developer is None:
        developer = get_developer(repo_root)

    _, branch_out, _ = run_git(["branch", "--show-current"], cwd=repo_root)
    branch = branch_out.strip() or "—"

    commits = commits_on_date(repo_root, target_date)
    status_lines, groups = workspace_change_groups(repo_root)
    tasks = trellis_tasks_summary(repo_root, target_date, developer)

    runtime_events = []
    if developer:
        runtime_events = runtime_commit_events(repo_root, developer, target_date)

    # 合并 runtime 与 git log（去重 hash）
    seen_hashes = {c["hash"] for c in commits}
    for ev in runtime_events:
        h = ev.get("hash", "")
        if h and h not in seen_hashes:
            commits.append({"hash": h, "message": ev.get("message", ""), "author": "", "date": target_date})
            seen_hashes.add(h)

    summary_bullets: list[str] = []
    if commits:
        summary_bullets.append(f"完成 {len(commits)} 次 Git 提交")
    if status_lines:
        summary_bullets.append(f"工作区有 {len(status_lines)} 处未提交变更")
    if tasks.get("completed_today"):
        summary_bullets.append(f"归档 {len(tasks['completed_today'])} 个 Trellis 任务")
    if tasks.get("current_title"):
        summary_bullets.append(f"当前任务：{tasks['current_title']}")
    if not summary_bullets:
        summary_bullets.append("（未检测到提交或文件变更；若今天在 Cursor 里做了大量工作，请先 commit 或手动补充摘要）")

    generated_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    return f"""## Daily Summary

**Date**: {target_date}
**分支**: `{branch}`
**生成**: 自动汇总（{generated_at}）

### 今日完成

{chr(10).join(f"- {b}" for b in summary_bullets)}

#### Git 提交

{_format_commit_list(commits)}

#### 工作区变更（未提交）

共 **{len(status_lines)}** 个路径：

{_format_group_table(groups)}

#### Trellis 任务

{_format_task_section(tasks)}

### 明日计划

（待填 — 可运行 `pnpm trellis:journal-append --summary "..."` 补充）

### 阻塞 / 风险

无
"""


def build_session_content_zh(
    session_num: int,
    title: str,
    target_date: str,
    branch: str | None,
    task_title: str | None,
    commits: list[dict[str, str]],
    groups: Counter[str],
    summary: str,
) -> str:
    commit_table = _format_commit_list(commits)
    file_section = _format_group_table(groups)

    return f"""

## 会话 {session_num}：{title}

**Date**: {target_date}
**任务**: {task_title or "—"}
**分支**: `{branch or "—"}`

### 摘要

{summary.strip()}

### 主要变更

{file_section}

### Git 提交

{commit_table}

### 状态

已完成
"""
