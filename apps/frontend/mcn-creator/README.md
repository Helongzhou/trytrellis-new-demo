# frontend/mcn-creator — MCN 达人端（Taro）

**Taro 4** 跨端应用：v1 交付 **微信小程序 + H5**，共用 `backend/mcn` API。

## 信息

| 项 | 值 |
|----|-----|
| 包名 | `@trytrellis-demo/frontend-mcn-creator` |
| H5 端口 | 3020 |
| 后端 | `apps/backend/mcn` (:3011) |
| 类型包 | `@trytrellis-demo/contracts-mcn` |

## 本地运行

```bash
# H5 开发（默认）
pnpm --filter @trytrellis-demo/frontend-mcn-creator dev
# 或根目录
pnpm dev:mcn

# 微信小程序
pnpm dev:mcn:weapp
# 微信开发者工具打开 apps/frontend/mcn-creator/dist/weapp
```

## 构建

```bash
pnpm --filter @trytrellis-demo/frontend-mcn-creator build:h5
pnpm --filter @trytrellis-demo/frontend-mcn-creator build:weapp
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `TARO_APP_API_URL` | 后端 API 基址（默认 `http://localhost:3011`） |

## 目录

```
src/
  pages/index/     达人首页（四态）
  pages/login/     登录（微信 / H5 dev）
  services/        http + auth
config/            Taro 配置
```

## 注意

- React **18.3**（与全仓 React 19 隔离）
- **禁止**引用 `@trytrellis-demo/ui`（DOM 组件）
- 小程序登录需 backend `WECHAT_*` 或 `WECHAT_MOCK=success`

## 规范

- `.trellis/spec/mcn/index.md`
