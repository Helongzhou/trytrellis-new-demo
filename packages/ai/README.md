# ai — AI 提供商抽象

可插拔的 AI 调用层，本地用 mock，生产接 **母公司 AI 网关**。

## 包名

`@trytrellis-demo/ai`

## 提供商

| `AI_PROVIDER` | 类 | 场景 |
|---------------|-----|------|
| `mock` | `MockAiProvider` | 本地开发（默认） |
| `parent-company` | `ParentCompanyAiProvider` | 生产，HTTP 调内部网关 |

## 用法

```typescript
import { createAiProviderFromEnv } from "@trytrellis-demo/ai";

const ai = createAiProviderFromEnv();
await ai.complete({ messages: [...], region: "CN" });
for await (const chunk of ai.stream({ messages: [...] })) { /* SSE */ }
```

## 环境变量（backend/consult）

```bash
AI_PROVIDER=mock
# AI_PROVIDER=parent-company
# AI_BASE_URL=https://ai.internal.example.com/v1
# AI_API_KEY=...
# AI_DEFAULT_MODEL=...
```

`ParentCompanyAiProvider` 默认按 **OpenAI 兼容** `/chat/completions`（含 SSE）实现；若母公司 API 不同，改 `src/parent-company.ts`。

## 测试

```bash
pnpm --filter @trytrellis-demo/ai test
```

## 规范

- `.trellis/spec/consult/ai.md`
