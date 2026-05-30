# Shared Development Guidelines

> These guidelines apply to all packages in the `@trytrellis-demo/*` workspace.

---

## Documentation Files

| File | Description | When to Read |
|------|-------------|--------------|
| [monorepo.md](./monorepo.md) | **Actual** workspace layout and scripts | Always — start here |
| [code-quality.md](./code-quality.md) | Mandatory quality rules | Always |
| [typescript.md](./typescript.md) | TypeScript + Zod patterns | Type decisions |
| [dependencies.md](./dependencies.md) | Target dependency versions | Adding deps |

---

## Before Every Commit

- [ ] `pnpm lint` — 0 errors
- [ ] `pnpm type-check` — 0 errors
- [ ] No `any`, no `!`, no `@ts-expect-error` in new code
- [ ] No `console.log`
- [ ] Trellis Verify: `touch .trellis/tasks/<task>/.verified` before push (feature branches)

---

**Language**: All documentation must be written in **English**.
