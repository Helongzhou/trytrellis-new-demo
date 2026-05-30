---
name: grill-me
description: "Deep requirements interview before implementation. Resolves every branch of the decision tree and produces Trellis-ready specs (prd.md + research/). Use when the user says 'grill me', '深度规划', '帮我把需求问清楚', or starts Phase 1 Plan for a non-trivial feature."
---

# Grill Me — Trellis Plan Phase (Deep Interview)

Interview the user relentlessly until every decision branch is resolved and the output is **technically complete** enough for `trellis-implement` to execute without guessing.

**Trellis integration**: This skill **extends** (does not replace) Phase 1 in `.trellis/workflow.md`. Run it after `task.py create`, before `task.py start`.

---

## When to Use

| Scenario | Route |
|----------|-------|
| New feature, unclear scope | **grill-me** → then curate jsonl → `task.py start` |
| Small bugfix / one-liner | `trellis-brainstorm` or inline (user may say "跳过 trellis") |
| User says "grill me" / "深度规划" | **grill-me** |

---

## Step 0: Ensure Trellis Task Exists

```bash
python3 ./.trellis/scripts/task.py current --source
```

If no active task:

```bash
python3 ./.trellis/scripts/task.py create "grill-me: <short goal>" --slug <slug>
```

Bind the git branch when the developer creates it:

```bash
python3 ./.trellis/scripts/task.py set-branch <task-dir> <branch-name>
```

All artifacts go under `{TASK_DIR}/` — **not** a separate `docs/` tree.

---

## Principles

1. **One question at a time.** Wait for the answer.
2. **Recommend first.** Provide your recommended answer from codebase research; user confirms or corrects.
3. **Research before asking.** Read `.trellis/spec/`, existing modules, and dependencies instead of asking what code already shows.
4. **Walk the decision tree branch by branch** — do not skip ahead.
5. **Push back on vague answers** until each area below is covered.

---

## Phase 1 — Product Intent

Cover goals, user journeys, and success criteria before implementation.

Ask about non-happy-path flows:

- Operation fails partway through?
- Data empty or not yet ready?
- User lacks permissions?
- Background job still running when UI loads?
- Operation slower than expected?

---

## Phase 2 — Architecture & Integration Boundaries

Map every layer the feature touches. Output becomes `{TASK_DIR}/research/architecture.md`.

### 2a. Data layer (if DB touched)

- v1 scope boundaries — what is explicitly out of scope?
- New tables/columns?
- Complete repository/query surface (names, params, return types) for **all** consumers (API, jobs, admin).
- Bulk ops — transactional?
- JSON/JSONB patterns — document in task `research/` when DB is added

### 2b. Background jobs (if applicable)

- Jobs/workers/schedules involved?
- Data volume between steps — in-memory safe or DB-backed identifier?
- Third-party constraints: payload limits, rate limits, retries, idempotency.
- DB state while job running / complete / failed?

### 2c. Backend API (NestJS REST)

- New endpoints: HTTP method, URL, auth, full request/response schemas (nullable + arrays).
- Nest module layout: controller + service under `apps/backend/consult/src/<feature>/` or `apps/backend/mcn/src/<feature>/`.
- Shared types in `packages/contracts-consult/` or `packages/contracts-mcn/`.
- Global pipes, guards, interceptors if needed.

### 2d. Frontend data loading (Next.js 15)

- Which routes load data via `fetch` to Nest (`NEXT_PUBLIC_API_URL`)?
- Server Component vs Client Component split.
- Loading / error / empty / ready states — **all four** per view.

### 2e. Frontend components

- New vs modified pages under `apps/frontend/*/src/app/`.
- Component tree per page.
- Client components only when hooks/events required.

---

## Phase 3 — Operability

- Data lifecycle / cleanup / ownership
- Job timing, concurrency, retries, alerting
- Rate limiting on public or hot endpoints
- Monitoring: metrics/events for healthy vs anomalous behaviour
- Rollback path / feature flags

---

## Phase 4 — Spec Completeness Check

For each screen, widget, or API endpoint confirm:

- Complete field list (nullables, empty arrays, edge values)
- Empty / loading / error states specified
- Sort order and pagination defined
- Open decisions marked `[HITL]` — must not be guessed by implement agent

---

## Phase 5 — Coverage Mapping

Before ending, produce a table in `{TASK_DIR}/research/coverage-map.md`:

| Feature / Concern | Covered by (file or layer) |
|-------------------|----------------------------|
| ...               | ...                        |

Every row must have an owner. No gaps.

---

## Output Artifacts (write to `{TASK_DIR}/`)

| File | Content |
|------|---------|
| `prd.md` | Feature overview, user journey, scope boundary, acceptance criteria |
| `research/v1-user-journey.md` | Happy path + all non-happy-path flows |
| `research/v1-<area>.md` | Per-area specs: fields, states, component trees, `[HITL]` flags |
| `research/architecture.md` | Full integration map: layers, API contracts, data flow, framework patterns, lint constraints |
| `research/coverage-map.md` | Feature → owner mapping |

After artifacts are complete and user confirms:

1. Curate `implement.jsonl` + `check.jsonl` (Phase 1.3)
2. Run `python3 ./.trellis/scripts/task.py start <task-dir>`

---

## Stack Reference (this monorepo)

| Layer | Location | Spec |
|-------|----------|------|
| Consult web | `apps/frontend/consult/` | `.trellis/spec/consult/` |
| Consult API | `apps/backend/consult/` | `.trellis/spec/consult/` + `backend/` |
| MCN merchant | `apps/frontend/mcn-merchant/` | `.trellis/spec/mcn/` |
| MCN creator | `apps/frontend/mcn-creator/` | `.trellis/spec/mcn/` |
| MCN API | `apps/backend/mcn/` | `.trellis/spec/mcn/` + `backend/` |
| Contracts | `packages/contracts-consult` / `contracts-mcn` | product spec |
| Shared | `packages/database`, `auth`, `ai`, `compliance`, `utils` | `.trellis/spec/shared/` |

Discover packages:

```bash
python3 ./.trellis/scripts/get_context.py --mode packages
```
