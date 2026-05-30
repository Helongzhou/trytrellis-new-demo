# 团队 AI 工程化工作流

> **栈**: Next.js 前端 + NestJS 后端 · pnpm monorepo · Trellis · grill-me  
> **强制流程**: 每个功能分支必须走 **Plan → Implement → Verify**

---

## 架构概览

```mermaid
flowchart LR
  subgraph Plan["Phase 1: Plan"]
    A[task.py create] --> B[grill-me / trellis-brainstorm]
    B --> C[prd.md + research/]
    C --> D[implement.jsonl + check.jsonl]
    D --> E[task.py start]
  end

  subgraph Implement["Phase 2: Implement"]
    F[trellis-implement] --> G[代码变更]
  end

  subgraph Verify["Phase 2–3: Verify"]
    H[trellis-check] --> I[lint + type-check]
    I --> J[.verified 标记]
    J --> K[commit + push]
    K --> L[/trellis:finish-work]
  end

  Plan --> Implement --> Verify
```

| 阶段 | Trellis Phase | 工具 / Skill | 产出 |
|------|---------------|--------------|------|
| **Plan** | Phase 1 | `grill-me`（深度）或 `trellis-brainstorm`（轻量） | `prd.md`、`research/architecture.md`、jsonl |
| **Implement** | Phase 2.1 | `trellis-implement` sub-agent | 代码 |
| **Verify** | Phase 2.2 + 3.1 | `trellis-check` + `pnpm lint` + `pnpm type-check` | `.verified`、commit |

---

## Monorepo 结构

```
trytrellis-demo/
├── apps/
│   ├── frontend/
│   │   ├── consult/           # AI 问诊 C 端 (:3000)
│   │   ├── mcn-merchant/      # MCN 商家端 (:3010)
│   │   └── mcn-creator/       # MCN 达人端 (:3020)
│   └── backend/
│       ├── consult/           # 问诊 Nest API (:3001)
│       └── mcn/               # MCN Nest API (:3011)
├── packages/
│   ├── contracts-consult/   # 问诊 API 类型 (Zod)
│   ├── contracts-mcn/       # MCN API 类型 (Zod)
│   ├── database/            # PostgreSQL + Drizzle
│   ├── auth/                # JWT + Argon2
│   ├── ai/                  # AI 提供商抽象
│   ├── compliance/          # 问诊合规
│   └── utils/               # 端口、产品常量
├── .trellis/
│   ├── spec/consult/ spec/mcn/   # 分产品规范
│   └── tasks/
└── pnpm-workspace.yaml
```

编码规范见 `.trellis/spec/` — `trellis-implement` 和 `trellis-check` 通过任务的 `implement.jsonl` / `check.jsonl` 自动加载。

---

## 新功能分支标准流程

### 1. 一键创建分支 + Task

```bash
pnpm trellis:new-feature "添加用户登录" feat/user-login
```

等价于：

1. `git checkout -b feat/user-login`
2. `task.py create` + `set-branch` + `set-base-branch`

### 2. Plan（规划）

在 Cursor / Claude Code 中：

1. 加载 **grill-me** skill（复杂功能）或 **trellis-brainstorm**（小功能）
2. 一问一答，直到需求树全部闭合
3. 产出写入 `{TASK_DIR}/prd.md` 和 `{TASK_DIR}/research/`
4. 配置 `implement.jsonl` + `check.jsonl`（引用相关 `.trellis/spec/` 文件）
5. 激活任务：

```bash
python3 ./.trellis/scripts/task.py start .trellis/tasks/05-30-user-login
```

### 3. Implement（实现）

主会话 dispatch **trellis-implement** sub-agent（默认，不要自己在主会话写代码）。

Sub-agent 自动获得：`prd.md` + jsonl 中的 spec 文件。

### 4. Verify（验证）

1. Dispatch **trellis-check** sub-agent
2. 一键质量门禁 + 标记 verified：

```bash
pnpm trellis:verify
```

等价于 `pnpm lint` + `pnpm type-check` + `pnpm test`，并在当前分支绑定的 task 下写入 `.verified`。

3. Commit（Phase 3.4）→ Push（pre-push hook 会检查）
4. `/trellis:finish-work` 归档任务 + 写 journal

### 5. 每日 Journal（收工同步）

**为什么 journal 常常很简略？**

Trellis **不会自动监听** Cursor/IDE 里的操作。`.trellis/tasks/` 只有走过 `task.py create` 的任务；`.trellis/workspace/` 只有跑过 `/trellis:finish-work`、`add_session` 或 `daily_journal` 时才会写入。若大量改动**未 commit**，Git 里也几乎没有痕迹——这就是今天「做了很多但记录很少」的原因。

**目的**：让团队**看见**今日进展、阻塞与明日第一步 —— 用于异步对齐和 AI 上下文，**不是**考核个人产出。

**何时必写**：

- 当日有代码变更、PR，或 Trellis task 处于 `in_progress`
- 遇到需要团队知晓的 **阻塞**（即使没提交代码）
- 执行了 `/trellis:finish-work`（`add_session` 会自动带 Date）

**何时可跳过**：

- 纯问答、读文档、无仓库改动且无活跃 task
- 请假 / 明确休息日

**规则**：必写日收工前，在 `.trellis/workspace/<你的名字>/journal-*.md`（当前活跃 journal 文件）追加含 `**Date**: YYYY-MM-DD` 的摘要。若当天无该日期条目，视为 **当日工作未对团队同步 / 未收工归档**（不表示「没干活」；pre-commit / CI **仅警告**，不阻断提交）。

