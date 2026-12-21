#!/usr/bin/env node
// MDHUB zero-dependency CLI for Agent API tokens.
// Usage:
//   MDHUB_TOKEN=mdhub_pat_xxx node tools/mdhub-cli.mjs search "交付确认" --url https://app.mdhub.md
//   node tools/mdhub-cli.mjs list --token ...
//   node tools/mdhub-cli.mjs read <docId> --token ...
//   node tools/mdhub-cli.mjs create --title "Agent 草稿" --file draft.md --token ...
//   node tools/mdhub-cli.mjs comment <docId> "请人工核对" --token ...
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
  MDHUB_TOKEN=mdhub_pat_xxx node tools/mdhub-cli.mjs <command> [options]

命令：
  search <query> [--limit 8]            混合检索知识空间文档
  list [--limit 30]                     列出文档
  read <docId>                          读取文档 Markdown 正文
  create --title "标题" --file draft.md 创建草稿文档（或 --markdown "..."）
  comment <docId> "评论内容"            给文档添加 Agent 评论
  workspace                             查看令牌所属空间与能力

通用参数：
  --url <https://app.mdhub.md>  服务地址（或环境变量 MDHUB_URL）
  --token <mdhub_pat_...>       API 令牌（或环境变量 MDHUB_TOKEN）
  --json                        输出原始 JSON

获取令牌：登录工作台 → 左侧「API 令牌」→ 生成令牌。
`;

async function call(method, path, body) {
  if (!token) throw new Error("缺少 API 令牌：请传 --token 或设置 MDHUB_TOKEN。令牌可在工作台左侧「API 令牌」生成。");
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

function printResults(data) {
  if (flags.json) return console.log(JSON.stringify(data, null, 2));
  if (!data.results || !data.results.length) return console.log("没有找到匹配的文档。");
  for (const [i, r] of data.results.entries()) {
    console.log(`${i + 1}. ${r.title}  [${r.id}]  score=${r.score ?? "-"}`);
    if (r.snippet) console.log(`   ${r.snippet}`);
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
    const limit = Number(flags.limit || 8);
    const data = await call("GET", `/api/agent/search?q=${encodeURIComponent(q)}&limit=${encodeURIComponent(limit)}`);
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
    const markdown = flags.file ? fs.readFileSync(String(flags.file), "utf8") : String(flags.markdown || flags.content || "");
    if (!markdown.trim()) throw new Error("请用 --file <path> 或 --markdown \"...\" 提供 Markdown 内容");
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
  } else {
    console.log(HELP);
    process.exitCode = 1;
  }
} catch (err) {
  console.error("错误：" + (err && err.message ? err.message : String(err)));
  process.exitCode = 1;
}
