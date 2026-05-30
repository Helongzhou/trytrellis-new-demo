# packages — 共享库

前后端、两个 API 之间 **唯一** 允许的代码共享方式。业务逻辑仍在各自 `apps/` 内。

## 包列表

| 包 | 说明 | 文档 |
|----|------|------|
| `contracts-consult` | 问诊 API 的 Zod + TS 类型 | [README](./contracts-consult/README.md) |
| `contracts-mcn` | MCN API 的 Zod + TS 类型 | [README](./contracts-mcn/README.md) |
| `database` | PostgreSQL + Drizzle ORM | [README](./database/README.md) |
| `auth` | Argon2 密码 + JWT | [README](./auth/README.md) |
| `ai` | AI 提供商抽象（mock / 母公司网关） | [README](./ai/README.md) |
| `compliance` | 问诊免责声明 + 审计日志 | [README](./compliance/README.md) |
| `utils` | 端口、产品名等常量 | [README](./utils/README.md) |

## 使用原则

1. **contracts-***：API 类型的唯一来源；改接口先改 schema
2. **database**：表结构按 PostgreSQL schema 分产品（`consult.*` / `mcn.*`）
3. **auth / ai / compliance**：框架无关，Nest 与 Next 均可 import
4. 禁止在 packages 里写 UI 或 Nest Controller

## 测试

```bash
pnpm --filter @trytrellis-demo/auth test
pnpm --filter @trytrellis-demo/ai test
```

## 规范

- `.trellis/spec/shared/monorepo.md`
