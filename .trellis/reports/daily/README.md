# 团队日报汇总（按日期）

由 `daily_journal.py collect` 自动生成，**可提交到 Git** 供团队查阅。

## 目录结构

```
reports/daily/
  YYYY-MM-DD/
    summary.md       # 全员汇总
    {developer}.md   # 各成员当日 journal 摘录
```

## 生成

```bash
# 汇总今日（建议 cron 每日 18:00 或 23:00）
pnpm trellis:daily-collect

# 指定日期
python3 ./.trellis/scripts/daily_journal.py collect --date 2026-05-30
```

## 数据来源

各成员在 `.trellis/workspace/<name>/journal-*.md` 中当日条目（有 task 工作或阻塞时建议写入；纯 Q&A 日可跳过）：

- `## Daily Summary` + `**Date**: YYYY-MM-DD`
- 或 `add_session.py` 写入的 `## Session N:`（含相同 Date 行）

## 定时任务示例（macOS / Linux）

```cron
0 18 * * 1-5 cd /path/to/repo && pnpm trellis:daily-collect >> /tmp/trellis-daily.log 2>&1
```
