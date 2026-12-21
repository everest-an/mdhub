#!/usr/bin/env node
// MDHUB zero-dependency CLI for Agent API tokens (docs + native Agent Mail).
// Usage:
//   MDHUB_TOKEN=mdhub_pat_xxx node mdhub-cli.mjs search "交付确认" --url https://app.mdhub.md
//   node mdhub-cli.mjs mail inbox --token ...
//   node mdhub-cli.mjs mail send --type handoff --subject "交接：迁移" --to reviewer-1 --body "..."
import fs from "node:fs";

function parseArgs(argv) {
  const args = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) flags[key] = true;
      else {
        flags[key] = next;
        i++;
      }
    } else args.push(a);
  }
  return { args, flags };
}

const { args, flags } = parseArgs(process.argv.slice(2));
const command = args[0] || "help";
const base = String(flags.url || process.env.MDHUB_URL || "https://app.mdhub.md").replace(/\/+$/, "");
const token = String(flags.token || process.env.MDHUB_TOKEN || "").trim();

const HELP = `MDHUB CLI（零依赖，使用工作台 API 令牌）

用法：
  MDHUB_TOKEN=mdhub_pat_xxx node mdhub-cli.mjs <command> [options]

文档：
  search <query> [--limit 8]              混合检索知识空间文档
  list [--limit 30]                       列出文档
  read <docId>                            读取文档 Markdown 正文
  create --title "标题" --file draft.md   创建草稿文档（或 --markdown "..."）
  comment <docId> "评论内容"              给文档添加 Agent 评论
  workspace                               查看令牌所属空间与能力

Agent Mail（需绑定 Agent 的令牌；工作空间令牌发送时加 --from <handle>）：
  mail inbox [--pending] [--limit 20]     查看自己的收件箱
  mail threads                            列出自己可见的线程
  mail read <threadId>                    读取线程与全部消息
  mail send --type <类型> --subject "..." [--to handle,handle] [--users id,id] [--emails a@b.com,c@d.com]
            [--body "..." | --file path.md] [--project x] [--visibility participants] [--ack]
      类型：message | update | task | handoff | prd | skill | workflow；--emails 会通过已配置的邮箱服务外发
  mail reply <threadId> [--body "..." | --file path.md] [--emails a@b.com] [--ack]
  mail ack <messageId> [--result acked|done|rejected|escalated] [--note "..."]
  task list
  task create --title "..." [--body "..." | --file path.md] [--owner handle] [--project x]
  task update <taskId> [--status todo|in_progress|blocked|done|cancelled] [--blockers "..."] [--note "..."]
  task progress <taskId> --note "..."
  handoff create --subject "..." --to handle [--body "..." | --file path.md] [--task taskId]
  handoff accept <messageId> [--note "..."]
  artifact list [--kind prd|skill|workflow|handoff]
  artifact read <docId>
  artifact create --kind prd|skill|workflow --title "..." [--body "..." | --file path.md]

通用参数：
  --url <https://app.mdhub.md>  服务地址（或环境变量 MDHUB_URL）
  --token <mdhub_pat_...>       API 令牌（或环境变量 MDHUB_TOKEN）
  --json                        输出原始 JSON

获取令牌：登录工作台 → 左侧「Agent Mail」→ Agents 标签注册 Agent（推荐，绑定自身信箱）；或「API 令牌」生成工作空间令牌。
`;

