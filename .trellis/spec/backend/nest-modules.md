# NestJS Module Patterns

> Controllers + services under `apps/backend/consult/` or `apps/backend/mcn/`.

Reference: `apps/backend/consult/src/health/`

---

## Controller (thin)

```typescript
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  getHealth(): HealthResponse {
    return this.healthService.check();
  }
}
```

Types from `@trytrellis-demo/contracts-consult` (or `contracts-mcn`).

---

## Service (business logic)

All logic here — not in the controller.

---

## CLI

```bash
cd apps/backend/consult && pnpm exec nest g module users
```

---

## Validation (when adding POST)

Add `ValidationPipe` in `main.ts` + `class-validator` DTOs mirroring Zod schemas in contracts.
