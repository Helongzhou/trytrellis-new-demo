# frontend/consult — AI 问诊 C 端

Next.js 应用，面向患者/用户的 AI 医疗问诊界面（国内 + 国际）。

## 信息

| 项 | 值 |
|----|-----|
| 包名 | `@trytrellis-demo/frontend-consult` |
| 端口 | 3000 |
| 后端 | `apps/backend/consult` (:3001) |
| 类型包 | `@trytrellis-demo/contracts-consult` |

## 本地运行

```bash
cp .env.example .env.local   # 可选，默认连 localhost:3001
pnpm dev                     # 或在根目录 pnpm dev:consult
```

## 目录

```
src/
  app/           页面与布局（App Router）
  lib/           API 辅助（按需添加）
  modules/       功能模块 + hooks（按需添加）
```

## 开发注意

- 从 `@trytrellis-demo/contracts-consult` 导入 API 类型
- 不要 import `apps/backend/consult` 源码
- 流式 AI 回复：后端 SSE/WebSocket + 前端 Client Component（见 `.trellis/spec/consult/`）

## 相关规范

- `.trellis/spec/frontend/`
- `.trellis/spec/consult/index.md`
