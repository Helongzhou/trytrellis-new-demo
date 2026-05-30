# API Integration (Next.js → NestJS)

> Types from **`@trytrellis-demo/contracts-consult`** or **`contracts-mcn`**.

---

## Env

```bash
# apps/frontend/consult/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001

# apps/frontend/mcn-merchant/.env.local  (creator 同理)
NEXT_PUBLIC_API_URL=http://localhost:3011
```

---

## Server Component fetch

```typescript
import type { HealthResponse } from "@trytrellis-demo/contracts-consult";

const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`);
const health: HealthResponse = await res.json();
```

Reference: `apps/frontend/consult/src/app/page.tsx`

---

## Rules

- Import types from the **product's** contracts package
- Domain logic stays in Nest — Next only fetches and renders
