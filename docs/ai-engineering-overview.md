# AI 工程化实践：健康平台 Monorepo 架构与团队协作

> **适用场景**：6–7 人 Node 全栈团队 · 短周期迭代 · AI 辅助开发  
> **技术栈**：Next.js · NestJS · Drizzle · Zod · pnpm · Turbo · Trellis · Cursor  
> **仓库**：`trytrellis-new-demo`

---

## 1. 为什么做 AI 工程化

传统「每人一个 Cursor 窗口、各写各的」在多人、多产品、AI 高频参与时会出现典型问题：

| 痛点 | 本项目的应对 |
|------|-------------|
| AI 写出不符合团队规范的代码 | `.trellis/spec/` 编码规范 + Hook 自动注入 |
| 前后端字段不一致 | `packages/shared` Zod 单源真理（SSOT） |
| AI 调用散落、难以降级 | `TrellisService` + `ExtractionResult` 统一 Result Pattern |
| 需求/context 随对话丢失 | Trellis Task（`prd.md` + jsonl 上下文清单） |
| 改一处、全仓 CI 慢 | Turbo affected build + Remote Cache |
| 协作不透明 | 每日 Journal + PR 模板 + CODEOWNERS |

**核心命题**：不是「用 AI 写代码」，而是 **把 AI 嵌入可重复、可审计、可协作的工程流水线**。

---

## 2. 业务与仓库概览

### 2.1 两个产品，一个仓库

```
┌─────────────────────────────────────────────────────────────┐
│                    trytrellis-demo (Monorepo)                │
├──────────────────────────┬──────────────────────────────────┤
│   产品 A：AI 医疗问诊      │   产品 B：医疗 MCN 平台            │
│   C 端 + Nest API         │   商家端 + 达人端 + Nest API       │
│   :3000 / :3001           │   :3010 / :3020 / :3011           │
└──────────────────────────┴──────────────────────────────────┘
```

### 2.2 技术栈

| 层级 | 选型 | 说明 |
|------|------|------|
| 前端 | Next.js 15 App Router | 3 个独立前端应用 |
| 后端 | NestJS 11 | 2 个模块化单体 API |
| 数据库 | PostgreSQL + Drizzle | schema 按产品分 `consult.*` / `mcn.*` |
| 类型/校验 | Zod 3 | 全栈共享 Schema |
| 包管理 | pnpm workspace | 16 个 workspace package |
| 构建 | Turbo 2 | affected + remote cache |
| 代码质量 | Biome | lint + format |
| AI 工作流 | Trellis | Plan → Implement → Verify |
| IDE | Cursor | Rules + Sub-agents + Skills |

---

## 3. Monorepo 架构

### 3.1 目录结构

```
trytrellis-demo/
├── apps/
│   ├── frontend/
│   │   ├── consult/              # AI 问诊 C 端          (:3000)
│   │   ├── mcn-merchant/         # MCN 商家端            (:3010)
│   │   └── mcn-creator/          # MCN 达人端            (:3020)
│   └── backend/
│       ├── consult/              # 问诊 Nest API         (:3001)
│       └── mcn/                  # MCN Nest API          (:3011)
│
├── packages/                     # ★ 唯一允许的跨 app 共享层
│   ├── shared/                   # Zod Schema SSOT
│   ├── contracts-consult/        # 问诊 API 契约（re-export shared）
│   ├── contracts-mcn/            # MCN API 契约
│   ├── ui/                       # 共享 React 组件
│   ├── nest-common/              # Nest 横切（Filter / Guard / Pipe）
│   ├── database/                 # Drizzle ORM + migrations
│   ├── auth/                     # JWT + Argon2
│   ├── ai/                       # 对话/流式 Chat 抽象
│   ├── compliance/               # 问诊合规 + 审计
│   └── utils/                    # 端口、产品常量
│
├── .trellis/                     # AI 工程化核心
│   ├── spec/                     # 分产品/分层的编码规范
│   ├── tasks/                    # 任务（prd、jsonl、research）
│   ├── workspace/                # 开发者 Journal
│   └── scripts/                  # task.py、daily_journal.py 等
│
├── .cursorrules                  # Cursor 全栈 AI 规则
├── .github/                      # CI、CODEOWNERS、PR 模板
└── docs/                         # 团队 SOP、治理文档
```

### 3.2 依赖边界（硬规则）

```mermaid
flowchart TB
  subgraph apps
    FE_C[frontend/consult]
    FE_M[frontend/mcn-*]
    BE_C[backend/consult]
    BE_M[backend/mcn]
  end

  subgraph packages
    CC[contracts-consult]
    CM[contracts-mcn]
    SH[shared]
    UI[ui]
    NC[nest-common]
    DB[database]
    AI[ai]
  end

  FE_C --> CC --> SH
  FE_C --> UI
  BE_C --> CC
  BE_C --> NC
  BE_C --> AI
  BE_C --> DB

  FE_M --> CM --> SH
  BE_M --> CM
  BE_M --> NC
  BE_M --> DB

  BE_C -.-x BE_M
```

