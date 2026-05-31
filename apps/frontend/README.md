# frontend — 前端应用

问诊 C 端与 MCN 双端门户：consult / mcn-merchant 为 **Next.js 15**，mcn-creator 为 **Taro 4**（微信小程序 + H5）。

## 应用列表

| 目录 | 包名 | 栈 | 端口 | 对接 API |
|------|------|-----|------|----------|
| [consult/](./consult/README.md) | `@trytrellis-demo/frontend-consult` | Next.js | 3000 | backend/consult :3001 |
| [mcn-merchant/](./mcn-merchant/README.md) | `@trytrellis-demo/frontend-mcn-merchant` | Next.js | 3010 | backend/mcn :3011 |
| [mcn-creator/](./mcn-creator/README.md) | `@trytrellis-demo/frontend-mcn-creator` | Taro 4 | 3020 (H5) | backend/mcn :3011 |

## 通用约定

- **Next.js**：路由 `src/app/`（App Router）；环境变量 `NEXT_PUBLIC_API_URL`
- **Taro**：页面 `src/pages/`；环境变量 `TARO_APP_API_URL`（见 `config/index.ts`）
- 类型：从对应产品的 `packages/contracts-*` 导入，**禁止**在前端重复定义 API 类型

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
