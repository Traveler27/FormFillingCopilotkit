# FormFillingCopilotKit

AI 驱动的表单填写助手 — 基于 CopilotKit + DeepSeek 的智能表单填充应用。

## 技术栈

| 技术 | 用途 |
|------|------|
| **Next.js 15** (App Router, Turbopack) | 前端框架 |
| **React 19** | UI 组件 |
| **CopilotKit** (react-core, react-ui, runtime) | AI 对话运行时 |
| **DeepSeek Chat** | 底层 LLM（OpenAI 兼容 API） |
| **shadcn/ui** + Radix UI + Tailwind CSS 4 | UI 组件库 |
| **react-hook-form** + Zod | 表单处理与验证 |

## 项目结构

```
FormFillingCopilotkit/
├── app/
│   ├── api/
│   │   └── copilotkit/
│   │       └── route.ts          # CopilotKit API 路由（DeepSeek 适配器）
│   ├── globals.css               # 全局样式 (Tailwind CSS 4)
│   ├── layout.tsx                # 根布局（CopilotKit Provider）
│   └── page.tsx                  # 首页 — 安全事件报告表单
├── components/
│   ├── IncidentReportForm.tsx    # 安全事件报告表单主组件
│   └── ui/                       # shadcn/ui 组件
│       ├── button.tsx
│       ├── calendar.tsx
│       ├── card.tsx
│       ├── form.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── popover.tsx
│       ├── select.tsx
│       └── textarea.tsx
├── lib/
│   ├── prompt.ts                 # CopilotKit AI 助手指令（system prompt）
│   ├── user-info.ts              # 模拟用户信息数据
│   └── utils.ts                  # 工具函数 (cn 等)
├── .env                          # 环境变量（DEEPSEEK_API_KEY）
├── .gitignore
├── components.json               # shadcn/ui 配置
├── next.config.ts                # Next.js 配置
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── postcss.config.mjs
└── tsconfig.json
```

### 各部分功能

#### `app/api/copilotkit/route.ts`
CopilotKit 运行时 API 端点。通过 `DeepSeekAdapter`（继承 `OpenAIAdapter`）连接到 DeepSeek Chat API，使用 Chat Completions 模式（而非 Responses API）以确保兼容性。

#### `app/layout.tsx`
应用根布局，包裹 `<CopilotKit runtimeUrl="/api/copilotkit">` Provider，为所有子组件提供 AI 对话上下文。

#### `app/page.tsx`
首页，渲染安全事件报告表单和 AI 对话弹窗（`CopilotPopup`）。通过 `useCopilotReadable` 将用户信息注入 AI 上下文。

#### `components/IncidentReportForm.tsx`
安全事件报告表单，包含日期、严重等级、事件描述、受影响系统、处理状态等字段。支持 AI 自动填写。

#### `lib/prompt.ts`
CopilotKit AI 助手的 System Prompt，定义助手的填写流程和行为规则。

#### `lib/user-info.ts`
模拟用户信息数据（姓名、邮箱、电话、地址），实际项目中可替换为数据库查询。

## 快速开始

### 前置要求

- Node.js >= 18
- pnpm（推荐）或 npm

### 安装

```bash
pnpm install
```

### 配置环境变量

创建 `.env` 文件并填入 DeepSeek API Key：

```env
DEEPSEEK_API_KEY=sk-your-deepseek-api-key-here
```

> 如需切换其他 API Key 或模型，请同时修改 `app/api/copilotkit/route.ts` 中的 `baseURL` 和模型名称。

### 启动开发服务器

```bash
npm run dev
```

启动后访问 **http://localhost:3000**。

### 暂停 / 停止

在终端中按下 `Ctrl + C` 即可停止开发服务器。

## 启动/停止速查

| 操作 | 命令 |
|------|------|
| 启动 | `npm run dev` |
| 停止 | `Ctrl + C` |
| 构建 | `npm run build` |
| 生产模式 | `npm run build` → `npm start` |
| 代码检查 | `npm run lint` |

## 核心工作流

1. 用户打开页面，CopilotKit 弹窗自动弹出
2. AI 助手读取 `useCopilotReadable` 注入的用户信息
3. 用户通过对话告知事件信息（日期、描述等）
4. AI 调用后端 API（DeepSeek）生成响应并自动填写表单
5. 表单使用 react-hook-form + Zod 进行前端校验
6. 填写完成后用户可手动调整再提交

## 许可证

MIT