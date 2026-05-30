# frontend — Next.js 前端

三个独立 Next.js 应用，分别对应问诊 C 端与 MCN 双端门户。

## 应用列表

| 目录 | 包名 | 端口 | 对接 API |
|------|------|------|----------|
| [consult/](./consult/README.md) | `@trytrellis-demo/frontend-consult` | 3000 | backend/consult :3001 |
| [mcn-merchant/](./mcn-merchant/README.md) | `@trytrellis-demo/frontend-mcn-merchant` | 3010 | backend/mcn :3011 |
| [mcn-creator/](./mcn-creator/README.md) | `@trytrellis-demo/frontend-mcn-creator` | 3020 | backend/mcn :3011 |

## 通用约定

- 路由：`src/app/`（App Router）
- 类型：从对应产品的 `packages/contracts-*` 导入，**禁止**在前端重复定义 API 类型
- 环境变量：`NEXT_PUBLIC_API_URL` 指向对应后端（见各 app 的 `.env.example`）
- 默认优先 **Server Component** + `fetch`；需要交互再用 Client Component

## 本地开发

```bash
# 问诊
pnpm --filter @trytrellis-demo/frontend-consult dev

# MCN（通常与后端一起）
pnpm dev:mcn
```

## 规范

- `.trellis/spec/frontend/`
- 产品补充：`.trellis/spec/consult/` 或 `.trellis/spec/mcn/`
