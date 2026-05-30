# AI — 双抽象边界（必读）

问诊产品涉及 **两种 AI 能力**，对应两个包，禁止混用。

---

## 1. `packages/ai` — 对话 / 流式 Chat

| 用途 | 多轮问诊对话、SSE 流式回复 |
|------|---------------------------|
| 入口 | `createAiProviderFromEnv()` → `AI_PROVIDER` token |
| 方法 | `complete()` / `stream()` |
| 典型场景 | 用户与 AI 医生聊天 |

```typescript
import { createAiProviderFromEnv } from "@trytrellis-demo/ai";

const ai = createAiProviderFromEnv();
await ai.complete({ messages: [...], region: "CN" });
```

---

## 2. `TrellisService` — 结构化提取（TryTrellis）

| 用途 | OCR / 文档 → 结构化 JSON（发票、表单等） |
|------|------------------------------------------|
| 入口 | **唯一** `apps/backend/consult/src/ai/trellis.service.ts` |
| 方法 | `extractInvoice()` → `ExtractionResult<T>` |
| 典型场景 | 发票报销、证件识别 + **manual_form 降级** |

```typescript
// Controller 内
const result = await this.trellisService.extractInvoice({ rawContent });
return toExtractInvoiceResponse(result);
```

**禁止**：在 Controller / 业务 Service 中直接 `fetch` TryTrellis 或 OpenAI SDK。

---

## 选型对照

| 需求 | 使用 |
|------|------|
| 聊天、流式输出 | `packages/ai` |
| 结构化字段提取 + Zod 校验 + 降级表单 | `TrellisService` |
| REGION 双轨（CN / GLOBAL） | 两者均支持 `region` 或 `process.env.REGION` |

---

## Providers（packages/ai）

| `AI_PROVIDER` | Class | When |
|---------------|-------|------|
| `mock` | `MockAiProvider` | Local dev (default) |
| `parent-company` | `ParentCompanyAiProvider` | Production gateway |

## Env（backend/consult）

```bash
AI_PROVIDER=mock
INVOICE_EXTRACT_MOCK=success   # TrellisService 本地 mock
REGION=CN
JWT_SECRET=dev-change-me       # 启用 JwtAuthGuard
```

`ParentCompanyAiProvider` — OpenAI-compatible `/chat/completions`.  
`TrellisService` — `POST /v1/extract/invoice` + `trellis-invoice-spec.json`.

---

## Region routing

- **Chat**：请求级 `region: "CN" | "GLOBAL"` 传给母公司网关
- **提取**：`process.env.REGION` 在 `TrellisService` 构造时选择 Provider

---

## Frontend

- Chat UI → 消费 SSE / 对话 API
- 提取 UI → `@trytrellis-demo/ui` 的 `AiConfirmPanel` + `InvoiceManualForm`
- Schema → `@trytrellis-demo/shared` / `contracts-consult` re-export
