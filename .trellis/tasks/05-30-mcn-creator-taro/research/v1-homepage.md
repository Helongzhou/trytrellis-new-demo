# v1 达人首页四态

## 页面：`pages/index/index`

### 状态机

```mermaid
stateDiagram-v2
  [*] --> Loading: 页面 onLoad
  Loading --> Error: /creator/me 失败(非401网络/5xx)
  Loading --> LoginRedirect: 401 / 无 token
  Loading --> Ready: /creator/me 200
  LoginRedirect --> [*]: redirectTo login
  Ready --> EmptyTask: 任务区 v1 恒为空
  EmptyTask --> Ready: 同页（静态区块）
  Error --> Loading: 用户点重试
```

> v1 无任务 API，`empty` 作为 ready 页内静态区块，非独立路由。

---

## 四态 UI 规格

### loading

- 全页居中 Loading 或骨架屏
- 触发：onLoad / onShow 且正在请求 `/creator/me`

### error

- 图标 + 错误文案（来自 API `message` 或默认「加载失败」）
- 按钮：「重试」→ 重新 fetch `/creator/me`
- 触发：网络错误、5xx、超时

### ready + empty（任务区）

**Header 区（ready）**

| 字段 | 来源 | 空值 |
|------|------|------|
| displayName | `/creator/me` | 显示「达人」 |
| role | 固定 creator | — |
| avatar | v1 占位图 | 默认灰色圆形 |

**任务区（empty 静态）**

- 文案：「暂无待接任务」
- 副文案：「请等待商家发布活动」
- 无 CTA 按钮（v2 接任务列表后再加）

---

## 登录页：`pages/login/index`

### 小程序

- 标题：「达人登录」
- 主按钮：「微信一键登录」→ `handleWechatLogin()`
- 底部：用户协议占位 [HITL]

### H5 development

- 主按钮：「Dev 达人登录」→ `POST /creator/auth/dev`
- 显示当前 `TARO_APP_API_URL`（小字 debug）

### H5 production

- 文案：「请使用微信小程序访问达人端」
- 小程序码占位图 [HITL]
- 无登录按钮

---

## 组件树

```
pages/index/index
├── LoadingView          (status=loading)
├── ErrorView            (status=error)
└── HomeView             (status=ready)
    ├── ProfileHeader
    └── EmptyTaskSection

pages/login/index
├── WechatLoginButton    (TARO_ENV=weapp)
├── DevLoginButton       (TARO_ENV=h5 && development)
└── MiniProgramGuide     (TARO_ENV=h5 && production)
```

---

## 跳转规则

| 条件 | 动作 |
|------|------|
| 无 token | `redirectTo` login |
| 登录成功 | `redirectTo` index |
| 401 on index | clear token → login |
| 已登录访问 login | `redirectTo` index |
