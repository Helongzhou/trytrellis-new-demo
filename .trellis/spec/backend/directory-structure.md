# Directory Structure (NestJS Backend)

> APIs: **`apps/backend/consult`** + **`apps/backend/mcn`**. Types in **`packages/contracts-*`**.

---

## Layout (per API app)

```
apps/backend/consult/          # or mcn/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── infrastructure/      # DB, auth, AI (consult only)
│   └── health/
│       ├── health.module.ts
│       ├── health.controller.ts
│       └── health.service.ts
```

---

## Adding a feature

1. Add Zod schema to the product's `packages/contracts-*/src/...`
2. `cd apps/backend/consult && pnpm exec nest g module users`
3. Register module in `app.module.ts`

---

## Rules

- **Never** import code from the other backend app
- **Never** put React/Next code here
- Return types from the matching **`contracts-*`** package
