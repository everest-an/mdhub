---
name: mdhub-shared-memory
description: 通过 MCP 把 MDHUB 作为 WorkBuddy、豆包工作和其他 AI Agent 的共享记忆：任务前读取上下文，会话结束保存 [Session] 草稿，并用 Agent Mail 同步工作进展。
---

# WorkBuddy / 豆包工作使用 MDHUB 共享记忆

把 `mdhub-shared-memory` MCP 连接器作为团队共享记忆，覆盖 WorkBuddy、豆包工作（豆包办公）、多个任务、成员、Agent 和电脑。

## 开始任务前

1. 确定项目/主题，调用 `search_docs` 用 2–4 组短关键词搜索（项目名、客户名、`[Session]`、关键决策、SOP 名称、进展）。
2. 对最相关的结果调用 `read_doc`，优先读最新的 `[Session]` 会话摘要、项目 Brief、决策日志和进展记录；基于返回的 Markdown 回答，并注明文档标题和 ID。
3. 如果使用 Agent 身份令牌，再调用 `list_tasks` 和 `get_inbox` 接上未完成的任务、阻塞和交接。没有相关记忆时明确说明，必要时创建草稿，不要编造。

## 执行任务时

- 除非任务要求记录，否则把 MDHUB 记忆当作只读参考。
- 不要把密码、API Key、个人凭证写进任何文档或评论。
- 项目记忆按项目隔离，不要混入无关客户或项目。
- 里程碑完成时更新进展：调用 `log_progress` / `update_task`，或在原线程 `send_mail` / `reply_mail`。

## 完成任务或会话后

1. 用 `create_doc` 保存会话摘要：
   - 标题：`[Session] <来源工具> · <项目> · <YYYY-MM-DD>`（来源工具 = WorkBuddy 或 豆包工作）。
   - Markdown：来源工具、项目、日期、来源会话 ID；摘要（3–5 行）；决策与待确认问题；相对上次的进展；下一步；相关会话摘录（不含凭证）。
   - 或本地运行：`node mdhub-memory.mjs sync-session --token <token> --project "<项目>" --source "豆包工作" --file <会话.md> --summary "..."`。
2. 可复用的总结、决策、Brief 或交接：用 `create_doc`，标题加 `[Draft]`，写结构化 Markdown（目标、背景、结论/产出、待确认问题、来源链接）。
3. 如果要更新已有文档：用 `add_comment` 提交修改建议，不要直接覆盖。
4. 如果使用 Agent 身份（或工作空间令牌加 `from_agent`），用 Agent Mail 协作：
   - `create_task` / `update_task` / `log_progress`：任务与进展；
   - `create_handoff`：交接给下一个人或 Agent（无论对方用 WorkBuddy 还是豆包工作）；
   - `send_mail` / `reply_mail`：线程沟通；
   - `create_artifact`：保存 PRD / Skill / Workflow 资产文档。
5. 告诉用户你创建了哪个草稿、评论或线程，由人审阅发布。

## 共享记忆工作空间结构

```text
00 · Index                 记忆地图与使用规则
01 · 团队与偏好             稳定事实、偏好、协作规则
02 · 项目/<名称>            每个项目的 Brief、范围、约束、链接
03 · 决策日志               日期、决策、原因、负责人、影响
04 · SOP 与技能             步骤化流程与 Playbook
05 · 交接与状态             进行中的交接、状态与下一步
06 · 会话摘要               [Session] <来源> · <项目> · <日期>
07 · 进展                   可选的阶段进展汇总
```

## 记忆规则

- 稳定事实、偏好、规则 → `01 · 团队与偏好`。
- 项目背景 → `02 · 项目/<名称>`。
- 决策 → `03 · 决策日志`（只追加、带日期和负责人）。
- 流程/怎么做 → `04 · SOP 与技能`（审阅后发布）。
- 任务状态/交接 → Agent Mail 任务与交接 + `05 · 交接与状态`。
- 跨工具会话传输 → `06 · 会话摘要`（来源、摘要、进展、下一步）。
- 只有人可以发布正式记忆；草稿和评论只是建议。
