# 架构集成图

## Monorepo 变更

```
apps/frontend/mcn-creator/     # Next.js → Taro 4（原地替换）
  config/                      # Taro 配置
  src/
    pages/login/
    pages/index/
    services/http.ts
    services/auth.ts
  project.config.json          # 微信小程序
  .env.development / .env.production

apps/backend/mcn/src/
  creator/                     # 新增模块
    creator.module.ts
    creator-auth.controller.ts
    creator-auth.service.ts
    creator-me.controller.ts
    wechat-mini.service.ts

packages/
  contracts-mcn/               # 新增 auth + me schemas
  database/                    # migration: users 表扩展
  utils/                       # 端口不变 (:3020)
```

**删除**：Next.js 相关文件（`next.config.ts`、`src/app/` 等）

**禁止引用**：`packages/ui`（React DOM）

**可引用**：`@trytrellis-demo/contracts-mcn`、`@trytrellis-demo/utils`

---

## 技术栈

| 层 | 选型 |
|----|------|
| 跨端框架 | Taro 4.x（Vite） |
| React | **18.3**（仅 mcn-creator；与全仓 React 19 隔离） |
| UI | Taro 内置 View/Text/Button |
| 样式 | Sass/SCSS modules |
| HTTP | `Taro.request` 封装 |
| 后端 | NestJS 11 + `@trytrellis-demo/auth` JWT |
| DB | Drizzle + PostgreSQL `mcn.users` |

---

## 数据流

```
┌─────────────┐   Taro.request    ┌──────────────┐   Drizzle    ┌────────────┐
│ mcn-creator │ ────────────────→ │ backend/mcn  │ ───────────→ │ mcn.users  │
│ weapp / h5  │  Bearer JWT       │ /creator/*   │              │            │
└─────────────┘                   └──────┬───────┘              └────────────┘
                                         │
                                         ▼
                                  微信 code2Session
                                  (WECHAT_MINI_*)
```

---

## API 契约（v1）

### POST /creator/auth/wechat

**Request**

```typescript
{ code: string }  // Taro.login() 返回
```

**Response 200**

```typescript
{ accessToken: string; expiresIn: number }
```

**Errors**: 400 invalid code, 503 wechat/config, 502 wechat api

### POST /creator/auth/dev

**Guard**: `NODE_ENV === 'development'` only, else 404

**Request**

```typescript
{ creatorId?: string }  // 可选，默认 dev creator uuid
```

**Response 200**: same as wechat

### GET /creator/me

**Auth**: Bearer JWT, `product=mcn`, `role=creator`

**Response 200**

```typescript
{
  id: string;
  displayName: string | null;
  role: "creator";
  createdAt: string;  // ISO8601
}
```

---

## DB Migration

`mcn.users` 变更：

| 列 | 变更 |
|----|------|
| `wechat_openid` | ADD varchar, UNIQUE, nullable |
| `email` | DROP NOT NULL |
| `password_hash` | DROP NOT NULL |

**应用层约束**：

- `role=merchant|admin` → 必须有 email + password_hash
- `role=creator` + 微信登录 → 必须有 wechat_openid

---

## 环境 / 网络

| 端 | API 基址 |
|----|---------|
| H5 dev | `http://localhost:3011` |
| weapp dev | 开发者工具「不校验合法域名」+ 可选内网穿透 |
| prod | `TARO_APP_API_URL` [HITL] + 微信合法域名配置 |

**CORS v1**：H5 dev 允许 `http://localhost:3020`

---

## Turbo / CI

```json
// mcn-creator package.json scripts
"dev": "taro build --type h5 --watch",
"dev:weapp": "taro build --type weapp --watch",
"build": "pnpm build:h5 && pnpm build:weapp",
"build:h5": "taro build --type h5",
"build:weapp": "taro build --type weapp",
"type-check": "tsc --noEmit"
```

**turbo.json**：`build` outputs 含 `dist/**`

**Root scripts**：

```json
"dev:mcn": "... merchant + mcn-creator + backend-mcn",
"dev:mcn:weapp": "pnpm --filter @trytrellis-demo/frontend-mcn-creator dev:weapp"
```

**PR CI**：affected 时跑 `build:h5` + `build:weapp`（不上传微信）

---

## Nest 模块布局

```
apps/backend/mcn/src/creator/
  creator.module.ts
  creator-auth.controller.ts    # POST wechat, POST dev
  creator-auth.service.ts
  creator-me.controller.ts        # GET me
  wechat-mini.service.ts          # code2Session HTTP client
```

注册到 `AppModule`。Dev auth 用 `ConfigService` 或 `process.env.NODE_ENV` guard。

---

## React 18 隔离

- `mcn-creator/package.json` 独立 `react@^18.3`、`react-dom@^18.3`
- 可选 `.npmrc` hoist 排除，避免 React 19 污染
- 其他 apps 保持 React 19

---

## Lint / 测试

| 层 | v1 测试 |
|----|---------|
| `contracts-mcn` | auth/me schema parse tests |
| `backend/mcn` | creator-auth.service unit tests (mock wechat) |
| `mcn-creator` | type-check only（Taro 单测 v1.1） |
