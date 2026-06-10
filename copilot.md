# CopilotKit 集成方案

## 两个核心概念区分

### 1. CopilotKit MCP Server

- **用途**: AI 编码辅助工具，为 Claude Code 等开发环境提供 CopilotKit 文档知识和代码提示
- **使用者**: 开发者（写代码时）
- **是否必选**: ❌ 不是必选的，仅方便开发时获得智能辅助
- **接入方式**: `claude mcp add --transport sse copilotkit-mcp https://mcp.copilotkit.ai/sse`

### 2. CopilotKit SDK

- **用途**: 前端 + 后端集成库，给应用添加 AI Agent 能力（聊天、表单填充、Generative UI 等）
- **使用者**: 终端用户（使用产品时）
- **是否必选**: ✅ 如果要集成 AI 功能就需要它
- **核心包**: `@copilotkit/react-core`、`@copilotkit/react-ui`、`@copilotkit/runtime`
- **多平台支持**: React、Angular、Vue、React Native、Slack、Teams

---

## 架构方案：Java 后端 + CopilotKit

由于 `@copilotkit/runtime` 是 Node.js 专用包，Java 后端需要配合以下方案之一：

### 方案 1：Java 后端 + Node.js 轻量侧车（推荐）

```
Vue 前端 ←→ Java 后端 (业务 API)
                  ↕ HTTP/gRPC
            Node.js 侧车 (只跑 @copilotkit/runtime)
                  ↕ SSE
            CopilotKit MCP Server / 自有 Agent
```

- Java 负责：业务逻辑、数据库、权限
- Node.js 侧车：几十行代码跑 `@copilotkit/runtime`，连接 MCP Server 和前端通信
- **优点**: 功能完整，Java 不受影响

### 方案 2：Java 直接消费 SSE（轻量）

```
Vue 前端 ←→ Java 后端
                  ↕ SSE
            CopilotKit MCP Server
```

- Java 用 `HttpClient` 或 Spring WebFlux `WebClient` 直连 MCP SSE 端点
- **缺点**: 失去 Runtime 的 agent 编排能力，需自行管理状态和工具编排

### 方案 3：CopilotKit Cloud（最省事）

```
Vue 前端 ←→ Java 后端 (API 代理)
                  ↕ HTTP
            CopilotKit Cloud (托管 Runtime)
                  ↕ SSE
            CopilotKit MCP Server
```

- Java 零额外负担，全走 HTTP 调用 CopilotKit Cloud

---

## 联动修改实现模式

核心机制：**CopilotReadable** + **CopilotAction** + **Shared State**

```typescript
// 1. 把表单状态暴露给 AI
useCopilotReadable({
  description: "表单字段及当前值",
  value: formState,
});

// 2. 定义 AI 可以调用的动作（联动修改）
useCopilotAction({
  name: "updateFields",
  handler: async (params) => {
    // AI 根据业务规则，一次性返回所有需要联动的字段
    form.setValue("province", params.province);
    form.setValue("city", params.city);         // 联动更新
    form.setValue("district", params.district); // 联动更新
  },
});
```

**工作流程**:

1. 用户在聊天中说"改成广东省"
2. Agent 通过 `CopilotReadable` 感知当前表单上下文
3. Agent 推理出需要联动修改 `province`、`city`、`district`、`zipCode` 等字段
4. 调用 `CopilotAction` 一次性全部更新到表单
5. Shared State 保障 UI 和 Agent 状态实时同步

---

## CopilotKit SDK 核心功能一览

| 功能 | 说明 | Vue 支持 |
|---|---|---|
| Chat UI | 自定义聊天界面，消息流式、工具调用 | ✅ |
| Generative UI | Agent 动态生成 UI 组件实时渲染 | ✅ (AG-UI) |
| Shared State | Agent 和 UI 实时同步状态 | ✅ |
| Human-in-the-Loop | Agent 暂停，等待用户确认/修改 | ✅ |
| CopilotReadable | 前端状态暴露给 AI | ✅ |
| CopilotAction | 定义 AI 可调用的前端动作 | ✅ |
| Backend Tool Rendering | 后端工具返回 UI 组件在前端渲染 | ✅ |
| Threads + Persistence | 会话持久化，跨 session 恢复 | ✅ |
| 多平台分发 | 同一 Agent 同时跑在 Web/Slack/Teams/Mobile | ✅ |
