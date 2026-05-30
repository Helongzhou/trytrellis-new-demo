# docs — 团队文档

面向 **人** 阅读的说明（中文为主）。机器/AI 注入的编码规范在 `.trellis/spec/`。

## 文档列表

| 文件 | 内容 |
|------|------|
| [ai-engineering-overview.md](./ai-engineering-overview.md) | **技术分享 / 对外展示**：架构总览、AI 流水线、协作规范、Demo 脚本 |
| [team-workflow.md](./team-workflow.md) | **主 SOP**：Plan → Implement → Verify、分支命名、Plan 分级、Git hooks |
| [github-setup.md](./github-setup.md) | Branch protection、Turbo Remote Cache、CODEOWNERS |
| （根目录 [readme.md](../readme.md)） | 仓库总览与快速开始 |

## 与 `.trellis/` 的分工

| | docs/ | .trellis/spec/ |
|---|--------|----------------|
| 语言 | 中文 | 英文（AI 子 agent 用） |
| 读者 | 全员 onboarding | trellis-implement / trellis-check |
| 内容 | 流程、协作、命令 | 代码模式、目录、类型约定 |

新成员建议阅读顺序：

1. 根目录 `readme.md`
2. [ai-engineering-overview.md](./ai-engineering-overview.md)（架构全貌）
3. 本目录 `team-workflow.md`
3. `apps/README.md` + `packages/README.md`
4. 所负责产品的 `.trellis/spec/consult/` 或 `mcn/`
