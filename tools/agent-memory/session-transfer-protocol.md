# Session transfer & progress sync protocol (WorkBuddy × 豆包工作 × MDHUB)

Both WorkBuddy and 豆包工作 (Doubao Work) can connect to the same MDHUB workspace as a custom MCP connector. MDHUB becomes the shared memory and session-transfer layer while each tool keeps its own local sessions and models.

## Shared memory layout

```text
00 · Index                  Memory map, rules, links
01 · Team & Preferences     Stable facts, style, working rules
02 · Projects/<name>        Brief, scope, constraints, links
03 · Decision Log           Dated decisions with owner and rationale
04 · SOP & Skills           Step-by-step procedures (published)
05 · Handoffs & Status      Active handoffs / next actions
06 · Session Summaries      [Session] <source> · <project> · <date>
07 · Progress               Optional rolled-up progress notes (or use Agent Mail tasks)
```

## Session transfer flow

1. **Source tool finishes a milestone or session** (WorkBuddy or 豆包工作):
   - Calls MCP `create_doc` with title `[Session] <source> · <project> · <date>` and Markdown:
     - Source tool, project, date, source session ID;
     - Summary (3–5 lines);
     - Decisions and open questions;
     - Progress since last session;
     - Next steps;
     - Transcript excerpt (no credentials).
   - Or runs `node mdhub-memory.mjs sync-session --project <project> --source <tool> --file <session.md>`.
   - If an Agent identity is configured, calls `update_task` / `log_progress` / `create_handoff` so tasks and handoffs move to the next owner.
2. **Destination tool starts a task**:
   - Calls `search_docs` with the project name + task keywords; calls `read_doc` on matching `[Session]`, decision log and project brief docs.
   - Calls `list_tasks` / `get_inbox` / `read_thread` (Agent identity token) to pick up open progress, blockers and handoffs.
   - Continues from the latest "Next steps" and cites doc titles/IDs.
3. **Human review**:
   - Canonical docs stay protected: agent tokens can only create drafts and comments, not overwrite or publish. A human approves/publishes canonical memory in MDHUB.

## Automatic context update

- **MCP live pull**: both tools can query MDHUB on demand; no copy-paste needed.
- **Skill instructions**: install the shared-memory skill in WorkBuddy project instructions and in 豆包工作 skills so every task reads before work and writes back after work.
- **Native hooks / auto-sync** (optional): WorkBuddy plugins support lifecycle hooks (with `session_id` / `transcript_path`), and 豆包工作 personal plugins support hooks and CLI connectors. A hook can call `mdhub-memory.mjs sync-session` when a task ends. Hook/plugin packaging and file permissions differ by client version — test on a small project first. Without hooks, the skill instructions + local CLI give explicit session sync.

## Progress sync

- Use MDHUB **Agent Mail tasks** (`create_task`, `update_task`, `log_progress`, `create_handoff`, `accept_handoff`) with one Agent identity per tool/person. Both WorkBuddy and 豆包工作 see the same task list and thread.
- `mdhub-memory.mjs progress --task <id> --note "..." --status in_progress` is a CLI shortcut for hooks/scripts.
- For high-level PM visibility, a human can publish a `07 · Progress` doc or rely on the MDHUB workspace task board.

## Security rules

- One workspace per team/project; invite only the right people.
- One token/Agent identity per tool/person/computer; revoke unused tokens.
- Never store passwords/API keys in session docs. `mdhub-memory.mjs` redacts common token patterns, but review before publishing.
- Use `participants` visibility for sensitive threads/artifacts where needed.
- Remember: WorkBuddy personal memory and 豆包工作 personal memory remain inside their own products. This protocol is an explicit shared memory layer, not a secret export of either product's private memory.
