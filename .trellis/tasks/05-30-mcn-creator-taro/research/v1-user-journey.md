# v1 用户旅程

## Happy Path

### 微信小程序

```mermaid
sequenceDiagram
  participant U as 达人
  participant MP as Taro 小程序
  participant API as backend/mcn
  participant WX as 微信 code2Session

  U->>MP: 打开小程序
  MP->>MP: 读 storage token
  alt 无 token
    MP->>U: 展示登录页
    U->>MP: 点击登录
    MP->>MP: Taro.login() → code
    MP->>API: POST /creator/auth/wechat { code }
    API->>WX: code2Session
    WX-->>API: openid
    API->>API: upsert mcn.users (role=creator)
    API-->>MP: { accessToken, expiresIn }
    MP->>MP: setStorage token
  end
  MP->>API: GET /creator/me (Bearer)
  API-->>MP: { id, displayName, role }
  MP->>U: 首页 ready（profile + 空任务区）
```

### H5 开发态

1. 打开 `http://localhost:3020`
2. 登录页 → 点击「Dev 达人登录」
3. `POST /creator/auth/dev` → JWT
4. 跳转首页，流程同小程序 ready 态

---

## Non-Happy Paths

| # | 场景 | 端 | 行为 |
|---|------|-----|------|
| 1 | 用户拒绝 wx.login | 小程序 | Toast「需要授权才能登录」；留登录页 |
| 2 | wx.login 失败 | 小程序 | Toast「微信登录失败」+ 重试 |
| 3 | code 无效/过期 (400) | 小程序 | Toast「登录已过期，请重试」 |
| 4 | code2Session 失败 | 小程序 | Toast「服务暂不可用」；服务端 log errcode |
| 5 | 网络超时/离线 | 双端 | Toast「网络异常」+ 重试 |
| 6 | /creator/me 401 | 双端 | 清 token → 跳登录页 |
| 7 | JWT_SECRET 未配置 | 双端 dev | 503「后端鉴权未配置」 |
| 8 | WECHAT_* 未配置 | 小程序 dev | 503「微信 AppId 未配置」 |
| 9 | H5 生产访问 | H5 | 无 Dev Login；文案「请使用微信小程序」+ 码占位 [HITL] |
| 10 | Dev auth 非 development | H5 | `POST /creator/auth/dev` 返回 404 |

---

## 页面清单

| 路由 | 文件 | 说明 |
|------|------|------|
| `/pages/login/index` | 登录 | 小程序授权 / H5 dev 按钮 |
| `/pages/index/index` | 首页 | 四态 + profile + 空任务 |
