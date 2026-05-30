# Frontend Directory Structure

> Next.js apps live under **`apps/frontend/`**. Nest APIs under **`apps/backend/`**.

---

## Apps

| Product | Path | Port |
|---------|------|------|
| AI 问诊 C 端 | `apps/frontend/consult/` | 3000 |
| MCN 商家端 | `apps/frontend/mcn-merchant/` | 3010 |
| MCN 达人端 | `apps/frontend/mcn-creator/` | 3020 |

Example layout (`apps/frontend/consult/`):

```
apps/frontend/consult/
├── src/
│   ├── app/              # App Router (pages, layouts)
│   ├── components/       # Shared UI (when added)
│   ├── lib/              # Helpers (api-client, etc.)
│   └── modules/          # Feature folders + hooks
├── .env.local
└── package.json          # @trytrellis-demo/frontend-consult
```

---

## API calls

```typescript
// apps/frontend/consult/src/app/page.tsx
const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`);
```

Optional per-app helper: `apps/frontend/consult/src/lib/api-client.ts`

---

## Feature modules (when added)

```
apps/frontend/consult/src/
├── app/
└── modules/
    └── chat/
        ├── components/
        └── hooks/
```

---

## Rules

- **Never** import from `apps/backend/*` source — only HTTP + `packages/contracts-*`
- Types from `@trytrellis-demo/contracts-consult` or `contracts-mcn`
- One frontend folder per portal; MCN shares one `apps/backend/mcn`

---

## Env

| Frontend | `NEXT_PUBLIC_API_URL` |
|----------|------------------------|
| `consult` | `http://localhost:3001` |
| `mcn-merchant` / `mcn-creator` | `http://localhost:3011` |

Copy from each app's `.env.example`.
