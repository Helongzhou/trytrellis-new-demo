# apps — 可运行应用

所有面向用户或对外提供 HTTP 服务的代码都在这里，按 **前端 / 后端** 分层。

## 结构

```
apps/
├── frontend/
│   ├── consult/       问诊 C 端（Next.js）     :3000
│   ├── mcn-merchant/  MCN 商家端（Next.js）   :3010
│   └── mcn-creator/   MCN 达人端（Taro 4）    :3020
└── backend/           NestJS 11
    ├── consult/       问诊 API           :3001
    └── mcn/           MCN API（双端共用） :3011
```

## 命名约定

- **不用** `web-` / `api-` 前缀；层级由 `frontend/`、`backend/` 表达
- npm 包名：`@trytrellis-demo/frontend-*`、`@trytrellis-demo/backend-*`

## 启动命令

| 命令 | 启动 |
|------|------|
| `pnpm dev:consult` | frontend/consult + backend/consult |
| `pnpm dev:mcn` | MCN 商家 Next + 达人 Taro H5 + backend/mcn |
| `pnpm dev:mcn:weapp` | 达人微信小程序 watch（独立） |
| `pnpm dev` | 全部 5 个 app |

## 边界

- 前端 **只能** 通过 HTTP + `packages/contracts-*` 访问后端，禁止 import `apps/backend/*` 源码
- 两个后端 app **禁止** 互相 import；共享放 `packages/*`

## 子目录说明

- [frontend/README.md](./frontend/README.md)
- [backend/README.md](./backend/README.md)