**写法（推荐顺序）**：

```bash
# 方式 A：自动中文日报（Git + 未提交文件 + Trellis 任务）— 推荐收工前跑
pnpm trellis:journal-auto

# 方式 B：中文会话块（含 index.md 更新，可替代 finish-work 的 add_session）
pnpm trellis:journal-session

# 方式 C：手动补充摘要
pnpm trellis:journal-append --summary "完成问诊 health 联调；修复 lint"

# 方式 D：finish-work 时的 session（add_session.py，英文模板）
# /trellis:finish-work 会触发 add_session
```

**自动化**：每次 `git commit` 后，`post-commit` hook 会把提交写入缓冲；`journal-auto` 汇总时会一并纳入。

**团队汇总**（Lead / cron 每日跑一次）：

```bash
pnpm trellis:daily-collect
# → .trellis/reports/daily/YYYY-MM-DD/summary.md + 各成员 .md
```

**检查**（仅警告，不阻止 commit）：

- `pre-commit`：检查 **当前开发者** 今日是否已写 journal
- CI：检查 **全部成员**（`continue-on-error: true`）

```bash
pnpm trellis:journal-check           # 本地自查
python3 ./.trellis/scripts/daily_journal.py check --all
```

---

## Plan 分级（短周期团队）

| 档位 | 场景 | 流程 | 目标 |
|------|------|------|------|
| **S** | 文案、样式、单文件小改 | `trellis-brainstorm` 或简短 prd（3–5 条） | &lt;30min |
| **M** | 单端单模块 CRUD | grill-me 精简（可跳过 architecture 长文） | 0.5–1d |
| **L** | 跨层、DB、AI、鉴权 | 完整 grill-me + `research/architecture.md` | 1–3d |

**默认 M 档**。hotfix 可走 S 档；跨产品基础设施变更走 L 档。

---

## 分支命名

| 产品 | 分支前缀 | 示例 |
|------|----------|------|
| 问诊 | `feat/consult-*` | `feat/consult-streaming` |
| MCN | `feat/mcn-*` | `feat/mcn-campaign-create` |
| 共享 infra | `feat/platform-*` | `feat/platform-auth-guard` |

```bash
pnpm trellis:new-feature "问诊流式回复" feat/consult-streaming
pnpm trellis:new-feature "商家创建活动" feat/mcn-campaign
```

---

## Git Hook enforcement

| Hook | 行为 |
|------|------|
| `pre-commit` | `pnpm lint` + `pnpm type-check`；**advisory** 检查今日 journal 是否已写 |
| `post-checkout` | 切换到 feature 分支时提示当前 Trellis task 状态 |
| `pre-push` | 阻止 push 若：无绑定 task / 仍在 planning / 无 prd.md / 无 `.verified` |

CI（GitHub Actions）在 PR / main push 上运行：`lint` → `type-check` → `test` → `build`，以及 **advisory** 全员 journal 检查（不失败流水线）。

PR 使用 `.github/pull_request_template.md`；代码归属见 `.github/CODEOWNERS`（请把 `@consult-fe` 等替换为真实 GitHub team）。

紧急 bypass（仅本地调试）：

```bash
TRELLIS_SKIP_BRANCH_CHECK=1 git push
```

---

## 成员 onboarding

```bash
# 1. 安装 Trellis CLI
npm install -g @mindfoldhq/trellis@latest

# 2. 克隆仓库 + 安装依赖
pnpm install

# 3. 初始化开发者身份（若尚未 init）
python3 ./.trellis/scripts/init_developer.py <your-name>

# 4. 阅读规范
cat .trellis/spec/backend/index.md
cat .trellis/spec/frontend/index.md

# 5. 完成 bootstrap task（首次）
# 在 AI 会话中说：「帮我完成 bootstrap guidelines」
```

---

## grill-me vs trellis-brainstorm

| | grill-me | trellis-brainstorm |
|---|----------|-------------------|
| 深度 | 5 阶段深度访谈 + architecture.md | 轻量 MVP 收敛 |
| 适用 | 跨层功能、新模块、有 DB/Job | 小功能、明确需求 |
| 产出 | prd + research/* + coverage-map | prd.md |
| 耗时 | 较长 | 较短 |

**团队规则**：默认新 feature 分支用 **M 档**（grill-me 精简）；L 档用于跨层/基础设施；S 档用于 hotfix 或小改。

---

## 常用命令

```bash
pnpm dev                    # 启动全部 apps（frontend + backend）
pnpm build                  # 全量构建
pnpm lint                   # Biome 检查
pnpm type-check             # TypeScript 检查
pnpm test                   # Vitest（auth / ai / backend health）
pnpm verify                 # lint + type-check + test
pnpm trellis:verify         # verify + 自动 touch .verified
pnpm trellis:journal-append --summary "..."   # 收工日报
pnpm trellis:daily-collect  # 汇总全员日报
pnpm trellis:journal-check  # 检查今日 journal（仅警告）
pnpm trellis:new-feature    # 新分支 + task
pnpm trellis:branch-check   # 手动检查当前分支 workflow 状态

python3 ./.trellis/scripts/task.py list --mine
python3 ./.trellis/scripts/task.py current --source
python3 ./.trellis/scripts/get_context.py --mode packages
```

---

## 参考

- [Trellis 文档](https://docs.trytrellis.app/)
- [Grill-me + Trellis 工作流](https://www.verdent.ai/guides/grill-me-trellis-vibe-coding-workflow)
- 项目工作流：`.trellis/workflow.md`
