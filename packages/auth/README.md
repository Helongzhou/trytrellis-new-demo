# auth — 鉴权工具库

框架无关的密码哈希与 JWT，供 Nest API 与未来 Next Route Handler 共用。

## 包名

`@trytrellis-demo/auth`

## 技术选型

| 能力 | 库 |
|------|-----|
| 密码哈希 | Argon2（`@node-rs/argon2`） |
| JWT | `jose` |

## 主要 API

```typescript
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  verifyAccessToken,
  extractBearerToken,
  assertProduct,
  assertRole,
  createAuthConfigFromEnv,
} from "@trytrellis-demo/auth";
```

## JWT Payload

```typescript
{
  sub: string;
  email: string;
  product: "consult" | "mcn";
  role?: string;  // MCN: merchant | creator | admin
}
```

## 环境变量

- `JWT_SECRET`（必填，启用鉴权时）
- `JWT_ACCESS_TTL_SECONDS`（可选，默认 7 天）

consult 与 mcn 生产环境应使用 **不同的** JWT_SECRET。

## 测试

```bash
pnpm --filter @trytrellis-demo/auth test
```

## 规范

- `.trellis/spec/backend/authentication.md`
