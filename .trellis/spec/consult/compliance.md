# Compliance (Consult)

> Shared package: `packages/compliance` — disclaimers + audit logging for AI consultation.

---

## Disclaimers

```typescript
import { getConsultDisclaimer } from "@trytrellis-demo/compliance";

const text = getConsultDisclaimer("CN"); // or "GLOBAL"
```

Show before first AI message and on session start.

---

## Audit log

Every AI turn must be recorded (`user_message`, `ai_response`, `disclaimer_shown`, etc.).

```typescript
import { createConsultAuditRecorder, NoopAuditRecorder } from "@trytrellis-demo/compliance";

const recorder = db ? createConsultAuditRecorder(db) : new NoopAuditRecorder();
await recorder.record({
  sessionId,
  userId,
  eventType: "ai_response",
  payload: { model, tokenCount },
});
```

Persisted to `consult.audit_logs` via Drizzle.

Inject via `InfrastructureModule` → `AUDIT_RECORDER` in `backend/consult`.
