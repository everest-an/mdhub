#!/usr/bin/env node
// MDHUB shared memory CLI for AI agents (WorkBuddy, 豆包工作 and others).
// Zero dependencies. Uses the MDHUB MCP endpoint (JSON-RPC 2.0 over Streamable HTTP).
// Usage:
//   node mdhub-memory.mjs context --token mdhub_pat_xxx --project "Atlas" [--query "..."] [--limit 5] [--out context.md]
//   node mdhub-memory.mjs sync-session --token mdhub_pat_xxx --project "Atlas" --source WorkBuddy --file session.md [--summary "..."]
//   node mdhub-memory.mjs progress --token mdhub_pat_xxx --task task_xxx --note "..." [--status in_progress]
// Environment fallbacks: MDHUB_TOKEN, MDHUB_URL (default https://app.mdhub.md)

import fs from "node:fs";

const args = process.argv.slice(2);
const cmd = args.shift();
const opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (!a.startsWith("--")) continue;
  const key = a.slice(2);
  const next = args[i + 1];
  if (next !== undefined && !next.startsWith("--")) {
    opt[key] = next;
    i++;
  } else {
    opt[key] = "true";
  }
}

const baseUrl = (opt.url || process.env.MDHUB_URL || "https://app.mdhub.md").replace(/\/+$/, "");
const token = opt.token || process.env.MDHUB_TOKEN || "";
if (!token) {
  console.error("Missing token. Pass --token mdhub_pat_... or set MDHUB_TOKEN.");
  process.exit(2);
}
if (!cmd || cmd === "help" || opt.help === "true") {
  console.log(`MDHUB shared memory CLI
  context      Pull a shared context bundle for a project/topic
  sync-session Save a session transcript/summary as a draft document in MDHUB
  progress     Append progress to an Agent Mail task (needs an Agent-bound token, or --from-agent)
Options: --url, --token, --project, --query, --limit, --source, --file, --summary, --task, --note, --status, --from-agent, --out`);
  process.exit(0);
}

let rpcId = 0;
async function mcp(name, toolArgs) {
  const res = await fetch(baseUrl + "/api/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream",
      "Authorization": "Bearer " + token,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++rpcId, method: "tools/call", params: { name, arguments: toolArgs || {} } }),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(`MDHUB MCP returned HTTP ${res.status}: ${text.slice(0, 200)}`); }
  if (!res.ok) throw new Error(`MDHUB MCP HTTP ${res.status}: ${data.message || data.error?.message || text.slice(0, 200)}`);
  if (data.error) throw new Error(`MDHUB MCP error: ${data.error.message || JSON.stringify(data.error)}`);
  const result = data.result || {};
  if (result.isError) {
    const msg = (result.content || []).map((c) => c.text || "").join("\n") || "Tool call failed";
    throw new Error(msg.slice(0, 600));
  }
  if (result.structuredContent !== undefined) return result.structuredContent;
  const first = (result.content || [])[0]?.text || "null";
  try { return JSON.parse(first); } catch { return first; }
}

function redact(s) {
  return String(s || "")
    .replace(/mdhub_pat_[A-Za-z0-9_-]+/g, "[REDACTED_MDHUB_TOKEN]")
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, "$1[REDACTED]")
    .replace(/\b(sk-[A-Za-z0-9_-]{10,})\b/g, "[REDACTED_KEY]");
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function cmdContext() {
  const project = opt.project || opt.query || "";
  if (!project) throw new Error("context requires --project or --query");
  const query = opt.query || project;
  const limit = Math.min(20, Math.max(1, Number(opt.limit) || 5));
  const found = await mcp("search_docs", { query, limit });
  const hits = found.results || [];
  const lines = [
    `# MDHUB shared context — ${project}`,
    "",
    `- Generated: ${new Date().toISOString()}`,
    `- Query: ${query}`,
    `- Documents: ${hits.length}`,
    "",
  ];
  if (!hits.length) lines.push("_No matching documents in this workspace._");
  for (const hit of hits) {
    let doc;
    try { doc = await mcp("read_doc", { id: hit.id }); } catch { continue; }
    lines.push(`## ${doc.title || hit.title}`, "", `- Doc ID: ${doc.id || hit.id}`, `- Status: ${doc.status || "unknown"}`, `- Updated: ${doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "unknown"}`, "", (doc.markdown || "").trim(), "");
  }
  const out = lines.join("\n");
  if (opt.out) {
    fs.writeFileSync(opt.out, out, "utf8");
    console.log(`Wrote ${opt.out} (${hits.length} docs)`);
  } else {
    console.log(out);
  }
}

async function cmdSyncSession() {
  const project = opt.project || "";
  if (!project) throw new Error("sync-session requires --project");
  const source = opt.source || "AI agent";
  const raw = opt.file && opt.file !== "-" ? fs.readFileSync(opt.file, "utf8") : fs.readFileSync(0, "utf8");
  if (!raw.trim()) throw new Error("Session content is empty. Pass --file <path> or pipe text via stdin.");
  const sessionBody = redact(raw).slice(0, 50000);
  const date = opt.date || today();
  const title = (opt.title || `[Session] ${source} · ${project} · ${date}`).slice(0, 120);
  const md = [
    `# ${title}`,
    "",
    `- Source tool: ${source}`,
    `- Project: ${project}`,
    `- Session date: ${date}`,
    `- Captured at: ${new Date().toISOString()}`,
    opt["session-id"] ? `- Source session ID: ${opt["session-id"]}` : "",
    opt.file && opt.file !== "-" ? `- Source file: ${opt.file}` : "",
    "",
    "## Summary",
    "",
    opt.summary ? redact(opt.summary) : "_Add a 3–5 line summary before a human publishes this memory._",
    "",
    "## Transcript / session notes",
    "",
    sessionBody,
    "",
    "## Next steps",
    "",
    opt.next ? redact(opt.next) : "- [ ] Confirm the summary and next actions; publish after review.",
    "",
  ].filter((l) => l !== "").join("\n");
  const doc = await mcp("create_doc", { title, markdown: md });
  console.log(JSON.stringify({ ok: true, docId: doc.id, title: doc.title, status: doc.status, url: "https://app.mdhub.md/workspace/" }, null, 2));
}

async function cmdProgress() {
  if (!opt.task) throw new Error("progress requires --task <task_id>");
  if (!opt.note) throw new Error("progress requires --note");
  const toolArgs = { task_id: opt.task, note: redact(opt.note) };
  if (opt.status) toolArgs.status = opt.status;
  if (opt["from-agent"]) toolArgs.from_agent = opt["from-agent"];
  const out = await mcp("log_progress", toolArgs);
  console.log(JSON.stringify({ ok: true, result: out }, null, 2));
}

try {
  if (cmd === "context") await cmdContext();
  else if (cmd === "sync-session") await cmdSyncSession();
  else if (cmd === "progress") await cmdProgress();
  else throw new Error("Unknown command: " + cmd);
} catch (err) {
  console.error("ERROR:", err.message || err);
  process.exit(1);
}
