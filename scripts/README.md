# scripts — 辅助脚本

仓库级 shell / Python 辅助，**不是** 业务代码。

## Trellis 工作流

| 脚本 | 根命令 | 说明 |
|------|--------|------|
| [trellis/new-feature-branch.sh](./trellis/new-feature-branch.sh) | `pnpm trellis:new-feature` | 创建 feature 分支 + Trellis task + 绑定 branch |
| [trellis/verify.sh](./trellis/verify.sh) | `pnpm trellis:verify` | lint + type-check + test + 自动 `touch .verified` |

## Trellis 日报（Python）

| 脚本 | 根命令 | 说明 |
|------|--------|------|
| [.trellis/scripts/daily_journal.py](../.trellis/scripts/daily_journal.py) | `pnpm trellis:daily-collect` | 汇总全员 journal → `reports/daily/日期/` |
| 同上 `auto` | `pnpm trellis:journal-auto` | **中文自动日报**（Git + 未提交 + Trellis 任务） |
| 同上 `session` | `pnpm trellis:journal-session` | 中文会话块 + 更新 index.md |
| 同上 `append` | `pnpm trellis:journal-append --summary "..."` | 手动追加收工 Daily Summary |
| 同上 `check` | `pnpm trellis:journal-check` | 检查今日是否已同步（仅警告；无 task 日可跳过） |

## Trellis 核心（Python）

位于 `.trellis/scripts/`（由 Trellis init 生成）：

- `task.py` — 任务生命周期
- `enforce-branch-workflow.py` — pre-push / post-checkout
- `get_context.py` — 包与 spec 上下文

## 分支检查

```bash
pnpm trellis:branch-check remind      # 同 post-checkout
pnpm trellis:branch-check check-push  # 同 pre-push
```
