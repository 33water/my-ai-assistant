# AI 智能助手

基于 DeepSeek API 的智能对话助手，纯前端实现，无需后端服务，开箱即用。

## 功能特性

### 多会话管理

- 自由创建多个独立对话会话，每个会话拥有独立的聊天记录
- 侧边栏展示所有会话列表，支持点击切换对话
- 会话自动保存，刷新页面不丢失
- 支持重命名对话标题，便于区分不同话题

### 消息交互

- 发送消息后实时获取 AI 回复，支持流式/非流式输出
- 已发送的消息支持编辑修改，修改后可重新发送
- AI 回复支持重新生成（Regenerate），获取不同角度的回答
- 对话历史自动滚动至最新消息

### Markdown 渲染

- AI 回复中的 Markdown 内容自动渲染为格式化文本
- 支持代码块（含语法高亮）、表格、列表、标题、链接等
- 内置 Markdown 测试工具，可随时测试渲染效果
- 使用 [marked.js](https://marked.js.org/) 解析库

### 聊天记录管理

- **导出** — 将单次或全部对话导出为 JSON 文件，方便备份
- **导入** — 从 JSON 文件恢复聊天记录，支持跨设备迁移
- **清空** — 支持清除当前对话或清空所有对话
- 导入前有确认弹窗，提示先备份现有数据

### 系统设置

- **系统提示词（System Prompt）** — 自定义 AI 的角色和行为设定
- **模型切换** — 支持 DeepSeek Chat（标准模式）和 DeepSeek Reasoner（思考模式）
- **创造性调节** — Temperature 滑块（0-1），控制回答的随机性和创意程度
- **恢复默认** — 一键重置所有设置为默认值

### API 密钥管理

- 密钥输入框支持密码模式显示
- 保存后自动存入浏览器 localStorage，下次打开无需重复输入
- 页面加载时自动检测密钥状态并提示
- 支持快捷键 Enter 保存

### 连接测试

- 内置 API 连接测试功能，一键验证密钥和网络连通性
- 连接状态指示器实时显示当前状态

### 交互体验

- **响应式布局** — 适配桌面端和移动端
- **可折叠侧边栏** — 点击按钮可收起/展开功能面板
- **移动端菜单** — 小屏幕下自动切换为汉堡菜单
- **空状态提示** — 无对话时显示友好的引导提示

## 快速开始

### 在线体验

[https://33water.github.io/my-ai-assistant/](https://33water.github.io/my-ai-assistant/)

### 本地运行

1. 克隆仓库：
   ```bash
   git clone https://github.com/33water/my-ai-assistant.git
   cd my-ai-assistant
   ```
2. 直接打开 `index.html`（无需构建工具）
3. 在侧边栏的 API 密钥输入框中粘贴你的 DeepSeek API Key，点击「保存」
4. 在底部输入框输入问题，开始对话

### 获取 API Key

1. 前往 [DeepSeek 开放平台](https://platform.deepseek.com/) 注册账号
2. 在 API Keys 页面创建新的 API Key
3. 复制密钥粘贴到应用中即可使用

> API Key 仅存储在浏览器本地 localStorage 中，不会上传至任何第三方服务器。

## 技术栈

| 技术 | 用途 |
|------|------|
| HTML5 | 页面结构与语义化 |
| CSS3 | 样式布局与响应式设计 |
| JavaScript (ES6+) | 核心业务逻辑 |
| [DeepSeek API](https://platform.deepseek.com/) | AI 对话接口 |
| [marked.js](https://marked.js.org/) | Markdown 解析与渲染 |
| Font Awesome 6 | 图标库 |

## 项目结构

```
├── index.html           # 主页面（含所有 UI 组件）
├── style.css            # 全局样式与响应式适配
├── script.js            # 核心逻辑（会话管理、消息处理、UI 交互、数据持久化）
├── apiService.js        # DeepSeek API 通信封装
├── sidebarManager.js    # 侧边栏会话列表管理
└── markdownUtils.js     # Markdown 渲染与代码高亮
```

### 各模块说明

| 文件 | 职责 |
|------|------|
| `apiService.js` | 封装 API 请求地址、参数配置、请求构建、响应解析。独立配置，不依赖全局变量 |
| `sidebarManager.js` | 管理侧边栏会话列表的渲染、选中态切换、新增/删除等操作 |
| `markdownUtils.js` | 调用 marked.js 解析 Markdown，处理代码块样式与安全过滤 |
| `script.js` | 应用主入口，协调各模块，处理用户交互、数据持久化、设置管理 |

## 数据存储

所有数据存储在浏览器本地：

| 存储键 | 内容 |
|--------|------|
| `chatHistory` | 各会话的完整聊天记录 |
| `chatSessions` | 会话元数据（标题、创建时间等） |
| `currentChatId` | 当前激活的会话 ID |
| `appSettings` | 应用设置（模型、Temperature、系统提示词等） |
| `openai_api_key` | API 密钥 |

## 许可证

本项目暂未选择开源许可证。默认保留所有权利，仅供学习与参考。如需将本项目用于商业用途或二次分发，请联系作者获取授权。
