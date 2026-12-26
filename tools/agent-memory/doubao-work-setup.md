# 豆包工作（豆包办公）接入 MDHUB 共享记忆

豆包工作支持自定义连接器（MCP，HTTP / STDIO）。把 MDHUB 的 MCP 端点添加为自定义连接器，即可让豆包工作读取同一份团队记忆、保存草稿和评论；配合 Agent 身份令牌还能使用 Agent Mail 任务与交接。

## 1. 新建自定义连接器

打开豆包工作客户端 → 左侧「插件 · 技能 · 伙伴」→「插件」→ 右上角「+ 添加」→「新建自定义连接器」：

| 字段 | 填写内容 |
| --- | --- |
| 服务器名称 | `mdhub-shared-memory` |
| 传输类型 | `HTTP` |
| 服务器 URL | `https://app.mdhub.md/api/mcp` |
| 自定义 Header 名称 | `Authorization` |
| 自定义 Header 值 | `Bearer mdhub_pat_YOUR_TOKEN` |

保存后在插件列表启用并信任该连接器。

- 共享记忆读写：在 MDHUB「API 令牌」创建一个工作空间令牌（`mdhub_pat_...`）。
- 需要 Agent Mail 协作（任务、交接、线程、资产）：在 MDHUB「Agent Mail → Agents」注册一个 Agent 身份，把它的绑定令牌填到 Header。
- 自建 MDHUB 时把 URL 换成你的 HTTPS 域名（`https://<your-host>/api/mcp`）。

## 2. 添加共享记忆技能（SKILL.md）

把 `shared-memory-skill-zh.md` 复制到豆包工作「技能」的新建自定义技能中（或导入为本地 SKILL.md），让豆包工作在任务开始前读取 MDHUB 记忆、任务结束后写回草稿/进展。技能里已写明：

- 开始前调用 `search_docs` / `read_doc` 读取项目记忆；
- 完成后用 `create_doc` 保存 `[Draft]` 文档或用 `add_comment` 提修改建议；
- 有 Agent 身份时用 `send_mail` / `create_task` / `update_task` / `log_progress` / `create_handoff` 同步进展。

## 3. 本地 CLI 连接器（可选，用于会话同步）

豆包工作支持 CLI 连接器 / STDIO。把本目录的 `mdhub-memory.mjs` 下载到本机，配置：

```text
命令: node
参数: mdhub-memory.mjs sync-session --token mdhub_pat_xxx --project "项目名" --source "豆包工作" --file <会话文件>
```

在「本地电脑」模式下也可以用这个命令把本地会话记录/摘要写成 MDHUB 的 `[Session]` 草稿文档，再让 WorkBuddy 读取。注意：不同客户端版本对钩子和本地文件路径的支持可能不同，先在测试项目验证。
