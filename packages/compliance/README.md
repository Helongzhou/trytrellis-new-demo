# compliance — 问诊合规

AI 问诊场景的 **免责声明** 与 **审计日志**，主要供 `backend/consult` 使用。

## 包名

`@trytrellis-demo/compliance`

## 功能

### 免责声明

```typescript
import { getConsultDisclaimer } from "@trytrellis-demo/compliance";
getConsultDisclaimer("CN");    // 中文
getConsultDisclaimer("GLOBAL"); // 英文
```

会话开始前、首次 AI 回复前应展示。

### 审计日志

```typescript
import { createConsultAuditRecorder } from "@trytrellis-demo/compliance";

await recorder.record({
  sessionId,
  userId,
  eventType: "ai_response",
  payload: { model: "..." },
});
```

写入 `consult.audit_logs`（需 `DATABASE_URL`）。

## 事件类型

`session_started` · `user_message` · `ai_response` · `disclaimer_shown`

## 规范

- `.trellis/spec/consult/compliance.md`
