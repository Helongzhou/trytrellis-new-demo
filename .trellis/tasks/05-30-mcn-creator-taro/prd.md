# MCN 达人端 Taro 跨端 v1

## 概述

将 `apps/frontend/mcn-creator` 从 Next.js **原地替换**为 **Taro 4** 工程，v1 交付 **微信小程序 + H5**，支持微信登录（小程序）与 Dev Login（H5 开发态），达人首页实现四态 UI。

**Plan 档位**：L（跨前后端 + DB 迁移 + 新框架接入）

## 背景

- 达人端需覆盖 **App + 小程序**；App 放 v2，v1 先小程序 + H5
- 商家端 `mcn-merchant` 保持 Next.js（PC/H5 管理后台）
- 当前达人端 Next 仅 health 探活页，替换成本低

## v1 范围（In Scope）

| # | 交付项 |
|---|--------|
| 1 | Taro 4 + React 18（达人端局部隔离）接入 monorepo |
| 2 | 编译目标：**weapp + h5**；CI 双端 build（不上传微信） |
| 3 | 后端 `backend/mcn` 新增达人登录 API + `GET /creator/me` |
| 4 | DB：`mcn.users` 扩展 `wechat_openid`，email/password 改 nullable |
| 5 | 小程序：真实微信登录（code → JWT） |
| 6 | H5 dev：`POST /creator/auth/dev`；H5 prod 展示「请使用微信小程序」 |
| 7 | 达人首页四态：loading / error / empty / ready（任务区静态空态） |
| 8 | 更新 `pnpm dev:mcn`、`readme`、MCN spec |

## v1 范围外（Out of Scope）

- iOS / Android App（Taro RN 或独立壳）→ **v2**
- H5 生产环境真实微信 OAuth / 手机号登录 → **v1.1**
- `GET /creator/tasks` 任务列表 API → **v2**
- `packages/ui` 复用 → 禁止；v1 用 Taro 内置组件
- NutUI / TDesign → v1 不引入
- 微信 CI 自动 upload、体验版二维码
- 手机号绑定、多 openid 合并、头像同步

## 用户旅程（摘要）

1. **小程序**：打开 → 登录页 → 授权 `wx.login` → 后端换 JWT → 首页（profile + 空任务）
2. **H5 dev**：打开 → Dev Login 按钮 → JWT → 首页
3. **H5 prod**：登录页提示使用小程序 `[HITL]` 小程序码素材

## 验收标准

- [ ] `pnpm --filter @trytrellis-demo/frontend-mcn-creator build:h5` 成功
- [ ] `pnpm --filter @trytrellis-demo/frontend-mcn-creator build:weapp` 成功
- [ ] `pnpm dev:mcn` 启动商家 Next + Taro H5 + mcn API
- [ ] 小程序开发者工具可完成登录并联调 `/creator/me`
- [ ] H5 dev 可 Dev Login 并联调 `/creator/me`
- [ ] 首页四态可手动/自动触发验证
- [ ] `pnpm verify` 通过（含新增 backend 测试）
- [ ] Drizzle migration 可执行

## 环境变量

### backend/mcn

```bash
JWT_SECRET=
WECHAT_MINI_APP_ID=
WECHAT_MINI_APP_SECRET=
```

### mcn-creator (Taro)

```bash
TARO_APP_API_URL=http://localhost:3011   # development
TARO_APP_API_URL=https://api.example.com # production [HITL]
```

## 开放决策 [HITL]

| ID | 事项 | 默认 |
|----|------|------|
| HITL-1 | H5 生产 API 域名 | 部署前填写 |
| HITL-2 | H5 prod 小程序码图片 URL | 占位组件，运营提供 |
| HITL-3 | PR base branch | `main`（若 P1 未合并可先合入 P1 栈） |

## 相关文档

- `research/architecture.md` — 集成架构
- `research/v1-user-journey.md` — 用户旅程与失败路径
- `research/v1-auth.md` — 登录 API 与 DB
- `research/v1-homepage.md` — 首页四态
- `research/coverage-map.md` — 特性归属
