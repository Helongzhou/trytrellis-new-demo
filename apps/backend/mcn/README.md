# backend/mcn — MCN Nest API

NestJS REST API，**商家端 + 达人端共用**，通过 JWT 角色（merchant / creator / admin）区分。

## 信息

| 项 | 值 |
|----|-----|
| 包名 | `@trytrellis-demo/backend-mcn` |
| 端口 | 3011 |
| 类型包 | `@trytrellis-demo/contracts-mcn` |

## 本地运行

```bash
cp .env.example .env
pnpm dev                     # 或在根目录 pnpm dev:mcn
curl http://localhost:3011/health
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `PORT` | 默认 3011 |
| `DATABASE_URL` | PostgreSQL |
| `JWT_SECRET` | 鉴权 |

## 目录

```
src/
  infrastructure/    DATABASE、AUTH_CONFIG
  health/
  merchant/          商家模块（按需）
  creator/           达人模块（按需）
```

## RBAC

角色定义见 `packages/contracts-mcn` 的 `userRoleSchema`：`merchant` | `creator` | `admin`。

## 相关规范

- `.trellis/spec/backend/`
- `.trellis/spec/mcn/index.md`
