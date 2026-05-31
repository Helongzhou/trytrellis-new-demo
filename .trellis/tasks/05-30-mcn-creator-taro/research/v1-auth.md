# v1 登录与鉴权规格

## 端策略

| 端 | v1 登录方式 |
|----|------------|
| 微信小程序 | `Taro.login()` → `POST /creator/auth/wechat` |
| H5 development | `POST /creator/auth/dev` |
| H5 production | 无登录；展示引导使用小程序 [HITL] |

---

## JWT Payload

```typescript
{
  sub: string;       // mcn.users.id
  email: string;     // 微信达人可为 "" 或占位
  product: "mcn";
  role: "creator";
}
```

使用 `@trytrellis-demo/auth` 的 `signAccessToken` / `verifyAccessToken`。

---

## 微信 code2Session

**请求**（服务端）：

```
GET https://api.weixin.qq.com/sns/jscode2session
  ?appid={WECHAT_MINI_APP_ID}
  &secret={WECHAT_MINI_APP_SECRET}
  &js_code={code}
  &grant_type=authorization_code
```

**成功**：`{ openid, session_key, unionid? }` — v1 仅持久化 `openid`

**失败**：映射为 502 + log；不暴露微信 errcode 给客户端

---

## Upsert 逻辑

```typescript
// 伪代码
const { openid } = await wechat.code2Session(code);
let user = await db.findByOpenid(openid);
if (!user) {
  user = await db.insert({
    wechatOpenid: openid,
    role: "creator",
    displayName: "达人",
    email: null,
    passwordHash: null,
  });
}
return signAccessToken({ sub: user.id, email: user.email ?? "", product: "mcn", role: "creator" });
```

---

## Token 存储（Taro）

```typescript
Taro.setStorageSync("accessToken", token);
Taro.getStorageSync("accessToken");
Taro.removeStorageSync("accessToken");  // 401 时
```

---

## HTTP 封装

`src/services/http.ts`：

- baseURL = `process.env.TARO_APP_API_URL`
- 自动附加 `Authorization: Bearer ${token}`
- 401 → clear token + `Taro.redirectTo({ url: '/pages/login/index' })`
- 统一错误 Toast

---

## contracts-mcn 新增 Schema

```typescript
// packages/contracts-mcn/src/creator-auth.ts
WechatLoginRequestSchema = z.object({ code: z.string().min(1) });
DevLoginRequestSchema = z.object({ creatorId: z.string().uuid().optional() });
AuthTokenResponseSchema = z.object({
  accessToken: z.string(),
  expiresIn: z.number(),
});
CreatorMeResponseSchema = z.object({
  id: z.string().uuid(),
  displayName: z.string().nullable(),
  role: z.literal("creator"),
  createdAt: z.string().datetime(),
});
ApiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
});
```

---

## 错误码（HTTP）

| Status | code | message 示例 |
|--------|------|-------------|
| 400 | `INVALID_CODE` | 登录已过期，请重试 |
| 401 | `UNAUTHORIZED` | 未登录或 token 无效 |
| 404 | `NOT_FOUND` | dev auth 非 development |
| 503 | `AUTH_NOT_CONFIGURED` | 后端鉴权未配置 |
| 503 | `WECHAT_NOT_CONFIGURED` | 微信 AppId 未配置 |
| 502 | `WECHAT_API_ERROR` | 服务暂不可用 |
