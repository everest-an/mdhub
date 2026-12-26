# Shared memory for WorkBuddy & 豆包工作 (Doubao Work) with MDHUB

Connect both Tencent WorkBuddy and ByteDance 豆包工作 (Doubao Work) to the same MDHUB workspace through MCP, so people, agents, and computers share memory, transfer session context, and sync progress.

## Guide

- English: https://mdhub.md/agent-shared-memory.html
- 中文: https://mdhub.md/zh/agent-shared-memory.html

## Files

- `mcp.json.example` — WorkBuddy custom MCP connector config (Streamable HTTP).
- `doubao-work-setup.md` — 豆包工作自定义连接器（表单）配置与 CLI 连接器说明.
- `shared-memory-skill.md` / `shared-memory-skill-zh.md` — copy into WorkBuddy project instructions or a Skill / 豆包工作自定义技能.
- `session-transfer-protocol.md` — memory layout, session transfer, auto context update and progress sync.
- `mdhub-memory.mjs` — zero-dependency Node CLI: pull context, sync a session transcript/summary as a draft doc, append task progress.

## Quick start (both tools)

1. Create an MDHUB workspace and invite the team.
2. Create a workspace API token (`mdhub_pat_...`) for shared memory; register an Agent identity in Agent Mail → Agents for Agent Mail tools (tasks/handoffs/threads).
3. WorkBuddy: Connectors → Custom connector → Configure MCP, or `~/.workbuddy/mcp.json`, using `mcp.json.example`.
4. 豆包工作: 插件 · 技能 · 伙伴 → 插件 → + 添加 → 新建自定义连接器, transport HTTP, URL `https://app.mdhub.md/api/mcp`, Header `Authorization: Bearer mdhub_pat_...`.
5. Install the shared-memory skill in both tools so they read context before tasks and save session/progress drafts after tasks.

## Security

Tokens can search, read, create draft docs, and comment; they cannot overwrite existing docs or publish. Canonical memory goes through human review. Never store tokens or credentials in docs or git.
