# P1 Platform Improvements

## Goal

Harden the monorepo for a 6–7 person short-cycle team after P0 foundation.

## Scope (MVP)

1. **CI affected builds** — PR runs `turbo type-check test build --filter=...[origin/main]`; push main runs full.
2. **Turbo Remote Cache** — enable in `turbo.json`; document `TURBO_TOKEN` / `TURBO_TEAM` secrets.
3. **`packages/ui`** — extract `AiConfirmPanel` + `InvoiceManualForm`; refactor consult invoice demo.
4. **`packages/nest-common`** — `ApiExceptionFilter`, `configureNestApp()`, `JwtAuthGuard`; wire consult + mcn.
5. **Governance docs** — `docs/github-setup.md`, AI boundary spec, CODEOWNERS for new packages.

## Out of scope

- Real GitHub team names in CODEOWNERS (placeholders remain)
- Enabling branch protection on remote (documented only)

## Acceptance

- [x] `pnpm verify` and `pnpm build` pass
- [x] consult frontend uses `@trytrellis-demo/ui`
- [x] both backends call `configureNestApp()`
- [x] `pnpm ci:affected` script available locally