**三条铁律：**

1. `backend/consult` 与 `backend/mcn` **禁止互相 import**
2. 共享逻辑 **只能** 放 `packages/*`，禁止在 app 间复制
3. Schema **只能** 定义在 `packages/shared`，contracts 仅 re-export

### 3.3 packages 职责速查

| 包 | 职责 | 典型消费者 |
|----|------|-----------|
| `shared` | Zod SSOT：invoice、ExtractionResult、health 等 | 全栈 |
| `contracts-*` | 产品 API 类型面 | 对应前后端 |
| `ui` | `AiConfirmPanel`、`InvoiceManualForm` | 所有 frontend |
| `nest-common` | `configureNestApp()`、ExceptionFilter、JwtAuthGuard | 两个 backend |
| `ai` | 多轮对话 / SSE 流式 | backend/consult |
| `database` | Drizzle schema + 迁移 | 两个 backend |

---

## 4. AI 能力架构（核心差异化）

### 4.1 双抽象：Chat vs 结构化提取

问诊产品有两种 AI 能力，**对应两个入口，禁止混用**：

| 能力 | 入口 | 场景 |
|------|------|------|
| **对话 / 流式** | `packages/ai` → `AI_PROVIDER` | AI 医生聊天、SSE 流式回复 |
| **结构化提取** | `TrellisService`（backend/consult） | OCR → JSON、发票报销、表单降级 |

```
用户输入                    后端                              前端
─────────                  ────                              ────
聊天消息  ──→  packages/ai.complete/stream  ──→  SSE / 对话 UI
OCR 文本  ──→  TrellisService.extractInvoice ──→  双 UI 分支
                                                      ├─ ai → 确认面板
                                                      └─ manual_form → Zod 表单
```

### 4.2 Result Pattern：AI 必须可降级

所有结构化提取返回 `ExtractionResult<T>`，**禁止**抛未捕获异常或返回 null 导致白屏：

```typescript
type ExtractionResult<T> =
  | { status: "ai"; data: T; confidence?: number; provider: string }
  | { status: "manual_form"; reason: string; partialData?: Partial<T>; provider: string };
```

**降级触发条件**（服务端必须 catch）：

- LLM / TryTrellis 超时（30s）
- HTTP 非 2xx
- JSON 解析失败
- 二次 Zod 校验失败
- 置信度低于阈值

### 4.3 REGION 双轨（CN / GLOBAL）

| REGION | 用途 | 合规 |
|--------|------|------|
| `CN` | 国内备案模型 | 调用前 `desensitizeForCnLlm()` 脱敏 |
| `GLOBAL` | 海外高精度底座 | 集团 AI 网关 |

切换 REGION **零代码变更**，仅改环境变量 `REGION=CN|GLOBAL`。

### 4.4 端到端数据流（发票提取 Demo）

展示路径：`apps/frontend/consult` → `POST /ai/extract-invoice` → 双 UI

```
┌──────────────┐    POST /ai/extract-invoice    ┌─────────────────┐
│ InvoiceExtract│ ─────────────────────────────→│ InvoiceController│
│ Demo (Next)  │                                 └────────┬────────┘
└──────┬───────┘                                          │
       │                                         ┌────────▼────────┐
       │  status=ai                                │ TrellisService  │
       │  → AiConfirmPanel                         │ extractInvoice()│
       │                                         └────────┬────────┘
       │  status=manual_form                                │
       │  → InvoiceManualForm                      ILLMProvider (mock/真实)
       │                                         InvoiceSchema.safeParse
       └───────────────────────────────────────── shared Zod SSOT
```

**本地 Demo 命令：**

```bash
pnpm dev:consult
# 浏览器 http://localhost:3000
# backend 设置 INVOICE_EXTRACT_MOCK=success 或 manual
```

---

## 5. Trellis AI 工作流

### 5.1 三阶段流水线

```mermaid
flowchart LR
  subgraph P1["Phase 1: Plan"]
    A[new-feature 创建分支+task] --> B[grill-me / brainstorm]
    B --> C[prd.md + research/]
    C --> D[implement.jsonl + check.jsonl]
    D --> E[task.py start]
  end

  subgraph P2["Phase 2: Implement"]
    F[trellis-implement 子 agent] --> G[代码变更]
  end

  subgraph P3["Phase 2–3: Verify"]
    H[trellis-check 子 agent] --> I[pnpm verify]
    I --> J[commit + push + PR]
    J --> K[finish-work 归档]
  end

  P1 --> P2 --> P3
```

