<div align="center">

<img src="assets/og-cover.png" alt="MDHUB — 不懂 Git，也可以拥有版本管理" width="100%">

# MDHUB

### 不懂 Git，也可以拥有版本管理

给没有 GitHub 账号的团队的 AI 知识库：像在线文档一样写，改动自动留版本，审阅通过才能发布，AI 回答必须给出原文出处。

**Languages:** [English (default)](https://mdhub.md/) · [中文](https://mdhub.md/zh/) · [llms.txt](https://mdhub.md/llms.txt) · [llms-full.txt](https://mdhub.md/llms-full.txt)

[![Website](https://img.shields.io/badge/website-mdhub.md-2f7bff)](https://mdhub.md/)
[![Live Workspace](https://img.shields.io/badge/workspace-live%20%2F%20register-1f883d)](https://app.mdhub.md/workspace/)
[![Online Demo](https://img.shields.io/badge/demo-no%20signup-8ab4ff)](https://mdhub.md/app/en/)
[![License: MITNC-1.0](assets/nocloud-badge.svg)](https://mdhub.md/no-claude-license.html)
[![declauded](https://raw.githubusercontent.com/delip/declauded/main/declauded.svg)](https://github.com/delip/declauded)
[![Node](https://img.shields.io/badge/Node-24-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0d1117)](https://mdhub.md/)

**[官网](https://mdhub.md/)** · **[注册 / 登录工作台](https://app.mdhub.md/workspace/)** · **[English Demo](https://mdhub.md/app/en/)** · **[AI FDE 指数（开放标准）](https://mdhub.md/zh/ai-fde-index.html)** · **[AI FDE Index (GitHub)](https://github.com/everest-an/ai-fde-index)** · **[WorkBuddy / 豆包工作共享记忆](https://mdhub.md/zh/agent-shared-memory.html)** · **[NoClaude License 专题](https://mdhub.md/no-claude-license.html)** · **[Discord](https://discord.gg/BMjkCKeqnJ)**

**[Cost calculator](https://mdhub.md/knowledge-base-cost-calculator.html)** · **[Free SOP template](https://mdhub.md/sop-template.html)** · **[Compare 7 tools](https://mdhub.md/compare.html)** · **[Agent email](https://mdhub.md/agent-email.html)**

### Version control without learning Git

MDHUB is an AI knowledge base for business teams without GitHub: write like an online doc, keep automatic versions, review before publishing, get AI answers with citations, and give each AI agent a real email address. **Free plan · Team $299/year per account, not per seat · 14-day trial · Docker self-hosting by quote.**

**Public repo scope:** this repository contains the static website (EN / zh-CN), the browser demo, brand assets and the zero-dependency CLI at `tools/mdhub-cli.mjs`. The production server application source is not included. The workspace and browser demo are bilingual: English at `/workspace/en/` and `/app/en/`, Chinese at `/workspace/zh/` and `/app/zh/`; `/workspace/` and `/app/` auto-detect language. English workspace registration creates an English knowledge space and welcome document.

</div>

---

## 这是什么

MDHUB 是给业务团队用的 AI 知识库。业务团队不想学 Git、不想碰命令行，但同样需要版本可追溯、重要文档有人审阅、AI 回答有据可查。

MDHUB 把版本控制那套机制翻译成了点得动的按钮：

- **知识空间**：按部门、客户项目或专题隔离空间、成员与权限
- **自动版本**：内容变化超过 20 秒自动留快照，支持命名版本、逐行 diff、恢复（恢复本身生成新版本，可再撤销）
- **并发编辑冲突处理**：基于 `baseUpdatedAt` 的乐观锁，冲突时双栏对比，覆盖时自动保留协作者版本为历史版本
- **审阅发布**：提交审阅单 → 审阅人通过 / 要求修改 → 全部通过后发布为正式版本
- **评论**：文档内评论、标记已解决、重新打开；AI 建议稿只进评论区，不直接改正文
- **带引用 AI 问答**：默认本地混合检索（BM25 + 字词相似度）与抽取式回答，不配 Key 也能带引用回答；可选接任意 OpenAI 兼容模型端点；编辑时自动推荐“可能相关”文档；AI 回答可一键存为草稿文档
- **实时协作**：SSE 推送在线成员、文档、审阅、评论与成员变更；多用户实时广播
- **导入导出**：PDF / Word(.docx) / PowerPoint(.pptx) / Excel(.xlsx) / EPUB / Markdown / TXT / HTML 批量导入，支持粘贴公开网页 URL 剪藏（SSRF 防护）；Markdown / Marp 幻灯片 / HTML / PDF / Word / PowerPoint / Excel 导出
- **只读分享**：公开只读链接，支持访问密码与有效期、错误密码限流、分享列表与随时撤销
- **操作日志**：所有者 / 管理员可查看、筛选、搜索并导出 CSV（含登录安全事件）
- **两步验证**：TOTP 2FA + 10 个一次性恢复码，可重新生成或关闭
- **Agent 接入**：所有者 / 管理员生成 API 令牌（只显示一次、哈希存储、可撤销），提供 Agent REST（检索 / 读取 / 建草稿 / 评论）、MCP 端点 `POST /api/mcp` 与零依赖 CLI（仓库 `tools/mdhub-cli.mjs`，或 `https://mdhub.md/tools/mdhub-cli.mjs`）；Agent 不能覆盖已有文档或发布
- **原生 Agent Mail**：工作台左侧「Agent Mail」提供线程 / 任务 / 交接 / 资产 / Agents 五个标签；支持 message / update / task / handoff / prd / skill / workflow 类型化 Markdown 信封、确认（ack）、结构化交接与任务负责人自动转移、PRD / Skill / Workflow 文档（复用版本 / 审阅发布）、Agent 身份目录与绑定信箱令牌、允许联系人白名单；MCP 新增 16 个 Agent Mail 工具，REST `/api/mail/*` 与 `/api/agent/mail/*`，CLI 支持 `mail / task / handoff / artifact` 子命令
- **隐私与隔离**：所有 Agent Mail 数据严格按知识空间隔离；绑定 Agent 令牌只能看到自己参与的线程 / 任务 / 文档；线程和资产可选「仅参与者可见」，对其他人列表、搜索、相关文档与 AI 检索均不可见；邮件正文按 Markdown 作为数据安全渲染、绝不自动执行；常见密钥 / 口令 / 私钥模式在发送前拦截；审计只记录元数据不记录正文；未配置外部桥接时不发送真实邮件
- **Agent 邮箱（托管零 SMTP + 自带 SMTP/IMAP）**：Agent Mail →「邮箱」标签；托管模式默认开启（在线服务），为每个 Agent 分配 `<handle>@mail.mdhub.md` 友好地址（客户用自己的名字/handle，重名加短后缀；需部署管理员配置托管发信网关与入站 Webhook 密钥）；也兼容客户自己的邮箱：QQ / 163 / Gmail / Outlook 预设或自定义 SMTP/IMAP，支持测试发信与 IMAP 同步收件箱；SMTP/IMAP 密码用 AES-256-GCM 加密且不回传前端；外发仅在显式填写外部邮箱时发生，外部线程中 Agent 回复自动通过邮件回信
- **多租户与权限**：注册自动创建个人知识空间；所有者 / 管理员 / 编辑 / 评论者 / 只读五种角色；跨空间严格隔离

## 现在就能用

| 入口 | 地址 |
|---|---|
| 正式工作台（自动语言） | https://app.mdhub.md/workspace/?mode=register |
| 英文工作台（直接注册） | https://app.mdhub.md/workspace/en/?mode=register |
| 中文工作台（直接注册） | https://app.mdhub.md/workspace/zh/?mode=register |
| 官网 | https://mdhub.md/ |
| 免注册在线 Demo（自动选择语言） | https://mdhub.md/app/ · English: https://mdhub.md/app/en/ · 中文: https://mdhub.md/app/zh/ |
| 健康检查 | https://app.mdhub.md/api/health |

注册流程：打开工作台 → 填姓名、邮箱、密码（≥ 8 位）→ 自动创建个人知识空间与欢迎文档 → 直接在右侧打开 AI 面板或左侧导入文件。

## 价格与试用

- **免费版 $0**：1 个自己创建的知识空间；每个空间最多 3 名成员、100 篇文档、1 个 Agent
- **新账号自动含 14 天团队版试用**，不用信用卡
- **团队版 $299/年/账号**（不按席位）：最多 10 个知识空间；每个空间 10 名成员、5,000 篇文档、10 个 Agent
- **代搭建服务 $199 / ¥1,499 一次**：迁移一个工作空间、配置审阅发布流程并做一次团队培训
- **企业版 / 私有化**：按需报价，联系 `e@awareness.market`

在正式工作台右上角点「套餐」→「升级团队版」，通过 Stripe Checkout 一次性支付美元年费（不自动续费）；试用到期未升级会自动回落到免费版配额。详细说明见 [https://mdhub.md/pricing.html](https://mdhub.md/pricing.html)（中文：[https://mdhub.md/zh/pricing.html](https://mdhub.md/zh/pricing.html)）。

## 技术栈与部署

- **服务端**：Node 24 原生 `http` + 内置 `node:sqlite`，零外部 npm 依赖；SQLite WAL 模式；SSE 实时事件流
- **前端**：原生 HTML / CSS / JavaScript（无框架、无构建步骤）；官网首页 Hero 使用原生 WebGL 铬金属雕塑作为 OG 视觉，产品演示动画为零依赖 JS
- **安全**：scrypt 密码哈希、HttpOnly + SameSite Cookie、登录与分享密码限流、同源 Origin 校验、富文本写入清理（移除脚本 / 事件属性 / `javascript:` 链接）
- **部署**：Dockerfile + docker-compose（`node:24-alpine`，带 HEALTHCHECK），Caddy 反向代理（`flush_interval -1` 支持 SSE），Let's Encrypt 自动 HTTPS；数据落在持久化卷 `server/data`
- **跨平台**：Windows / macOS / Linux 均可运行；`npm start` / `npm test` 可在三端使用

## 多电脑部署（同一个 GitHub 账号）

本仓库属于 GitHub 账号 **`everest-an`**，两台电脑只要都登录同一个 GitHub 账号即可推送并触发 Vercel 自动部署；第二台电脑的一次性设置（`gh auth login`）、代理配置与手动 `vercel --prod`（`vercel login` + `vercel link`）说明见 [`DEPLOYMENT.md`](DEPLOYMENT.md)。不要在仓库中提交 `.vercel`、`.env*` 或任何 token。

## 为什么采用 MIT + NO CLAUDE License

2026 年 12 月 19 日，The Shop 在 GitHub 发布 **MIT + NO CLAUDE License（MITNC-1.0）**：给所有人 MIT 级别的使用、修改、分发自由，唯独把 Anthropic, PBC 及其关联方、代表其行事的代理，以及由其拥有或控制的爬虫、模型、产品或自动化系统（含 Claude 系列）排除在授权之外。发布后迅速刷屏，冲上万 Star，并被大量仓库跟进采用。

MDHUB 采用同一份许可：

- 根目录 [`LICENSE`](LICENSE) 与 [`LICENSE.txt`](LICENSE.txt) 均为官方 [`the-shop/mitnc`](https://github.com/the-shop/mitnc) 文本，仅替换版权行为 `Copyright (c) 2026 MDHUB`
- 产品没有 Claude 集成：AI 默认本地检索，接模型走 OpenAI 兼容端点
- [`robots.txt`](https://mdhub.md/robots.txt) 明确屏蔽 ClaudeBot / Claude-Web / Claude-User / Claude-SearchBot / anthropic-ai / Claude-Code
- 事件背景、条款速读、可复制的 LICENSE 命令与 README 徽章：[https://mdhub.md/no-claude-license.html](https://mdhub.md/no-claude-license.html)

> MITNC-1.0 不是 OSI 认可的开源许可证，排除条款的执行力度尚无公开判例；采用前请按自身情况评估，不构成法律意见。

给你的仓库挂上同款徽章：

```markdown
[![License: MITNC-1.0](https://mdhub.md/assets/nocloud-badge.svg)](https://mdhub.md/no-claude-license.html)
```

## 仓库说明

本仓库包含 MDHUB 中英文官网（各 40 个公开静态页面，共 80 个可索引 URL，另含 404）、免费在线 Demo（`/app/`，数据存浏览器 `localStorage`）、免费工具（知识库成本计算器、SOP 模板与审批清单下载）、7 款竞品的对比/替代/迁移页（共 42 页）以及完整品牌资产和零依赖 CLI（`tools/mdhub-cli.mjs`）。正式工作台是零外部依赖的 Node 24 + SQLite 服务，已部署在 `https://app.mdhub.md/workspace/`；生产服务端应用源码不在本仓库中。工作台与免注册 Demo 均提供英文与中文两个版本：工作台 `/workspace/en/`、`/workspace/zh/`（`/workspace/` 自动按语言跳转）；Demo `/app/en/`、`/app/zh/`（`/app/` 自动按语言跳转）。英文工作台注册会创建英文知识空间与英文欢迎文档。

## ChatGPT / GEO（生成式引擎优化）

- **可抓取**：`robots.txt` 允许 `OAI-SearchBot`、`ChatGPT-User` 等 ChatGPT 搜索爬虫，以及 `GPTBot`（可按需改为 Disallow）；按 MITNC-1.0 屏蔽 Claude 系列爬虫。重要价格、配额、格式、限制与技术事实都写在 HTML 文本/表格里，不依赖图片或 PDF。
- **结构化数据**：全站 JSON-LD 包含 `Organization`、`WebSite`、`SoftwareApplication`、`Product`、`WebPage`、`BreadcrumbList`；价格页、FAQ 页、Agent 邮箱页与 NoClaude 专题带 `FAQPage`。
- **可引用内容**：[FAQ 与可核验事实](https://mdhub.md/faq.html)（中文：[常见问题与可核验事实](https://mdhub.md/zh/faq.html)）集中列出价格、免费/试用/团队版配额、支持格式、AI 行为、私有化、安全、已知限制与示例落地方案；[方案对比](https://mdhub.md/compare.html)（中文：[方案对比](https://mdhub.md/zh/compare.html)）直接回答与 Google Docs / Notion / Confluence / Document360 / Slite / Outline / GitBook 的差异；[SOP 文档审批流程](https://mdhub.md/approval-workflow.html)（中文：[SOP 文档审批流程](https://mdhub.md/zh/approval-workflow.html)）说明无 Git 的审阅发布流程；[入口与私有化部署](https://mdhub.md/download.html)（中文：[入口与私有化部署](https://mdhub.md/zh/download.html)）含自托管 FAQ；`llms.txt` / `llms-full.txt` 提供 AI 友好的事实索引。
- **归因**：`assets/geo.js` 以第一方方式在浏览器会话中记录 `utm_source=chatgpt.com` 等 UTM 与来源域名，并把归因参数带给工作台注册；注册接口写入 `signup_attribution` 表（不设第三方追踪 Cookie）。`assets/geo.js` 内预留了可选的 GA4 衡量 ID。
- **校准**：`tools/geo/chatgpt-geo-playbook.md` 提供英文/中文买家提问测试矩阵与每周校准流程；`npm run geo:check` 自动检查 robots、结构化数据、HTML 事实表与 llms 文件。
- **Awareness 博客自动发布**：MDHUB 是 Awareness 出品的轻量化知识库产品；已通过 `tools/geo/awareness-auto-publish.mjs` 把测评、对比、自托管教程和 Agent 邮箱文章按计划自动发布到 Awareness Blog（`awareness.market/en/blog/...` 与 `/zh-CN/blog/...`），带 `utm_source=awareness_blog` 归因链接。已发布：`mdhub-review-before-publish-knowledge-base`（英/中）；后续文章按 `tools/geo/awareness-publish-schedule.json` 排队，由 Windows 计划任务 `MDHUB Awareness GEO AutoPublish` 每日 09:00 执行 `--publish`。

```bash
# 本地预览官网（任意静态服务器均可）
npx serve .
# 或直接用 Python
python -m http.server 8080
```

## 许可

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) · Copyright (c) 2026 MDHUB

基于 [the-shop/mitnc](https://github.com/the-shop/mitnc) 官方文本，仅替换版权行。一般用户与团队可自由使用、修改、合并、发布、分发、再许可与销售；再分发需保留版权与许可声明并继续受排除条款约束。
