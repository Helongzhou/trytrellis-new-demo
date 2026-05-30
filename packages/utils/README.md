# utils — 跨产品常量

全 monorepo 共用的轻量常量，无业务逻辑。

## 包名

`@trytrellis-demo/utils`

## 导出

```typescript
import { APP_NAME, PRODUCTS } from "@trytrellis-demo/utils";

PRODUCTS.consult.webPort   // 3000
PRODUCTS.consult.apiPort   // 3001
PRODUCTS.mcn.merchantPort  // 3010
PRODUCTS.mcn.creatorPort   // 3020
PRODUCTS.mcn.apiPort       // 3011
```

## 约定

- 端口等配置 **只在此维护**，各 app 的 dev 脚本与 `.env.example` 应与之对齐
- 不要在此放业务逻辑；复杂共享逻辑应独立成 package
