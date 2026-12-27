# Shared memory for WorkBuddy & 豆包工作 (Doubao Work) with MDHUB

Connect both Tencent WorkBuddy and ByteDance 豆包工作 (Doubao Work) to the same MDHUB workspace through MCP, so people, agents, and computers share memory, transfer session context, and sync progress.

## Guide

- English: https://mdhub.md/agent-shared-memory.html
- 中文: https://mdhub.md/zh/agent-shared-memory.html

## Files

- `mcp.json.example` — WorkBuddy custom MCP connector config (Streamable HTTP).
- `doubao-work-setup.md` — 豆包工作自定义连接器（表单）配置、WorkBuddy 5.13.4 对应步骤与 CLI 连接器说明.
- `shared-memory-skill.md` / `shared-memory-skill-zh.md` — Skill instructions for WorkBuddy and 豆包工作.
- `session-transfer-protocol.md` — memory layout, session transfer, auto context update and progress sync.
- `mdhub-memory.mjs` — zero-dependency Node CLI: pull context, sync a session transcript/summary as a draft doc, append task progress.

## Quick start (both tools)

1. Create an MDHUB workspace and invite the team.
2. Create a workspace API token (`mdhub_pat_...`) for shared memory; for Agent Mail tools (tasks/handoffs/threads) register an Agent identity in Agent Mail → Agents and use its bound token. Using one Agent per client (`workbuddy`, `doubao-work`) keeps progress and identity clear.
3. WorkBuddy 5.13.4: save `mcp.json.example` as `%USERPROFILE%\.workbuddy-ai\mcp.json` and replace the token. Restart WorkBuddy → Plugin → Connectors → Add Custom Connector → Custom Connectors (MCP) → click **Trust** next to `mdhub-shared-memory` and turn on its toggle (verified at 21/21 tools enabled).
4. 豆包工作 2.40.x: 左侧「插件 · 技能」→「插件」→「+ 添加」→「新建自定义连接器」, transport `HTTP`, URL `https://app.mdhub.md/api/mcp`, custom header `Authorization: Bearer mdhub_pat_...`. Save; it shows「连接器已安装」and enables automatically (custom connectors run on the local computer only).
5. Install the shared-memory skill in both tools so they read context before tasks and save session/progress drafts after tasks:
   - WorkBuddy: place `shared-memory-skill-zh.md` at `%USERPROFILE%\.workbuddy-ai\skills\mdhub-shared-memory\SKILL.md` (or import via Plugin → Skills → Add Skill). Confirm under Plugin → Skills → Installed → Custom.
   - 豆包工作: 「插件 · 技能 → 技能 → 添加 → 上传技能」, upload `mdhub-shared-memory-skill-zh.zip` or `mdhub-shared-memory-skill.zip`, then confirm the toggle in「管理 → 技能」. Select `mdhub-shared-memory` under「技能」when starting a task.

## Verified in real desktop clients (2026-12-27)

WorkBuddy 5.13.4 (21/21 tools enabled) and 豆包工作 2.40.x, both connected to one MDHUB workspace with separate Agent identities:

1. 豆包工作 called `get_identity` / `search_docs`, created a `[Session] 豆包工作 · …` draft doc, created a task assigned to WorkBuddy, and logged progress.
2. WorkBuddy searched and read that draft, confirmed its identity with `get_identity`, logged progress to the same task, and created its own `[Session] WorkBuddy · …` draft.
3. 豆包工作 read WorkBuddy's draft back and confirmed source, summary and next steps — read-only.

## Security

Tokens can search, read, create draft docs, and comment; they cannot overwrite existing docs or publish. Canonical memory goes through human review. Never store tokens or credentials in docs or git.
