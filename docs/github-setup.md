# GitHub 仓库治理

## 1. Branch Protection（main）

在 GitHub 网页：**Settings → Branches → Add rule**，或使用 CLI（需 `gh` + admin 权限）：

```bash
# 替换 OWNER/REPO
gh api repos/OWNER/REPO/branches/main/protection -X PUT \
  -f required_status_checks[strict]=true \
  -f required_status_checks[contexts][]=quality \
  -f enforce_admins=true \
  -f required_pull_request_reviews[required_approving_review_count]=1 \
  -f required_pull_request_reviews[dismiss_stale_reviews]=true \
  -f restrictions=null
```

> CI job 名称为 `quality`（见 `.github/workflows/ci.yml`）。

**建议策略：**

- Require PR before merge
- Require status check `quality`（CI）
- Require CODEOWNERS review（配置真实 team 后）
- Squash merge only

## 2. CODEOWNERS

编辑 [.github/CODEOWNERS](../.github/CODEOWNERS)，将 `@consult-fe` 等占位符替换为组织内真实 GitHub Team：

```
@your-org/consult-fe
@your-org/platform
```

## 3. Turbo Remote Cache（可选，加速 CI）

1. 注册 [Vercel Turbo](https://vercel.com/docs/monorepos/remote-caching) 或自建 Remote Cache
2. 在 GitHub Repository **Secrets** 添加：
   - `TURBO_TOKEN`
   - `TURBO_TEAM`
3. CI 已读取上述 secret（见 `ci.yml`）

本地链接：

```bash
pnpm dlx turbo login
pnpm dlx turbo link
```

## 4. CI 行为

| 事件 | 行为 |
|------|------|
| **Pull Request** | `turbo type-check test build --filter=...[origin/main]`（仅 affected） |
| **Push main** | 全量 type-check / test / build |
| Lint | 全仓 Biome（速度快，保持全量） |

本地模拟 PR CI：

```bash
pnpm ci:affected
```

## 5. Teams 与仓库权限

| GitHub Team | 权限建议 |
|-------------|----------|
| platform | Maintain — `packages/shared`、`packages/nest-common`、`.github` |
| consult-fe / consult-be | Write — consult apps |
| mcn-fe / mcn-be | Write — mcn apps |
