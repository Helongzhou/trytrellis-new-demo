# contracts-mcn — MCN API 契约

MCN 产品（商家端 + 达人端 + 共用 API）的 Zod schema 与 TS 类型。

## 包名

`@trytrellis-demo/contracts-mcn`

## 谁在用

- `apps/frontend/mcn-merchant`
- `apps/frontend/mcn-creator`
- `apps/backend/mcn`

## 用法

```typescript
import {
  userRoleSchema,
  type HealthResponse,
  type UserRole,
} from "@trytrellis-demo/contracts-mcn";
```

## RBAC 类型

`userRoleSchema = z.enum(["merchant", "creator", "admin"])`

## 约定

- 与 contracts-consult 相同：类型唯一来源、响应含 success/reason
- 活动/任务等状态机类型在实现前应在 task `research/` 里设计