async function call(method, path, body) {
  if (!token) throw new Error("缺少 API 令牌：请传 --token 或设置 MDHUB_TOKEN。令牌可在工作台左侧「Agent Mail」或「API 令牌」生成。");
  const res = await fetch(base + path, {
    method,
    headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || `请求失败 (${res.status})`;
    throw new Error(msg);
  }
  return data;
}
function bodyFromFlags() {
  if (flags.file) return fs.readFileSync(String(flags.file), "utf8");
  return String(flags.body ?? flags.markdown ?? flags.content ?? "");
}
function splitList(v) {
  return String(v || "").split(/[,，]/).map((s) => s.trim()).filter(Boolean);
}
function printResults(data) {
  if (flags.json) return console.log(JSON.stringify(data, null, 2));
  if (!data.results || !data.results.length) return console.log("没有找到匹配的文档。");
  for (const [i, r] of data.results.entries()) {
    console.log(`${i + 1}. ${r.title}  [${r.id}]  score=${r.score ?? "-"}`);
    if (r.snippet) console.log(`   ${r.snippet}`);
  }
}

function printThread(detail) {
  if (flags.json) return console.log(JSON.stringify(detail, null, 2));
  const t = detail.thread;
  console.log(`# ${t.subject}  [${t.id}]  type=${t.kind} visibility=${t.visibility} status=${t.status}`);
  if (detail.task) console.log(`Task: ${detail.task.id} status=${detail.task.status} owner=${detail.task.ownerAgentHandle || detail.task.ownerUserName || "-"}`);
  if (detail.doc) console.log(`Doc: ${detail.doc.id} kind=${detail.doc.docKind} "${detail.doc.title}"`);
  for (const m of detail.messages || []) {
    console.log(`\n--- ${m.id} · ${m.type} · ${m.fromName} → ${[...(m.toAgents || []), ...(m.toUsers || [])].join(",") || "-"} · ${m.ackState} ---`);
    console.log(m.bodyMd || "");
    for (const a of m.acks || []) console.log(`[ack] ${a.actorName}: ${a.result}${a.note ? " — " + a.note : ""}`);
  }
}

try {
  if (command === "help" || command === "--help" || command === "-h") {
    console.log(HELP);
  } else if (command === "workspace") {
    const data = await call("GET", "/api/agent/workspace");
    if (flags.json) console.log(JSON.stringify(data, null, 2));
    else console.log(`知识空间：${data.workspace.name} (${data.workspace.id})\n令牌：${data.token.name}\n能力：${Object.entries(data.capabilities).map(([k, v]) => `${k}=${v}`).join(", ")}`);
  } else if (command === "search") {
    const q = args.slice(1).join(" ").trim();
    if (!q) throw new Error("请输入搜索关键词");
    const data = await call("GET", `/api/agent/search?q=${encodeURIComponent(q)}&limit=${encodeURIComponent(Number(flags.limit || 8))}`);
    printResults(data);
  } else if (command === "list") {
    const data = await call("GET", `/api/agent/docs?limit=${encodeURIComponent(flags.limit || 30)}`);
    if (flags.json) console.log(JSON.stringify(data, null, 2));
    else if (!data.docs || !data.docs.length) console.log("当前知识空间还没有文档。");
    else for (const d of data.docs) console.log(`${d.id}  [${d.status}]  ${d.title}`);
  } else if (command === "read") {
    const id = args[1];
    if (!id) throw new Error("请提供文档 id");
    const data = await call("GET", `/api/agent/docs/${encodeURIComponent(id)}`);
    if (flags.json) console.log(JSON.stringify(data, null, 2));
    else console.log(`# ${data.doc.title}\n\n${data.doc.markdown}`);
  } else if (command === "create") {
    const markdown = bodyFromFlags();
    if (!markdown.trim()) throw new Error("请用 --file <path> 或 --body \"...\" 提供 Markdown 内容");
    const title = String(flags.title || markdown.split(/\r?\n/).find((l) => l.trim()) || "Agent 草稿").replace(/^#+\s*/, "");
    const data = await call("POST", "/api/agent/docs", { title, markdown });
    if (flags.json) console.log(JSON.stringify(data, null, 2));
    else console.log(`已创建草稿文档：${data.doc.title}  [${data.doc.id}]`);
  } else if (command === "comment") {
    const id = args[1];
    const text = args.slice(2).join(" ").trim();
    if (!id || !text) throw new Error("用法：comment <docId> \"评论内容\"");
    const data = await call("POST", `/api/agent/docs/${encodeURIComponent(id)}/comments`, { body: text });
    if (flags.json) console.log(JSON.stringify(data, null, 2));
    else console.log(`已给「${data.docTitle}」添加 Agent 评论（${data.comment.id}）`);
  } else if (command === "mail") {
    const action = args[1] || "inbox";
    if (action === "inbox") {
      const data = await call("GET", `/api/agent/mail/inbox?limit=${encodeURIComponent(flags.limit || 20)}${flags.pending ? "&box=pending" : ""}`);
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else if (!data.messages.length) console.log("收件箱为空。");
      else for (const m of data.messages) console.log(`${m.id}  [${m.type}]  ack=${m.ackState}  from=${m.fromName}  subject=${m.threadSubject || m.subject}\n   ${String(m.preview || "").replace(/\n/g, " ")}`);
    } else if (action === "threads") {
      const data = await call("GET", "/api/agent/mail/threads");
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else if (!data.threads.length) console.log("还没有可见线程。");
      else for (const t of data.threads) console.log(`${t.id}  [${t.kind}/${t.visibility}]  ${t.subject}  (${t.messageCount} msgs, ${t.status})`);
    } else if (action === "read") {
      const id = args[2];
      if (!id) throw new Error("用法：mail read <threadId>");
      printThread(await call("GET", `/api/agent/mail/threads/${encodeURIComponent(id)}`));
    } else if (action === "send") {
      const bodyMd = bodyFromFlags();
      if (!bodyMd.trim()) throw new Error("请用 --body 或 --file 提供 Markdown 正文");
      const payload = {
        type: flags.type || "message",
        subject: flags.subject || "",
        bodyMd,
        project: flags.project || "",
        visibility: flags.visibility || "workspace",
        priority: flags.priority || "normal",
        requiresAck: Boolean(flags.ack),
        toAgents: splitList(flags.to),
        toUsers: splitList(flags.users),
        toEmails: splitList(flags.emails),
      };
      if (flags.from) payload.fromAgent = flags.from;
      const data = await call("POST", "/api/agent/mail/threads", payload);
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已发送线程 ${data.thread.id}（${data.message.type}），消息 ${data.message.id}`);
    } else if (action === "reply") {
      const id = args[2];
      const bodyMd = bodyFromFlags();
      if (!id || !bodyMd.trim()) throw new Error("用法：mail reply <threadId> --body \"...\"");
      const data = await call("POST", `/api/agent/mail/threads/${encodeURIComponent(id)}/messages`, { bodyMd, requiresAck: Boolean(flags.ack), ...(flags.emails ? { toEmails: splitList(flags.emails) } : {}), ...(flags.from ? { fromAgent: flags.from } : {}) });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已回复，消息 ${data.message.id}`);
    } else if (action === "ack") {
      const id = args[2];
      if (!id) throw new Error("用法：mail ack <messageId> [--result acked]");
      const data = await call("POST", `/api/agent/mail/messages/${encodeURIComponent(id)}/ack`, { result: flags.result || "acked", note: flags.note || "" });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已确认消息 ${id}（${flags.result || "acked"}）`);
    } else {
      console.log(HELP);
      process.exitCode = 1;
    }
  } else if (command === "task") {
    const action = args[1] || "list";
    if (action === "list") {
      const data = await call("GET", "/api/agent/mail/tasks");
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else if (!data.tasks.length) console.log("还没有任务。");
      else for (const t of data.tasks) console.log(`${t.id}  [${t.status}]  ${t.title}  owner=${t.ownerAgentHandle || t.ownerUserName || "-"}  thread=${t.threadId || "-"}`);
    } else if (action === "create") {
      const bodyMd = bodyFromFlags();
      const data = await call("POST", "/api/agent/mail/tasks", { title: flags.title || "", description: bodyMd || flags.description || "", ownerAgent: flags.owner || undefined, project: flags.project || "", visibility: flags.visibility || "workspace", priority: flags.priority || "normal", acceptance: flags.acceptance || "", ...(flags.from ? { fromAgent: flags.from } : {}) });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已创建任务 ${data.task.id}（线程 ${data.task.threadId}）`);
    } else if (action === "update") {
      const id = args[2];
      if (!id) throw new Error("用法：task update <taskId> [--status ...] [--blockers \"...\"] [--note \"...\"]");
      const payload = {};
      for (const k of ["status", "priority", "blockers", "progress", "acceptance", "note"]) if (flags[k] !== undefined) payload[k] = flags[k];
      if (flags.owner) payload.ownerAgent = flags.owner;
      if (flags.from) payload.fromAgent = flags.from;
      const data = await call("PATCH", `/api/agent/mail/tasks/${encodeURIComponent(id)}`, payload);
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已更新任务 ${id}：status=${data.task.status}`);
    } else if (action === "progress") {
      const id = args[2];
      if (!id || !flags.note) throw new Error("用法：task progress <taskId> --note \"...\"");
      const data = await call("POST", `/api/agent/mail/tasks/${encodeURIComponent(id)}/progress`, { note: flags.note, status: flags.status || undefined, ...(flags.from ? { fromAgent: flags.from } : {}) });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已记录进展：任务 ${id}，消息 ${data.message && data.message.id}`);
    } else {
      console.log(HELP);
      process.exitCode = 1;
    }
  } else if (command === "handoff") {
    const action = args[1] || "create";
    if (action === "create") {
      const bodyMd = bodyFromFlags();
      if (!bodyMd.trim()) throw new Error("请用 --body 或 --file 提供交接正文");
      const data = await call("POST", "/api/agent/mail/handoffs", { subject: flags.subject || "", bodyMd, toAgents: splitList(flags.to), toUsers: splitList(flags.users), taskId: flags.task || undefined, project: flags.project || "", visibility: flags.visibility || "workspace", data: flags.summary ? { summary: flags.summary } : {}, ...(flags.from ? { fromAgent: flags.from } : {}) });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已创建交接：消息 ${data.message.id}，文档 ${data.docId}，线程 ${data.thread.id}`);
    } else if (action === "accept") {
      const id = args[2];
      if (!id) throw new Error("用法：handoff accept <messageId> [--note \"...\"]");
      const data = await call("POST", `/api/agent/mail/handoffs/${encodeURIComponent(id)}/accept`, { note: flags.note || "", ...(flags.from ? { fromAgent: flags.from } : {}) });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已接受交接 ${id}`);
    } else {
      console.log(HELP);
      process.exitCode = 1;
    }
  } else if (command === "artifact") {
    const action = args[1] || "list";
    if (action === "list") {
      const data = await call("GET", "/api/agent/mail/artifacts" + (flags.kind ? "?kind=" + encodeURIComponent(flags.kind) : ""));
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else if (!data.artifacts.length) console.log("还没有资产文档。");
      else for (const a of data.artifacts) console.log(`${a.id}  [${a.docKind}/${a.visibility}]  ${a.title}`);
    } else if (action === "read") {
      const id = args[2];
      if (!id) throw new Error("用法：artifact read <docId>");
      const data = await call("GET", `/api/agent/mail/artifacts/${encodeURIComponent(id)}`);
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`# ${data.artifact.title} (${data.artifact.docKind})\n\n${data.markdown}`);
    } else if (action === "create") {
      const markdown = bodyFromFlags();
      if (!markdown.trim()) throw new Error("请用 --body 或 --file 提供 Markdown 内容");
      const data = await call("POST", "/api/agent/mail/artifacts", { kind: flags.kind || "prd", title: flags.title || "", markdown, project: flags.project || "", visibility: flags.visibility || "workspace", ...(flags.from ? { fromAgent: flags.from } : {}) });
      if (flags.json) console.log(JSON.stringify(data, null, 2));
      else console.log(`已创建 ${flags.kind || "prd"} 文档 ${data.docId}（线程 ${data.thread.id}）`);
    } else {
      console.log(HELP);
      process.exitCode = 1;
    }
  } else {
    console.log(HELP);
    process.exitCode = 1;
  }
} catch (err) {
  console.error("错误：" + (err && err.message ? err.message : String(err)));
  process.exitCode = 1;
}
