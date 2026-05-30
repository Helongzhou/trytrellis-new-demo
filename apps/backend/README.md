# backend — NestJS API

两个 NestJS 应用，按产品拆分；MCN 商家端与达人端 **共用** 一个 API。

## 应用列表

| 目录 | 包名 | 端口 | 产品 |
|------|------|------|------|
| [consult/](./consult/README.md) | `@trytrellis-demo/backend-consult` | 3001 | AI 问诊 |
| [mcn/](./mcn/README.md) | `@trytrellis-demo/backend-mcn` | 3011 | MCN 平台 |

## 通用约定

- 模块：`src/<feature>/`（controller + service + module）
- 类型：从 `packages/contracts-consult` 或 `contracts-mcn` 导入
- 响应格式：统一 `success` + `reason`（见 spec）
- 共享基础设施：通过 `src/infrastructure/infrastructure.module.ts` 注入 DB / Auth / AI 等

## 依赖的 packages

| 包 | consult | mcn |
|----|---------|-----|
| contracts-* | consult | mcn |
| database | ✓ | ✓ |
| auth | ✓ | ✓ |
| ai | ✓ | — |
| compliance | ✓ | — |

## 本地开发

```bash
pnpm --filter @trytrellis-demo/backend-consult dev
pnpm --filter @trytrellis-demo/backend-mcn dev
```

## 规范

- `.trellis/spec/backend/`
