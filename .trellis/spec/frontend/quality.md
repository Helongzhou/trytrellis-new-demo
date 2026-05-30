# Pre-commit Checklist (Frontend)

Complete before committing changes under `apps/frontend/*/`.

---

## Always (current repo)

- [ ] **`pnpm lint`** — 0 Biome errors
- [ ] **`pnpm type-check`** — 0 TypeScript errors
- [ ] **Server Components by default** — `'use client'` only when hooks/events needed
- [ ] **No `console.log`** in committed code
- [ ] **No `any`** or `@ts-expect-error` in new code
- [ ] **Workspace imports** — `@trytrellis-demo/*` for shared packages; `@/*` for app-local files
- [ ] **Types from API package** — import from `@trytrellis-demo/api`, do not redefine

---

## When Adding UI Components (future)

- [ ] Semantic HTML — `<button>` for actions, not `<div onClick>`
- [ ] `next/image` instead of `<img>`
- [ ] ARIA labels on interactive elements
- [ ] Props typed with explicit interfaces

See [components.md](./components.md).

---

## When Adding API Integration (future)

- [ ] `fetch` to Nest with loading + error states
- [ ] Types from product `contracts-*` package

---

## Quick Commands

```bash
pnpm lint
pnpm lint:fix
pnpm type-check
pnpm build          # catches production-only issues
```

Full verify before push (Trellis workflow):

```bash
pnpm lint && pnpm type-check
touch .trellis/tasks/<task-dir>/.verified
```

---

## Reference Files

| Pattern | File |
|---------|------|
| Server Component page | `apps/frontend/consult/src/app/page.tsx` |
| Root layout + metadata | `apps/frontend/consult/src/app/layout.tsx` |
| Workspace import | `import { APP_NAME } from "@trytrellis-demo/utils"` |
