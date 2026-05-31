# Coverage Map

| Feature / Concern | Owner (file / layer) |
|-------------------|----------------------|
| Taro 工程脚手架 | `apps/frontend/mcn-creator/` |
| Taro 配置 weapp+h5 | `apps/frontend/mcn-creator/config/` |
| 微信 project.config | `apps/frontend/mcn-creator/project.config.json` |
| HTTP + 401 拦截 | `apps/frontend/mcn-creator/src/services/http.ts` |
| 微信登录 UI | `apps/frontend/mcn-creator/src/pages/login/` |
| H5 Dev Login UI | `apps/frontend/mcn-creator/src/pages/login/` |
| 首页四态 UI | `apps/frontend/mcn-creator/src/pages/index/` |
| POST /creator/auth/wechat | `apps/backend/mcn/src/creator/creator-auth.controller.ts` |
| POST /creator/auth/dev | `apps/backend/mcn/src/creator/creator-auth.controller.ts` |
| GET /creator/me | `apps/backend/mcn/src/creator/creator-me.controller.ts` |
| code2Session 客户端 | `apps/backend/mcn/src/creator/wechat-mini.service.ts` |
| JWT 签发/校验 | `packages/auth` + `@trytrellis-demo/nest-common` JwtAuthGuard |
| Auth/Me Zod 类型 | `packages/contracts-mcn/src/creator-auth.ts` |
| users 表 migration | `packages/database/migrations/` |
| users schema 更新 | `packages/database/src/schemas/mcn/index.ts` |
| dev:mcn 脚本 | 根 `package.json` |
| CI weapp+h5 build | `.github/workflows/ci.yml` + `turbo.json` |
| MCN 产品 spec 更新 | `.trellis/spec/mcn/index.md` |
| 端口常量 | `packages/utils` (不变 3020) |
| CORS H5 dev | `apps/backend/mcn/src/main.ts` |
| 错误 Toast 文案 | `research/v1-user-journey.md` + login/home pages |
| [HITL] H5 prod 域名 | 部署文档 / `.env.production` |
| [HITL] 小程序码素材 | login page 占位 |
| App RN v2 | Out of scope |
| 任务列表 v2 | Out of scope |

**Gap check**: 无未分配项。
