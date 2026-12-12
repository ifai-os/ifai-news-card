# AI 排版工坊（原 NoteSnap 海报生成器）

把文章、新闻清单排成可分享的长图、海报、封面和公众号图文。左边贴原文，中间实时预览，右边选版式、主题和画布。

## 功能

- **五种版式**（`layouts.ts`）：每种有自己的 AI 排版提示词、不调用模型的「快速排版」规则、默认画布和示例。
  - 要闻清单：多条新闻一条一行带链接（原来的海报）。
  - 文章长图：标题、导语、带编号的小标题、金句，杂志式长图；可「复制为公众号排版」（只用行内样式，粘进公众号后台即可）。
  - 金句卡片：一句话放大配出处，默认 1:1。
  - 封面大字：大标题加高亮、副标题、要点和 #标签，默认 3:4（小红书）。
  - 分页图文：用 `---` 分页，一次导出多张，适合轮播。
- **十五套主题**：原有 8 套，加 IFAI 红、报刊黑白、终端绿、留白、杂志蓝、莫兰迪、午夜墨。每套带纯色值（`palette`），封面、金句和公众号排版用。
- **画布**：长图、3:4、1:1、9:16；固定比例的画布按 1080 宽导出。
- **快速排版**：不调用模型、按版式规则整理原文，模型不可用时也能用。
- 原有的水印、头像署名、「手气不错」AI 主题照旧。

## 排版模型

默认用 Mac Studio 上的模型入口（`ifai` 仓库 `scripts/llm-gateway/`），模型名 `auto/gemini-4-hydrogen`，由 Studio 本机的 agy（Antigravity 订阅）回答：

- 每月成本 0 元（订阅自带额度）。和网站共用 agy 每天的上限（网站入口默认每天 1000 次），一次一个、两次至少隔 30 秒，所以一次排版通常几秒，网站请求多的时候要等 1 到 2 分钟（2026-12-12 实测最长 118 秒）。
- 没选本地千问：Studio 上的千问是 `qwen4-35b-a3b-dealign`，它的许可只允许新闻流水线用（站长 2026-12-11），被别的程序调用会触发看门狗告警。本地还有 Gemma 4 26B 可选，同样 0 元，留作备选：网关的 `/models` 里有什么，顶部的模型下拉框就能选什么。

调用路径：浏览器只请求同源的 `/api/llm`，由开发服务器（`vite.config.ts`）或 Docker 里的 nginx 转给 `LLM_BASE_URL`，并在服务端加上 `LLM_API_KEY`，密钥不进浏览器。原文放进 `<untrusted_source>` 包裹再交给模型。

## 🛠️ 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 6
- **样式系统**：Tailwind CSS
- **模型调用**：OpenAI 兼容接口（fetch），经同源 `/api/llm` 转发
- **图标库**：Lucide React
- **Markdown 渲染**：`react-markdown`
- **图片导出**：`html-to-image`

---

## 🚀 快速上手 (本地运行)

### 1. 克隆仓库

```bash
git clone https://github.com/your-username/notesnap-ai-card-generator.git
cd notesnap-ai-card-generator
```

### 2. 安装依赖

推荐使用 Node.js 18+ 环境：

```bash
npm install
# 或者使用 pnpm / yarn / bun
# pnpm install
# bun install
```

### 3. 配置环境变量

```bash
cp .env.example .env
```

在 `.env` 里填 `LLM_BASE_URL`（到 `/v1` 为止）和 `LLM_API_KEY`。这两个变量不带 `VITE_` 前缀，只在服务端用。不配也能用「快速排版」。

### 4. 启动本地开发服务

```bash
npm run dev
```

在浏览器中打开 `http://localhost:3000` 即可开始使用。

### 5. 构建生产版本

```bash
npm run build
```

打包构建产物将输出在 `dist/` 目录下。

### 6. 使用 Docker 稳定运行

```bash
cp .env.example .env   # 填 LLM_BASE_URL、LLM_API_KEY
docker compose up -d --build
```

默认地址 `http://localhost:8080`，健康检查 `/healthz`。nginx 配置在 `docker/templates/default.conf.template`，启动时用环境变量填好模型地址和密钥。

### 7. 检查

```bash
npm run check   # 类型检查 + 单元测试 + 构建
```

---

## 📂 项目目录结构

```text
├── components/          # UI 业务组件
│   ├── Controls.tsx     # 右侧控制面板（主题、排版、水印、底栏）
│   ├── Editor.tsx       # 左侧文本输入与 Markdown 编辑器
│   └── PreviewCard.tsx  # 中间卡片实时预览与海报渲染组件
├── services/
│   └── layoutModel.ts   # 模型调用（经 /api/llm）、模型列表、热点与主题生成
├── assets/              # 静态资源文件与默认头像
├── layouts.ts           # 五种版式：提示词、快速排版规则、画布、示例
├── App.tsx              # 应用主界面与全局状态编排
├── constants.ts         # 预设主题、兜底模型列表与初始文本
├── types.ts             # TypeScript 类型定义
├── .env.example         # 环境变量示例文件（防泄露模版）
├── .gitignore           # Git 忽略配置（已忽略所有密钥与构建产物）
├── index.html           # 页面 HTML 入口
├── package.json         # 项目依赖与运行脚本
└── vite.config.ts       # Vite 配置文件
```

---

## 🔒 安全说明

- `.env` 已在 `.gitignore` 里，不要提交。密钥只填在服务端变量 `LLM_API_KEY`，不要放进任何 `VITE_` 变量或 `runtime-config.js`（它们会下发给浏览器）。
- 旧的 `VITE_OPENAI_BASE_URL` + `VITE_OPENAI_API_KEY`（浏览器直连网关）仍然认，只适合本机自己用。

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 协议开源。欢迎自由 Fork、修改和分发。
