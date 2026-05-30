# Authentication

> Shared package: `packages/auth` — framework-agnostic JWT + password hashing.

---

## Stack

| Concern | Choice | Why |
|---------|--------|-----|
| Password hash | Argon2 (`@node-rs/argon2`) | Modern default, resistant to GPU attacks |
| JWT | `jose` | Works in Nest + Next without Nest lock-in |
| Nest guards | App-level (future task) | Use `verifyAccessToken` + `assertProduct` / `assertRole` |

---

## Env

```bash
JWT_SECRET=...                    # required when auth is enabled
JWT_ACCESS_TTL_SECONDS=604800     # optional, default 7 days
```

Consult and MCN APIs use **separate JWT secrets** in production (different `.env` per app).

---

## JWT payload

```typescript
interface JwtPayload {
  sub: string;
  email: string;
  product: "consult" | "mcn";
  role?: string;  // MCN: merchant | creator | admin
}
```

---

## Usage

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

Nest: inject `AUTH_CONFIG` from `InfrastructureModule` (null when `JWT_SECRET` unset).

---

## Next.js (future)

Store token in httpOnly cookie or Authorization header; verify with same `jose` helpers in Route Handlers / middleware.