| 阶段 | 工具 | 产出 |
|------|------|------|
| **Plan** | `grill-me`（深度）/ `trellis-brainstorm`（轻量） | `prd.md`、架构调研、jsonl 上下文清单 |
| **Implement** | `trellis-implement` sub-agent | 符合 spec 的代码 |
| **Verify** | `trellis-check` + `pnpm verify` | 测试通过、PR 可合并 |

### 5.2 上下文注入机制

Trellis 不靠 AI「记住规范」，而是 **从文件注入**：

```
.trellis/tasks/05-30-xxx/
├── task.json           # 元数据、分支绑定、状态
├── prd.md              # 需求文档
├── implement.jsonl     # implement agent 应读的 spec 文件列表
├── check.jsonl         # check agent 应读的 spec 文件列表
└── research/           # 架构调研、技术选型

.trellis/spec/
├── consult/ai.md       # AI 双抽象边界
├── shared/monorepo.md  # 包职责、端口、边界
├── backend/            # Nest 规范
└── frontend/           # Next 规范
```

Hook / Skill 在 sub-agent 启动时自动加载 jsonl 中引用的 spec，避免 context 漂移。

### 5.3 Sub-agents 分工

| Agent | 职责 | 限制 |
|-------|------|------|
| `trellis-research` | 技术调研、架构分析 | 只读 |
| `trellis-implement` | 按 prd + spec 写代码 | **禁止 git commit** |
| `trellis-check` | spec 合规、lint、测试、数据流 | 只读 + 报告 |

主会话负责调度；**默认不在主会话直接写业务代码**，交给 implement agent。

### 5.4 Plan 分级（短周期团队）

| 档位 | 场景 | 目标耗时 |
|------|------|---------|
| **S** | 文案、样式、单文件小改 | < 30 min |
| **M** | 单端单模块 CRUD | 0.5–1 天 |
| **L** | 跨层、DB、AI、鉴权 | 1–3 天 |

默认 **M 档**；基础设施变更走 **L 档**。

---

## 6. 质量门禁体系

### 6.1 三层防护

```
本地                    CI (GitHub Actions)           人工
────                    ───────────────────           ────
pre-commit              lint (全仓 Biome)             CODEOWNERS Review
  affected lint         PR: affected type-check       PR 模板自检
  affected type-check       test build
  journal check(advisory) main: 全量 build
post-checkout           journal check(advisory)
  task 状态提醒
```

### 6.2 常用命令

```bash
pnpm verify              # lint + type-check + test（本地全量）
pnpm trellis:verify      # 同上 + 写入 task/.verified
pnpm ci:affected         # 模拟 PR 的 affected CI
pnpm build               # 全量构建（3 前端 + 2 后端）
```

### 6.3 CI 策略

| 事件 | 行为 |
|------|------|
| **Pull Request** | `--filter=...[origin/main]` 仅跑变更包 |
| **Push main** | 全量 type-check / test / build |
| **Lint** | 全仓（Biome 够快） |
| **Remote Cache** | 配置 `TURBO_TOKEN` / `TURBO_TEAM` 加速 |

### 6.4 测试覆盖（当前）

| 包/应用 | 测试数 | 覆盖点 |
|---------|--------|--------|
| `shared` | 4 | Invoice Zod 规则 |
| `auth` | 3 | JWT、密码哈希 |
| `ai` | 2 | Mock provider |
| `backend/consult` | 7 | TrellisService 降级、Controller、Health |

---

## 7. 团队协作规范

### 7.1 分支命名

| 产品 | 前缀 | 示例 |
|------|------|------|
| 问诊 | `feat/consult-*` | `feat/consult-streaming` |
| MCN | `feat/mcn-*` | `feat/mcn-campaign-create` |
| 平台 | `feat/platform-*` | `feat/platform-auth-guard` |

### 7.2 新功能标准流程

```bash
# 1. 创建分支 + Trellis task
pnpm trellis:new-feature "问诊流式回复" feat/consult-streaming

# 2. Plan：grill-me → prd.md → task.py start

# 3. Implement：dispatch trellis-implement

# 4. Verify
pnpm trellis:verify

# 5. commit → push → PR → merge

# 6. 收工
pnpm trellis:journal-auto          # 中文自动日报
pnpm trellis:daily-collect         # Lead 汇总全员
```

### 7.3 每日 Journal（异步对齐）

**目的**：让团队看见进展与阻塞，**不是**考核产出。

```bash
pnpm trellis:journal-auto       # 推荐：Git + 未提交文件 + task 自动汇总
pnpm trellis:journal-append --summary "完成 xxx"
pnpm trellis:daily-collect      # → .trellis/reports/daily/YYYY-MM-DD/
```

