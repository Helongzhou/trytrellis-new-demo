# Monorepo Layout

> **Two products, one repo** — AI consultation + healthcare MCN

---

## `packages/` 是干什么的？

| 包 | 作用 | 谁在用 |
|----|------|--------|
| **`contracts-consult`** | 问诊 API 契约（**re-export** `@trytrellis-demo/shared`） | `frontend/consult`、`backend/consult` |
| **`contracts-mcn`** | MCN API 契约（re-export shared + MCN 专有类型） | `frontend/mcn-*`、`backend/mcn` |
| **`shared`** | ★ **Zod Schema 单源真理**（health、invoice、ExtractionResult 等） | contracts-*、backend、frontend |
| **`ui`** | 共享 React 组件（`AiConfirmPanel`、`InvoiceManualForm`） | 所有 frontend |
| **`nest-common`** | Nest 横切（ExceptionFilter、ValidationPipe、JwtAuthGuard） | backend/consult、backend/mcn |
| **`database`** | PostgreSQL + Drizzle，按 schema 分产品（`consult.*` / `mcn.*`） | 两个 API |
| **`auth`** | Argon2 密码 + JWT（jose），Nest/Next 共用 | 两个 API |
| **`ai`** | AI 提供商抽象（默认 mock，生产接母公司网关） | 主要 `backend/consult` |
| **`compliance`** | 问诊免责声明 + AI 审计日志 | 主要 `backend/consult` |
| **`utils`** | 跨产品常量（端口、产品名等） | 所有 apps |

**原则**：前后端共享的类型放 `contracts-*`；基础设施放上表；业务逻辑放 `apps/backend/*`；UI 放 `apps/frontend/*`。

---

## Apps

| Product | Frontend | Backend | Contracts |
|---------|----------|---------|-----------|
| Consult | `apps/frontend/consult` (:3000) | `apps/backend/consult` (:3001) | `packages/contracts-consult` |
| MCN | `apps/frontend/mcn-merchant` (:3010), `apps/frontend/mcn-creator` (:3020) | `apps/backend/mcn` (:3011) | `packages/contracts-mcn` |

---

## Dev Commands

| Command | Starts |
|---------|--------|
| `pnpm dev:consult` | frontend/consult + backend/consult |
| `pnpm dev:mcn` | frontend/mcn-merchant + frontend/mcn-creator + backend/mcn |
| `pnpm dev` | All 5 apps |

---

## Boundary Rules

1. `backend/consult` 与 `backend/mcn` **互不 import**
2. 共享代码只能通过 `packages/*`（contracts、database、auth、ai、compliance、utils）
3. 问诊 app 只用 `contracts-consult`，MCN 只用 `contracts-mcn`

---

## Ports

```typescript
// packages/utils/src/index.ts
PRODUCTS.consult  → web 3000, api 3001
PRODUCTS.mcn      → merchant 3010, creator 3020, api 3011
```
