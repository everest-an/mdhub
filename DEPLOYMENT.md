# 多电脑部署权限（同一个 GitHub 账号）

本仓库属于 GitHub 账号 **`everest-an`**。GitHub 权限跟账号走，不跟某台电脑绑定；只要两台电脑都登录同一个 GitHub 账号，就都有 `everest-an/mdhub` 和 `everest-an/ai-fde-index` 的推送权限。网站通过 Vercel Git 集成自动部署：推送到 `everest-an/mdhub` 的 `main` 分支即可，电脑本身不需要保存 Vercel token。

## 第二台电脑的一次性设置

1. 安装 Git 与 GitHub CLI（`gh`）：
   ```bash
   # Windows (winget)
   winget install --id Git.Git
   winget install --id GitHub.cli
   ```
2. 用同一个 GitHub 账号登录并接入 Git：
   ```bash
   gh auth login          # GitHub.com → HTTPS → Login with a web browser；账号选 everest-an
   gh auth status         # 确认 Logged in to github.com account everest-an
   gh auth setup-git      # 让 git 使用 gh 的 GitHub 凭据
   ```
   本机（当前电脑）已确认：`gh` 登录账号为 `everest-an`，Git 全局凭据 helper 为 `gh auth git-credential`。
3. 克隆仓库：
   ```bash
   git clone https://github.com/everest-an/mdhub.git
   # 如需改 FDE-Bench / AI FDE Index：
   git clone https://github.com/everest-an/ai-fde-index.git
   ```
4. 正常提交并推送，Vercel 自动部署：
   ```bash
   git add -A
   git commit -m "your message"
   git push origin main
   ```
   等待 1–2 分钟，检查 https://mdhub.md/ 与本机改动是否生效。

> 若某台电脑需要代理才能访问 GitHub，请只在该电脑设置本地代理，不要提交到仓库：
> ```bash
> git config --local http.proxy http://127.0.0.1:9674
> # 或单次：git -c http.proxy=http://127.0.0.1:9674 push origin main
> ```

## Vercel 自动部署与手动部署

- **自动部署（推荐）：** 推送 `everest-an/mdhub` 的 `main` 分支即触发 Vercel 生产部署。两台电脑使用同一个 GitHub 账号即可，无需在本机登录 Vercel。
- **手动部署（可选）：** 如果需要在某台电脑直接运行 `vercel --prod`：
  ```bash
  npm install -g vercel
  vercel login           # 使用同一个 Vercel 账号；当前电脑 vercel whoami 已确认是 everest-an
  vercel link            # 在仓库根目录运行，选择团队 mdhub / 项目 mdhub（每台新电脑一次即可）
  vercel --prod
  ```
  说明：`.vercel/` 是每台电脑的本地项目关联（按 Vercel 官方建议不提交到仓库）；每台新电脑首次手动部署时运行一次 `vercel link` 即可，不会影响 GitHub 自动部署。当前电脑 `vercel whoami` 已登录为 `everest-an`（团队 `team_m98CeKIanBWglmpENBBAPqX0`，项目 `mdhub`）。
- Vercel 项目：`mdhub`（team `team_m98CeKIanBWglmpENBBAPqX0`）。`.vercel` 与 `.env*` 均在 `.gitignore` 中，不会提交。

## 不要提交到仓库

- GitHub token / PAT / SSH 私钥
- Vercel token
- `.env.local` 或任何 `.env*`
- 本机代理配置（`git config --local` 只在本机生效）

## 两台电脑通用检查清单

```bash
gh auth status                 # 必须是 everest-an
git remote -v                  # origin 应为 https://github.com/everest-an/mdhub.git
git pull --rebase origin main
git push origin main           # 触发 Vercel 自动部署
```

- `everest-an/mdhub`：官网静态站 + 文档 + 下载文件；推送 `main` 自动部署到 Vercel。
- `everest-an/ai-fde-index`：AI FDE 指数 / FDE-Bench 规范、数据、论文与结果；普通 GitHub 仓库，同样用 `everest-an` 账号推送即可。
