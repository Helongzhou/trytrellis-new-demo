# Pre-commit Checklist (Backend)

For `apps/backend/consult/` or `apps/backend/mcn/`.

- [ ] `pnpm lint` + `pnpm type-check`
- [ ] Controllers thin; logic in services
- [ ] Types from matching `contracts-consult` or `contracts-mcn`
- [ ] No `console.log`
- [ ] New module registered in `app.module.ts`

```bash
pnpm lint && pnpm type-check
```
