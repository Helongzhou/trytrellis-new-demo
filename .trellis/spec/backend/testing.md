# Testing

> Vitest in `packages/auth`, `packages/ai`, `apps/backend/consult`.

---

## Run

```bash
pnpm test           # all packages with test script
pnpm verify         # lint + type-check + test
```

---

## Where to add tests

| Layer | Path | Priority |
|-------|------|----------|
| Shared packages | `packages/*/src/**/*.test.ts` | High — pure logic |
| Nest services | `apps/backend/*/src/**/*.test.ts` | High — use `@nestjs/testing` |
| HTTP e2e | supertest + SWC (later) | Medium — when DI tooling is wired |

---

## Rules

- New logic in `packages/*` → add unit test in same PR
- API contract changes → extend tests in product backend
- Bug fix → regression test required
