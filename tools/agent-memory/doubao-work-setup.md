# 豆包工作（豆包办公）接入 MDHUB 共享记忆

豆包工作支持自定义连接器（MCP，HTTP / STDIO）。把 MDHUB 的 MCP 端点添加为自定义连接器，即可让豆包工作读取同一份团队记忆、保存草稿和评论；配合 Agent 身份令牌还能使用 Agent Mail 任务与交接。

> 2026-12-27 在 Windows 真实客户端实测通过：豆包工作 2.40.x + WorkBuddy 5.13.4，两个客户端在同一个 MDHUB 知识空间完成双向会话读取与任务进展同步。

## 1. 新建自定义连接器

打开豆包工作客户端 → 左侧「插件 · 技能」→「插件」→ 右上角「+ 添加」→「新建自定义连接器」：

| 字段 | 填写内容 |
| --- | --- |
| 服务器名称 | `mdhub-shared-memory` |
| 传输类型 | `HTTP` |
| 服务器 URL | `https://app.mdhub.md/api/mcp` |
| 自定义 Header 名称 | `Authorization` |
| 自定义 Header 值 | `Bearer mdhub_pat_YOUR_TOKEN` |

点击「保存」后，对话框会先显示「安装中」，成功后提示「连接器已安装」。在「管理 → 连接器」里确认 `mdhub-shared-memory` 的开关已打开（显示在「个人」分组）。

注意：客户端会提示「自定义连接器仅支持在本地电脑中使用」。每台电脑分别配置一次即可。

- 共享记忆读写：在 MDHUB「API 令牌」创建一个工作空间令牌（`mdhub_pat_...`）。
- 需要 Agent Mail 协作（任务、交接、线程、资产）：在 MDHUB「Agent Mail → Agents」注册一个 Agent 身份，把它的绑定令牌填到 Header。
- 自建 MDHUB 时把 URL 换成你的 HTTPS 域名（`https://<your-host>/api/mcp`）。

## 2. 添加共享记忆技能（SKILL.md）

1. 下载 `mdhub-shared-memory-skill-zh.zip`（或英文 `mdhub-shared-memory-skill.zip`）。zip 根目录需包含带 YAML `name` 和 `description` 的 `SKILL.md`。
2. 打开豆包工作 →「插件 · 技能」→「技能」→ 右上角「添加」→「上传技能」，选择 zip 文件（也支持直接上传 `.md`）。
3. 提示「技能上传成功，安全检测完成后即可使用」后，在「管理 → 技能 → 个人」里确认 `Mdhub Shared Memory` 的开关已打开。
4. 开始任务时，在输入框下方点「技能」，选中 `mdhub-shared-memory`。连接启用后，Agent 会按技能说明调用连接器。

技能会要求 Agent：开工前用 `search_docs` / `read_doc` 读项目和最新 `[Session]` 草稿；完成后用 `create_doc` 保存 `[Draft]` / `[Session]` 草稿或用 `add_comment` 提修改建议；有 Agent 身份时用 `send_mail` / `create_task` / `update_task` / `log_progress` / `create_handoff` 同步进展。

## 3. 验证连接

新建对话并选中技能后，发送一条只读检查：

```text
请使用 mdhub-shared-memory：1) 调用 get_identity 返回 workspace、agent handle 和 email；2) 调用 search_docs 搜索一个项目关键词，列出前 3 个文档标题和 ID；不要修改任何文档。
```

对话里出现「正在使用 mdhub-shared-memory 获取身份信息 / Search documents ...」并返回工作空间与 Agent 信息，即表示连接器已生效。

## 4. WorkBuddy 对应配置（实测 5.13.4）

WorkBuddy 和豆包工作接同一个 MDHUB 工作空间即可共享记忆。WorkBuddy 侧实测步骤：

1. 编辑 `%USERPROFILE%\.workbuddy-ai\mcp.json`（参考 `mcp.json.example`）：`type` 为 `streamableHttp`，`url` 为 `https://app.mdhub.md/api/mcp`，`headers.Authorization` 为 `Bearer <Agent 绑定令牌>`。
2. 重启 WorkBuddy，打开 Plugin → Connectors → Add Custom Connector → Custom Connectors (MCP)。
3. 在 `mdhub-shared-memory` 旁点击 **Trust** 并打开开关。实测显示 **21/21 Tools Enabled**。
4. 把 `shared-memory-skill-zh.md` 放到 `%USERPROFILE%\.workbuddy-ai\skills\mdhub-shared-memory\SKILL.md`（或用 Plugin → Skills → Add Skill 导入），重启后在 Plugin → Skills → Installed → Custom 里确认 `mdhub-shared-memory`。

两个客户端建议各自使用独立的 Agent 身份绑定令牌（例如 `workbuddy@mail.mdhub.md` 和 `doubao-work@mail.mdhub.md`），这样 `get_identity`、任务进展、线程和交接都能区分来源。

## 5. 本地 CLI 连接器（可选，用于会话同步）

豆包工作支持 CLI 连接器 / STDIO。把本目录的 `mdhub-memory.mjs` 下载到本机，配置：

```text
命令: node
参数: mdhub-memory.mjs sync-session --token mdhub_pat_xxx --project "项目名" --source "豆包工作" --file <会话文件>
```

在「本地电脑」模式下也可以用这个命令把本地会话记录/摘要写成 MDHUB 的 `[Session]` 草稿文档，再让 WorkBuddy 读取。注意：不同客户端版本对钩子和本地文件路径的支持可能不同，先在测试项目验证。
