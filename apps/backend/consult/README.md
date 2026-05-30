# backend/consult — 问诊 Nest API

NestJS REST API，负责 AI 问诊会话、用户、合规审计等。

## 信息

| 项 | 值 |
|----|-----|
| 包名 | `@trytrellis-demo/backend-consult` |
| 端口 | 3001 |
| 类型包 | `@trytrellis-demo/contracts-consult` |

## 本地运行

```bash
cp .env.example .env
pnpm dev                     # 或在根目录 pnpm dev:consult
curl http://localhost:3001/health
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `PORT` | 默认 3001 |
| `DATABASE_URL` | PostgreSQL（可选，无则 health 显示 skipped） |
| `JWT_SECRET` | 鉴权（可选，未设则 AUTH_CONFIG 为 null） |
| `AI_PROVIDER` | `mock`（默认）或 `parent-company` |
| `AI_BASE_URL` / `AI_API_KEY` | 接母公司 AI 网关时使用 |

## 目录

```
src/
  infrastructure/    全局 DI：DATABASE、AI_PROVIDER、AUDIT_RECORDER、AUTH_CONFIG
  health/            健康检查（示例模块）
  <feature>/         新业务按 Nest module 添加
```

## 依赖 packages

`database` · `auth` · `ai` · `compliance` · `contracts-consult` · `utils`

## 测试

```bash
pnpm test    # HealthService 单元测试
```

## 相关规范

- `.trellis/spec/backend/`
- `.trellis/spec/consult/`（AI、合规）
