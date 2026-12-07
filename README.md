# Naiyael · 算法与日常

[naiyael.com](https://naiyael.com) 的源码仓库 —— 基于 **Vue 3 / VitePress + Cloudflare Workers Static Assets + D1** 构建的个人博客与边缘全栈内容管理站。

静态前台由 Cloudflare 边缘 CDN 直接下发，文章、内置页面、置顶排序与常用栈持久化保存在 D1 数据库中，在管理后台修改发布即可秒级同步生效，无需重新构建。全站采用统一设计的**我的世界《书与笔》光影手札主题**：2K 60fps 运河光影视频背景搭配石洗白桦纸卡片、阶梯式体素投影与烫金置顶折角。

<p align="center">
  <a href="https://naiyael.com"><strong>在线访问 naiyael.com</strong></a>
  &nbsp;·&nbsp;
  <a href="#界面预览">界面预览</a>
  &nbsp;·&nbsp;
  <a href="#核心特性">核心特性</a>
  &nbsp;·&nbsp;
  <a href="#本地开发与验证">本地开发</a>
  &nbsp;·&nbsp;
  <a href="#部署到-cloudflare-workers">部署指南</a>
</p>

![首页预览 — 我的世界《书与笔》光影手札主题](./assets/screenshots/home.png)

---

## 界面预览

### 长文阅读与多级目录
![长文阅读与多级目录](./assets/screenshots/article.png)

### OJ 实时看板（Codeforces）
![Codeforces 实时看板](./assets/screenshots/codeforces.png)

### 在线内容管理后台（`/admin.html`）
![在线内容管理后台](./assets/screenshots/admin.png)

---

## 核心特性

### 视觉与阅读体验
- **《书与笔》主题统一设计**：全站前台与 `/admin.html` 后台共享石洗白桦纸色板、云杉木石描边、苔藓绿主色与做旧古铜点缀，搭配 2K 60fps 我的世界光影运河视频背景与静态海报回退。
- **极简浮岛顶栏**：与正文区等宽对齐，左侧仅保留 `Naiyael` 衬线字标，右侧提供行内展开的全文检索（支持 `Ctrl+K` / `/` 快捷键），页面向下滚动时自动柔和淡隐。
- **沉浸式长文阅读**：自动提取 6 级标题生成右侧粘性目录与滚动高亮；内置字数与阅读时间估算、`highlight.js`（C++ / Python / JS / Bash / SQL 等）语法高亮与一键复制、数据表横向滚动容器，以及中文全角标点紧邻 `**加粗**` 兼容修正。

### 边缘全栈与在线 CMS
- **免重建动态发布**：静态资源由 Cloudflare Workers Static Assets 直出，`/api/*` 与 `/media/*` 由 Worker 接管并与 D1 交互。
- **清晰的后台三工作区（`/admin.html`）**：
  - **文章**：卡片网格支持拖拽排序（含键盘 `Alt + ↑ / ↓`）、置顶置前、自由输入自定义分类、Markdown 分栏实时预览，状态精简为**已发布 / 回收站**两态（支持恢复与标题二次确认彻底删除）。
  - **内置页面**：独立维护 `/about.html`、`/codeforces.html`、`/luogu.html` 的正文与简介，不混入文章流与分类统计。
  - **常用栈**：拖拽调整首页侧栏「常用栈」顺序与显示状态，内置 Devicon 技术图标并支持自定义外链。
- **安全与并发保护**：支持**管理密码（PBKDF2 哈希校验 + 签名 `HttpOnly` Cookie + 登录限流）**与 **Cloudflare Zero Trust Access（RS256 JWT 验签）**双模式鉴权；写入强制校验管理员身份与同源 `Origin`，并发编辑带有 `version` 乐观锁防覆盖。
- **图片与备份**：正文配图默认支持 `https://` 外部图床或站内 `/images/` 路径（无需开通 R2 绑卡）；如后续启用 R2，在 [wrangler.jsonc](./wrangler.jsonc) 中取消 `r2_buckets` 注释即可开启本地上传与未引用/回收站图片隐私门控。后台支持一键导出与导入完整 JSON 备份。

### OJ 战绩自动同步
- 前台打开时每 60 秒轮询同源接口，Worker 侧使用内存 + `caches.default` 双层缓存（60 秒刷新）并合并并发上游请求；上游波动时自动保留上次成功数据或回退至仓库内嵌快照 `src/data/*.json`。
- **首页侧栏**：综合展示 `OJ 战绩`（分段式经验条风格专题进度 + 洛谷热力图）与工作台格栅「常用栈」。
- **Codeforces（`qiushan233`）**：同步 Rating、历史曲线、近期提交、通过题目与算法标签（请求节流间隔 ≥ 2.1 秒）。
- **洛谷（`1589332`）**：解析公开练习页数据，统计通过率、咕值、难度分布与题单。

---

## 站点路由与目录结构

| 路由 | 说明 |
| --- | --- |
| `/` | 首页（精选文章流、初音未来形象卡入口、OJ 战绩、常用栈与分类标签） |
| `/journal.html` | 全部文章归档，支持按自定义分类与标签筛选 |
| `/post.html?id=<uuid>` | 长文阅读页（正文渲染、多级目录、阅读统计） |
| `/codeforces.html` / `/luogu.html` | Codeforces 与洛谷独立数据看板 |
| `/about.html` | 关于我（点击首页形象卡直达，正文可在后台「内置页面」修改） |
| `/categories.html` / `/tags.html` | 文章分类与热门标签索引 |
| `/admin.html` | 在线内容管理后台 |

```text
.
├── assets/screenshots/       # README 展示截图（不打入 VitePress 构建产物）
├── db/                       # Drizzle ORM 数据表定义（schema.ts）
├── drizzle/                  # D1 SQL 迁移文件
├── docs/                     # VitePress 页面入口、主题组件与静态资源
│   ├── .vitepress/theme/     # Vue 组件与《书与笔》主题样式表
│   └── public/               # 视频背景、海报、图标与响应头规则
├── src/                      # 前后端共享模型、排序逻辑与 OJ 回退快照
├── worker/                   # Cloudflare Worker 入口、REST API、鉴权与 OJ 同步
├── scripts/                  # 手动同步 OJ 回退快照脚本
└── tests/                    # 40 项 Node 原生单元测试
```

---

## 本地开发与验证

1. **安装依赖并准备本地变量**：
   ```bash
   npm install
   cp .dev.vars.example .dev.vars
   ```
   编辑 `.dev.vars`，至少设置 `ADMIN_PASSWORD`（已被 `.gitignore` 忽略，切勿提交）。

2. **构建前台、应用本地 D1 迁移并启动预览**：
   ```bash
   npm run preview
   ```
   启动后访问 `http://127.0.0.1:8787`（后台为 `http://127.0.0.1:8787/admin.html`）。

3. **常用命令**：
   - `npm run dev:theme`：单独调试 VitePress 主题热重载
   - `npm run build`：仅构建静态站点到 `dist/`
   - `npm run db:generate`：修改 `db/schema.ts` 后生成新 SQL 迁移（已应用的迁移请勿修改）
   - `npm run sync`：手动更新仓库内嵌的 OJ 回退快照 `src/data/*.json`（支持 `--watch`）
   - `npm test`：运行全部 **40 项单元测试**（覆盖密码/PBKDF2/CF Access JWT 鉴权、外链校验与 R2 门控、回收站隔离、乐观锁、拖拽排序、常用栈、OJ 同步及 Markdown 目录与 CJK 加粗渲染）

---

## 部署到 Cloudflare Workers

### 方式一：连接 GitHub 自动部署（推荐）

1. 在 Cloudflare 控制台进入 **Workers & Pages → Create → Workers → Import a repository**，关联 `Naiyael/My-blog` 的 `main` 分支。
2. 配置构建与部署命令：
   - **Build command**：`npm run build`
   - **Deploy command**：`npx wrangler deploy`
3. 确认已创建名为 `naiyael-blog-db` 的 D1 数据库（Wrangler 首次部署也会自动创建），并执行一次远程迁移初始化表结构：
   ```bash
   npx wrangler login
   npm run db:migrate:remote
   ```
   > 也可以把 Deploy command 设为 `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`，每次推送自动应用新迁移。
4. 在 Worker 的 **Settings → Variables and Secrets** 中配置密钥：
   - **必选（密码登录开箱即用）**：
     - `ADMIN_PASSWORD`：管理后台登录密码（支持明文或 PBKDF2 哈希格式）
     - `SESSION_SECRET`（推荐）：32 位以上随机字符串，用于签发 `HttpOnly` 登录态 Cookie，更换即可使旧会话失效
   - **可选（启用 Cloudflare Zero Trust Access）**：
     - `CF_ACCESS_TEAM_DOMAIN`：如 `https://<your-team>.cloudflareaccess.com`
     - `CF_ACCESS_AUD`：Zero Trust Access 应用的 Application Audience (AUD) Tag
     - `SITE_ADMIN_EMAIL`：允许进入后台的管理员邮箱

### 方式二：本地 CLI 一键部署

```bash
npx wrangler login
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
npm run deploy
npm run db:migrate:remote
```

> **数据备份**：除在 `/admin.html` 右上角一键「导出备份 / 导入备份」JSON 外，也可以随时通过 CLI 导出完整 D1 快照：
> `npx wrangler d1 export naiyael-blog-db --remote --output=backup.sql`

---

## 致谢与许可

- 技术栈基于 [VitePress](https://vitepress.dev/)、[vitepress-theme-teek](https://github.com/Kele-Bingtang/vitepress-theme-teek)（许可证见 `research/TEEK-LICENSE.txt`）与 [Devicon](https://devicon.dev/)（许可证见 `research/DEVICON-LICENSE.txt`），更多素材署名说明见 [docs/sources.md](./docs/sources.md)。
- `old` 分支保留了迁移至 Cloudflare Workers + D1 前的历史版本。
- 请勿将 `.dev.vars`、本地数据库文件或任何运行时密钥提交至仓库。
