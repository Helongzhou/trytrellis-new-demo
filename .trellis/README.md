# .trellis — AI 工程化配置

[Trellis](https://docs.trytrellis.app/) 任务系统、编码规范注入、Git hooks 的配置目录。

> **人读文档**见 [docs/team-workflow.md](../docs/team-workflow.md)；**AI 读规范**见 `spec/`。

## 目录

| 路径 | 作用 |
|------|------|
| [spec/](./spec/README.md) | 编码规范（按产品 / 层级），implement/check 子 agent 自动加载 |
| [tasks/](./tasks/) | 功能任务（prd、research、implement.jsonl、check.jsonl） |
| [workspace/](./workspace/) | 开发者 journal（`init_developer.py` 后生成） |
| [reports/daily/](./reports/daily/README.md) | 团队日报汇总（`daily_journal.py collect` 生成） |
| [scripts/](./scripts/) | task.py、hooks、daily_journal、上下文脚本 |
| [config.yaml](./config.yaml) | 注册的 workspace 包路径 |

## 常用命令

```bash
python3 ./.trellis/scripts/init_developer.py <name>
python3 ./.trellis/scripts/task.py create "标题" --slug xxx
python3 ./.trellis/scripts/task.py start .trellis/tasks/...
python3 ./.trellis/scripts/get_context.py --mode packages
pnpm trellis:new-feature "标题" feat/consult-xxx
pnpm trellis:verify
pnpm trellis:journal-append --summary "今日完成..."
pnpm trellis:daily-collect
```

## 工作流阶段

Plan → Implement → Verify → Commit → **Daily journal**（有 task 工作或阻塞时）→ Archive

详见 [workflow.md](./workflow.md) 与 [docs/team-workflow.md](../docs/team-workflow.md)。
