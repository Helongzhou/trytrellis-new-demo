# Shared UI components (React 19 + Zod forms)

跨前端复用的 **ExtractionResult** 相关 UI 与通用表单组件。

## 组件

| 组件 | 用途 |
|------|------|
| `AiConfirmPanel` | AI 提取成功后的确认面板 |
| `InvoiceManualForm` | 发票 manual_form 降级补录（同源 `InvoiceManualFormSchema`） |

## 使用

```tsx
import { AiConfirmPanel, InvoiceManualForm } from "@trytrellis-demo/ui";
```

依赖 `@trytrellis-demo/shared` 保证与后端 Schema 一致。
