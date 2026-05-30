# Frontend Guidelines Index

> Next.js 15 — `apps/frontend/*`

---

## Active Docs

| File | When to read |
|------|--------------|
| [directory-structure.md](./directory-structure.md) | Where files go |
| [api-integration.md](./api-integration.md) | Calling Nest REST |
| [components.md](./components.md) | Server / Client components |
| [type-safety.md](./type-safety.md) | Contracts imports |
| [quality.md](./quality.md) | Before commit |

Product-specific: [../consult/index.md](../consult/index.md), [../mcn/index.md](../mcn/index.md)

---

## Web Apps

| App | Path | API |
|-----|------|-----|
| 问诊 C 端 | `apps/frontend/consult` | `backend/consult` |
| MCN 商家 | `apps/frontend/mcn-merchant` | `backend/mcn` |
| MCN 达人 | `apps/frontend/mcn-creator` | `backend/mcn` |

---

## Core Rules

- Default **Server Components**
- Types from product **`contracts-*`** package
- **`fetch`** to Nest — no business logic in Next
