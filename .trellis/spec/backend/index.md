# Backend Guidelines Index

> NestJS REST — `apps/backend/consult` + `apps/backend/mcn`

---

## Active Docs

| File | When to read |
|------|--------------|
| [nest-modules.md](./nest-modules.md) | New endpoints |
| [directory-structure.md](./directory-structure.md) | Module layout |
| [error-handling.md](./error-handling.md) | Response shape |
| [database.md](./database.md) | Drizzle + PostgreSQL |
| [authentication.md](./authentication.md) | JWT + passwords |
| [testing.md](./testing.md) | Vitest setup |
| [quality.md](./quality.md) | Before commit |
| [logging.md](./logging.md) | When adding logger |

Product-specific: [../consult/index.md](../consult/index.md), [../mcn/index.md](../mcn/index.md)

---

## Reference Files

| Pattern | Path |
|---------|------|
| Consult API bootstrap | `apps/backend/consult/src/main.ts` |
| MCN API bootstrap | `apps/backend/mcn/src/main.ts` |
| Controller / Service | `apps/backend/consult/src/health/` |
| Consult contract | `packages/contracts-consult/src/health.ts` |
| Infrastructure wiring | `apps/backend/consult/src/infrastructure/` |
| Database schemas | `packages/database/src/schemas/` |

---

## Core Rules

- Logic in **services**, not controllers
- Types from **`contracts-consult`** or **`contracts-mcn`** — never duplicate
- Every response: **`success` + `reason`**
