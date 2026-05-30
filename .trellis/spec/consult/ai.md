# AI Provider Abstraction

> Shared package: `packages/ai` — pluggable providers; **parent company gateway** is the production target.

---

## Providers

| `AI_PROVIDER` | Class | When |
|---------------|-------|------|
| `mock` | `MockAiProvider` | Local dev (default) |
| `parent-company` | `ParentCompanyAiProvider` | Production — HTTP to internal AI gateway |

---

## Env (backend/consult)

```bash
AI_PROVIDER=mock
# AI_PROVIDER=parent-company
# AI_BASE_URL=https://ai.internal.example.com/v1
# AI_API_KEY=
# AI_DEFAULT_MODEL=
# AI_TIMEOUT_MS=60000
```

`ParentCompanyAiProvider` assumes an **OpenAI-compatible** `/chat/completions` API (streaming SSE). Adjust `packages/ai/src/parent-company.ts` when the real parent API spec is known.

---

## Usage

```typescript
import { createAiProviderFromEnv } from "@trytrellis-demo/ai";

const ai = createAiProviderFromEnv();
const result = await ai.complete({
  messages: [{ role: "user", content: "..." }],
  region: "CN",
});

for await (const chunk of ai.stream({ messages, region: "CN" })) {
  // SSE to client
}
```

Inject via `InfrastructureModule` → `AI_PROVIDER` token in `backend/consult` only.

---

## Region routing

Pass `region: "CN" | "GLOBAL"` on requests — forwarded to parent gateway; model selection lives in the gateway or via `AI_DEFAULT_MODEL`.
