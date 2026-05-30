# frontend/mcn-creator — MCN 达人端

Next.js 应用，医疗 MCN 平台的 **达人/创作者** 门户（接单、内容、结算等）。

## 信息

| 项 | 值 |
|----|-----|
| 包名 | `@trytrellis-demo/frontend-mcn-creator` |
| 端口 | 3020 |
| 后端 | `apps/backend/mcn` (:3011) |
| 类型包 | `@trytrellis-demo/contracts-mcn` |

## 本地运行

```bash
cp .env.example .env.local
pnpm dev                     # 或在根目录 pnpm dev:mcn
```

## 目录

```
src/
  app/
  modules/       达人业务模块（按需添加）
```

## 开发注意

- 与 `mcn-merchant` 共用 backend/mcn，通过 JWT `role: creator` 区分
- 不要把商家端与达人端拆成两个 Nest 应用

## 相关规范

- `.trellis/spec/mcn/index.md`
