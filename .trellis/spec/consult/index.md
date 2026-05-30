# Consult Product Guidelines

> **Product**: AI medical consultation (domestic + international)  
> **Apps**: `apps/frontend/consult`, `apps/backend/consult`  
> **Contracts**: `@trytrellis-demo/contracts-consult`

---

## Scope

| In scope (consult) | Out of scope (use MCN apps) |
|--------------------|----------------------------|
| Patient chat / AI streaming | Merchant campaigns |
| Session history, disclaimers | Creator tasks, settlements |
| Multi-region model routing | Dual-portal RBAC (merchant/creator) |

---

## Key Paths

| Layer | Path |
|-------|------|
| C端 UI | `apps/frontend/consult/src/` |
| REST API | `apps/backend/consult/src/<module>/` |
| Shared types | `packages/contracts-consult/src/` |

---

## Cross-Layer Rules

1. All API responses: `success` + `reason` — see [../backend/error-handling.md](../backend/error-handling.md)
2. Frontend types from `@trytrellis-demo/contracts-consult` only
3. AI streaming: Nest SSE/WebSocket in `backend/consult`; Next renders stream in Client Component
4. **Compliance**: non-diagnosis disclaimers, audit log on every AI turn — see [compliance.md](./compliance.md)
5. **AI**: provider abstraction — see [ai.md](./ai.md)
6. **International**: region via env (`CN` / `GLOBAL`), not separate repos

---

## Trellis Tasks

When creating tasks for this product:

```bash
pnpm trellis:new-feature "<title>" feat/consult-<slug>
```

Curate `implement.jsonl` with:

- `.trellis/spec/consult/index.md`
- `.trellis/spec/backend/nest-modules.md`
- `.trellis/spec/frontend/api-integration.md`

---

## Reference

| Pattern | File |
|---------|------|
| Health check | `apps/backend/consult/src/health/` |
| Web → API fetch | `apps/frontend/consult/src/app/page.tsx` |
| Ports | `packages/utils/src/index.ts` → `PRODUCTS.consult` |