- `pre-commit` / CI：**advisory** 检查，不阻断
- 有活跃 task 或阻塞时，收工前应写 journal

### 7.4 Code Review 路由

`.github/CODEOWNERS` 按目录分配 Review 负责人：

- `@consult-fe` / `@consult-be` — 问诊
- `@mcn-fe` / `@mcn-be` — MCN
- `@platform` — shared、database、CI、Trellis

PR 模板要求填写 Trellis task、Plan 档位、自测清单。

### 7.5 角色分工建议（6–7 人）

| 角色 | 职责 |
|------|------|
| Platform（1–2 人） | shared、nest-common、CI、Trellis spec 维护 |
| Consult FE/BE（2–3 人） | 问诊前后端 |
| MCN FE/BE（2 人） | MCN 三端 |
| Lead | Journal 汇总、架构 Review、spec 演进 |

---

## 8. 分享 Demo 脚本（Live 演示用）

### 8.1 环境启动（2 min）

```bash
git clone git@github.com:Helongzhou/trytrellis-new-demo.git
cd trytrellis-new-demo
pnpm install
pnpm dev:consult
```

### 8.2 发票 AI 提取 Demo（5 min）

1. 打开 http://localhost:3000
2. 点击「调用 /ai/extract-invoice」
3. **`INVOICE_EXTRACT_MOCK=success`** → 展示 AI 确认面板（`packages/ui`）
4. 点击「不对，手动修改」→ 展示 Zod 表单降级
5. 切换 **`INVOICE_EXTRACT_MOCK=manual`** → 直接进手动表单

**讲解要点**：Result Pattern、SSOT、双 UI、服务端二次 Zod 拦截。

### 8.3 Trellis 工作流 Demo（5 min）

```bash
# 展示 task 目录结构
ls .trellis/tasks/05-30-p1-platform-improvements/

# 展示 spec 注入
cat .trellis/tasks/05-30-p1-platform-improvements/implement.jsonl

# 展示 affected CI
pnpm ci:affected
```

**讲解要点**：Plan 产物持久化、spec 注入、affected build 提速。

### 8.4 架构亮点一页纸（口述）

1. **SSOT**：改 Schema 一处，前后端同时报错
2. **AI 可降级**：永远有 manual_form 兜底，不白屏
3. **双抽象**：Chat 和 Extract 职责分离
4. **Sub-agent 分工**：implement 写代码、check 验质量
5. **短周期友好**：Plan 分级 S/M/L、affected CI、Journal 异步对齐

---

## 9. 设计原则总结

| 原则 | 实践 |
|------|------|
| **Spec 注入，而非记忆** | `.trellis/spec/` + jsonl 清单 |
| **类型即契约** | Zod SSOT → Nest DTO → React 表单 |
| **AI 必须可降级** | `ExtractionResult` + manual_form UI |
| **Provider 可切换** | `ILLMProvider` / `AI_PROVIDER` 环境变量 |
| **边界清晰** | 两产品 API 隔离，packages 共享 |
| **质量自动化** | pre-commit affected + CI affected + 17 tests |
| **协作可追溯** | Task + PR + Journal + CODEOWNERS |

---

## 10. 演进路线（分享时可提）

| 阶段 | 状态 | 内容 |
|------|------|------|
| P0 | ✅ 已完成 | Monorepo 骨架、shared SSOT、发票 AI 流水线、pre-commit |
| P1 | ✅ 已完成 | affected CI、ui/nest-common、治理文档 |
| P2 | 规划中 | E2E 测试、真实 TryTrellis 对接、branch protection 落地 |
| P3 | 规划中 | 问诊 Chat SSE 全链路、MCN 业务模块、Spec 自动更新 |

---

## 附录：关键文件索引

| 文件 | 用途 |
|------|------|
| [readme.md](../readme.md) | 快速开始 |
| [docs/team-workflow.md](./team-workflow.md) | 团队 SOP（中文详版） |
| [docs/github-setup.md](./github-setup.md) | Branch protection、Remote Cache |
| [.trellis/spec/shared/monorepo.md](../.trellis/spec/shared/monorepo.md) | 包职责与端口 |
| [.trellis/spec/consult/ai.md](../.trellis/spec/consult/ai.md) | AI 双抽象边界 |
| [.cursorrules](../.cursorrules) | Cursor 全栈 AI 规则 |
| [trellis-invoice-spec.json](../trellis-invoice-spec.json) | TryTrellis 自然语言 spec |
| [.github/workflows/ci.yml](../.github/workflows/ci.yml) | CI 流水线 |

---

*文档版本：2026-05-30 · 对应分支 `feat/p1-platform-improvements`*
