# frontend/mcn-merchant — MCN 商家端

Next.js 应用，医疗 MCN 平台的 **商家/机构** 门户（活动、任务管理等）。

## 信息

| 项 | 值 |
|----|-----|
| 包名 | `@trytrellis-demo/frontend-mcn-merchant` |
| 端口 | 3010 |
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
  app/           页面与布局
  modules/       商家业务模块（按需添加）
```

## 开发注意

- 与 `mcn-creator` 共用 **同一个** backend/mcn，通过 JWT `role: merchant` 区分权限
- API 类型只用 `@trytrellis-demo/contracts-mcn`
- 四个 UI 状态：loading / error / empty / ready（grill-me 要求）

## 相关规范

- `.trellis/spec/mcn/index.md`
