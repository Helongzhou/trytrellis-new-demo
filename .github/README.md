# .github — CI 与协作

## 工作流

| 文件 | 说明 |
|------|------|
| [workflows/ci.yml](./workflows/ci.yml) | PR / push main：`lint` → `type-check` → `test` → `build` |

## 协作

| 文件 | 说明 |
|------|------|
| [CODEOWNERS](./CODEOWNERS) | 按目录指定 Review 负责人（**请替换** `@consult-fe` 等为真实 GitHub team） |
| [pull_request_template.md](./pull_request_template.md) | PR 模板：Trellis task、Plan 档位、自测清单 |

## 建议的仓库设置

1. Branch protection：`main` 要求 CI 通过
2. 可选：要求 CODEOWNERS review
3. 合并策略：Squash merge（短周期迭代更清晰）
