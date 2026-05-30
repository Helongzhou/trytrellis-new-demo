# database — PostgreSQL + Drizzle

共享数据库访问层。一个 PostgreSQL 实例，用 **schema** 隔离两个产品。

## 包名

`@trytrellis-demo/database`

## Schema 划分

| PostgreSQL schema | 表（当前） | 产品 |
|-------------------|-----------|------|
| `consult` | users, sessions, audit_logs | 问诊 |
| `mcn` | users（含 role 枚举） | MCN |

## 用法

```typescript
import { createDatabase, pingDatabase, consultUsers } from "@trytrellis-demo/database";
```

子路径导出（可选）：

- `@trytrellis-demo/database/consult`
- `@trytrellis-demo/database/mcn`

## 迁移

```bash
pnpm docker:db          # 根目录：启动 Postgres
pnpm db:generate        # schema 变更后生成 SQL
pnpm db:migrate         # 应用迁移
pnpm db:studio          # Drizzle Studio
```

默认连接串：`postgresql://postgres:postgres@localhost:5432/health_platform`

## 目录

```
src/
  client.ts           createDatabase(), pingDatabase()
  schemas/consult/
  schemas/mcn/
migrations/             drizzle-kit 生成
drizzle.config.ts
```

## 规范

- `.trellis/spec/backend/database.md`
