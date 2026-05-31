# 健康平台 Monorepo

一个仓库、两个产品：**AI 医疗问诊** + **医疗 MCN 平台**。  
面向 6–7 人 Node 全栈团队，配合 **Trellis + grill-me** 做 Plan → Implement → Verify。

## 快速开始

```bash
pnpm install

# 产品 A：AI 问诊
pnpm dev:consult
# → http://localhost:3000
# → http://localhost:3001/health

# 产品 B：MCN 平台
pnpm dev:mcn
# → http://localhost:3010（商家 Next）
# → http://localhost:3020（达人 Taro H5）
# → http://localhost:3011（API）
# 达人小程序：pnpm dev:mcn:weapp → 微信开发者工具打开 dist/weapp

# 全部 5 个进程
pnpm dev
```

## 目录导航

| 路径 | 说明 |
|------|------|
| [apps/](./apps/README.md) | 可运行应用（Next.js + Taro + NestJS） |
| [packages/](./packages/README.md) | 共享库（类型、DB、鉴权、AI 等） |
| [docs/team-workflow.md](./docs/team-workflow.md) | 团队 AI 工程化 SOP（中文） |
| [.trellis/spec/](./.trellis/spec/README.md) | 编码规范（供 AI / 子 agent 注入） |
| [scripts/](./scripts/README.md) | Trellis 辅助脚本 |

## 结构概览

```
apps/
  frontend/     consult | mcn-merchant | mcn-creator
  backend/      consult | mcn
packages/
  contracts-*   API 类型（Zod）
  database      PostgreSQL + Drizzle
  auth / ai / compliance / utils
```

## 基础设施

```bash
pnpm docker:db       # 启动 PostgreSQL
pnpm db:migrate      # 执行迁移
```

## 质量门禁

```bash
pnpm verify              # lint + type-check + test
pnpm trellis:verify      # 同上 + 写入当前分支 task 的 .verified
```

CI：`.github/workflows/ci.yml`（PR 自动跑 lint / type-check / test / build）

## 每日 Journal（收工同步）

有 task 工作或阻塞时，在 `.trellis/workspace/<name>/journal-*.md` 追加当日摘要；详见 [docs/team-workflow.md](./docs/team-workflow.md#5-每日-journal收工同步)。

```bash
pnpm trellis:journal-auto       # 自动中文日报（推荐收工前）
pnpm trellis:journal-append --summary "..."
pnpm trellis:daily-collect    # 汇总全员日报
```

## 新功能

```bash
pnpm trellis:new-feature "问诊流式回复" feat/consult-streaming
pnpm trellis:new-feature "商家创建活动" feat/mcn-campaign
```

## 边界规则

- `backend/consult` 与 `backend/mcn` **禁止互相 import**
- 共享逻辑只放 `packages/*`
- 问诊用 `contracts-consult`，MCN 用 `contracts-mcn`
