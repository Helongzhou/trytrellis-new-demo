# Database (PostgreSQL + Drizzle)

> Shared package: `packages/database` — one PostgreSQL, **schema-separated** by product.

---

## Layout

```
packages/database/
├── drizzle.config.ts
├── migrations/
└── src/
    ├── client.ts          # createDatabase(), pingDatabase()
    └── schemas/
        ├── consult/       # consult.* tables
        └── mcn/           # mcn.* tables
```

---

## Local setup

```bash
pnpm docker:db
cp apps/backend/consult/.env.example apps/backend/consult/.env
pnpm db:generate    # after schema changes
pnpm db:migrate
```

`DATABASE_URL=postgresql://postgres:postgres@localhost:5432/health_platform`

---

## Usage in Nest

```typescript
import { createDatabase, pingDatabase } from "@trytrellis-demo/database";
import { consultUsers } from "@trytrellis-demo/database/consult";
```

Inject via `InfrastructureModule` → `DATABASE` token.

---

## Rules

- Consult tables in `consult` schema; MCN in `mcn` schema
- Migrations only via `drizzle-kit` — no manual SQL in apps
- Both APIs share one DB connection string; apps must not cross-query the other product's tables
