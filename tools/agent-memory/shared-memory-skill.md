---
name: mdhub-shared-memory
description: Use MDHUB as shared memory across WorkBuddy, Doubao Work (豆包工作) and other AI agents via MCP. Read shared context before tasks, save [Session] drafts after sessions, and sync work progress through Agent Mail.
---

# MDHUB Shared Memory for WorkBuddy & 豆包工作

Use the `mdhub-shared-memory` MCP connector as the team's shared memory across WorkBuddy, 豆包工作 (Doubao Work), tasks, people, agents, and computers.

## Before starting a task

1. Identify the project/topic and call `search_docs` with 2–4 short queries (project name, client name, `[Session]`, key decision, SOP name, progress).
2. Call `read_doc` for the most relevant results — especially the latest `[Session]` summary, project brief, decision log and progress notes. Base your answer on the returned Markdown and cite document titles and IDs.
3. If you use an Agent identity token, also call `list_tasks` and `get_inbox` to pick up open progress, blockers and handoffs. If nothing relevant exists, say so and create a clear draft when useful instead of inventing facts.

## While working

- Treat MDHUB memory as read-only reference unless the task asks you to record something.
- Do not copy secrets, passwords, API keys, or personal credentials into any document or comment.
- Keep project memory scoped to the right project. Never mix clients or unrelated projects.
- When a milestone completes, update progress: call `log_progress` / `update_task` on the task, or `send_mail` / `reply_mail` in the thread.

## After completing a task or session

1. Save a session summary with `create_doc`:
   - Title: `[Session] <source tool> · <project> · <YYYY-MM-DD>` (source = WorkBuddy or 豆包工作).
   - Markdown: Source tool, project, date, source session ID; Summary (3–5 lines); Decisions and open questions; Progress since last session; Next steps; relevant transcript excerpt (no credentials).
   - Or run locally: `node mdhub-memory.mjs sync-session --token <token> --project "<project>" --source "WorkBuddy" --file <session.md> --summary "..."`.
2. For reusable summaries, decisions, briefs or handoffs, `create_doc` with a title prefixed `[Draft]` and structured Markdown (goal, context, decision/output, open questions, source links).
3. If an existing document needs an update, call `add_comment` on that document with the proposed change instead of trying to overwrite it.
4. If you are using an Agent identity (or a workspace token with `from_agent`), use Agent Mail to coordinate:
   - `create_task` / `update_task` / `log_progress` for tracked work;
   - `create_handoff` when another person or agent (in WorkBuddy or 豆包工作) should continue;
   - `send_mail` / `reply_mail` for threaded updates;
   - `create_artifact` for PRD / skill / workflow documents.
5. Tell the user which draft/comment/thread you created so a human can review and publish.

## Shared memory workspace layout

```text
00 · Index                 Memory map and rules for this workspace
01 · Team & Preferences    Stable facts, preferences, working rules
02 · Projects/<name>       Brief, scope, constraints, links per project
03 · Decision Log          Dated decisions, rationale, owner, impact
04 · SOP & Skills          Step-by-step procedures and playbooks
05 · Handoffs & Status     Active handoffs, status and next actions
06 · Session Summaries     [Session] <source> · <project> · <date>
07 · Progress              Optional rolled-up progress notes
```

## Memory rules

- Stable facts, preferences and working rules → `01 · Team & Preferences`.
- Project-specific context → `02 · Projects/<name>`.
- Decisions → `03 · Decision Log` (append-only, dated, with owner).
- Procedures / how-to → `04 · SOP & Skills` (reviewed and published).
- Task state / handoffs → Agent Mail tasks/handoffs and `05 · Handoffs & Status`.
- Cross-tool session transfer → `06 · Session Summaries` (source, summary, progress, next steps).
- Only humans publish canonical memory. Drafts and comments are proposals.
