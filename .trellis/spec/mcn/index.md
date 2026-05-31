# MCN Product Guidelines

> **Product**: Healthcare MCN platform (merchant + creator portals)  
> **Apps**: `apps/frontend/mcn-merchant`, `apps/frontend/mcn-creator`, `apps/backend/mcn`  
> **Contracts**: `@trytrellis-demo/contracts-mcn`

---

## Scope

| In scope (MCN) | Out of scope (use consult apps) |
|----------------|--------------------------------|
| Merchant campaigns, creator tasks | Patient AI consultation chat |
| RBAC: `merchant` \| `creator` \| `admin` | Medical AI disclaimers flow |
| Settlement, content review (future) | Consult session memory |

---

## Key Paths

| Layer | Path |
|-------|------|
| 商家端 | `apps/frontend/mcn-merchant/src/` |
| 达人端（Taro 4 · weapp + H5） | `apps/frontend/mcn-creator/src/` |
| Shared API | `apps/backend/mcn/src/<module>/` |
| Shared types | `packages/contracts-mcn/src/` |

Both frontends call **one** Nest API (`backend/mcn`). Differentiate by auth role, not separate backends.

---

## RBAC Model

```typescript
// packages/contracts-mcn/src/health.ts
userRoleSchema = z.enum(["merchant", "creator", "admin"]);
```

- Merchant routes: `/merchant/*` modules
- Creator routes: `/creator/*` modules
- Shared read models in `/shared/*` if needed

---

## Cross-Layer Rules

1. One `backend/mcn` — do not split merchant/creator into two Nest apps
2. Types from `@trytrellis-demo/contracts-mcn` only
3. State machines (campaign, task) must be documented in task `research/architecture.md` before implement
4. grill-me must define all four UI states: loading / error / empty / ready — per portal

---

## Trellis Tasks

```bash
pnpm trellis:new-feature "<title>" feat/mcn-<slug>
```

Curate `implement.jsonl` with:

- `.trellis/spec/mcn/index.md`
- `.trellis/spec/backend/nest-modules.md`
- `.trellis/spec/frontend/api-integration.md`

---

## Reference

| Pattern | File |
|---------|------|
| Merchant UI | `apps/frontend/mcn-merchant/src/app/page.tsx` |
| Creator UI | `apps/frontend/mcn-creator/src/pages/` |
| Shared API | `apps/backend/mcn/src/health/` |
| Role enum | `packages/contracts-mcn/src/health.ts` |
| Ports | `packages/utils/src/index.ts` → `PRODUCTS.mcn` |
