# contracts-consult — 问诊 API 契约

问诊产品前后端共享的 **Zod schema + TypeScript 类型**，保证 Next 与 Nest 类型一致。

## 包名

`@trytrellis-demo/contracts-consult`

## 谁在用

- `apps/frontend/consult`
- `apps/backend/consult`

## 用法

```typescript
import {
  healthResponseSchema,
  type HealthResponse,
} from "@trytrellis-demo/contracts-consult";
```

## 约定

- 每个 API 响应包含 `success` + `reason`
- 新增接口：先在此包加 schema，再实现 Nest controller 与 Next fetch
- **禁止** 在 apps 里重复定义相同类型

## 目录

```
src/
  health.ts      健康检查（示例）
  index.ts       统一导出
```
