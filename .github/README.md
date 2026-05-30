# .github — CI 与协作

## 工作流

| 文件 | 说明 |
|------|------|
| [workflows/ci.yml](./workflows/ci.yml) | PR：**affected** type-check/test/build；push main：全量 |
| [../docs/github-setup.md](../docs/github-setup.md) | Branch protection、Turbo Remote Cache、CODEOWNERS |

## 协作

| 文件 | 说明 |
|------|------|
| [CODEOWNERS](./CODEOWNERS) | 按目录指定 Review 负责人（**请替换** `@consult-fe` 等为真实 GitHub team） |
| [pull_request_template.md](./pull_request_template.md) | PR 模板：Trellis task、Plan 档位、自测清单 |

## 快速设置

```bash
# 本地模拟 PR 的 affected CI
pnpm ci:affected

# Branch protection（需 gh admin）
# 见 docs/github-setup.md
```
