## Context
将现有的命令行工具 `example.js` 改造为桌面 GUI 应用,使用 Tauri 架构实现前后端分离。此变更涉及新增功能模块,引入外部依赖,需要明确技术决策以确保实现的一致性和可维护性。

## Goals / Non-Goals

**Goals:**
- 提供直观的图形化界面,提升用户体验
- 保持原有功能不变 (Excel 解析、批量图片下载)
- 实现实时进度反馈和详细日志
- 支持用户自定义配置 (列选择、输出目录等)
- 构建跨平台桌面应用

**Non-Goals:**
- 不实现 Excel 数据预览表格
- 不支持在线 Excel 文件 (仅本地文件)
- 不实现复杂的下载队列管理 (如优先级、分组)
- 不支持断点续传功能

## Decisions

### 决策 1: 架构分层
**选择:** 使用 Tauri 的 Command 模式,Rust 后端负责 Excel 解析和图片下载,React 前端负责 UI 交互。

**理由:**
- Tauri Command 模式提供了清晰的前后端边界
- Rust 处理 I/O 密集型任务性能更好
- 前端专注于 UI 状态管理和用户交互

**替代方案:**
- 纯前端实现: 使用 JavaScript 库处理 Excel 和下载,但性能较差且文件系统访问受限

### 决策 2: Excel 解析库选择
**选择:** 使用 Rust 的 `calamine` crate

**理由:**
- 纯 Rust 实现,无需额外运行时
- 支持 .xlsx、.xls、.xlsm 格式
- 性能优秀,内存占用低
- 活跃维护,社区成熟

**替代方案:**
- `rust-xlsxwriter`: 主要用于写入,读取功能较弱
- JavaScript 库 (如 xlsx.js): 需要将文件传输到前端,性能和安全性较差

### 决策 3: 图片下载实现
**选择:** 使用 `reqwest` + `tokio` 异步下载

**理由:**
- reqwest 是 Rust 生态最流行的 HTTP 客户端
- 支持异步并发,提升下载效率
- 内置超时、重试等机制
- 与 Tauri 的异步运行时兼容

**配置:**
- 超时时间: 30 秒
- 下载延迟: 默认 500ms,用户可配置 (避免请求频繁)
- 错误处理: 单个下载失败不中断整体任务

### 决策 4: 前后端通信
**选择:** 
- 调用命令: Tauri Command (同步/异步)
- 进度更新: Tauri Event 系统 (后端发送 → 前端监听)

**理由:**
- Command 适合请求-响应模式
- Event 适合实时推送 (进度、日志)
- 类型安全,支持序列化/反序列化

**事件定义:**
- `download-progress`: 下载进度更新 (当前/总数)
- `download-log`: 单条日志消息
- `download-complete`: 全部下载完成

### 决策 5: UI 组件选择
**选择:** 使用 Ant Design 组件库

**理由:**
- 项目已集成 Ant Design
- 提供完整的企业级组件 (Upload, Progress, Button, Message 等)
- 减少自定义组件开发工作量

**主要组件:**
- Upload/Dragger: 文件选择
- Select: 列选择下拉
- InputNumber: 延迟时间输入
- Progress: 进度条
- List: 日志列表
- Button: 操作按钮

### 决策 6: 状态管理
**选择:** 使用 React hooks (useState, useEffect)

**理由:**
- 功能相对独立,不需要全局状态管理
- React 19 hooks 性能优秀
- 减少依赖,降低复杂度

**状态结构:**
```typescript
interface DownloaderState {
  config: {
    nameColumn: string;      // 默认 'B'
    urlColumn: string;       // 默认 'F'
    outputDir: string;       // 默认 './output'
    delay: number;           // 默认 500ms
  };
  progress: {
    total: number;
    current: number;
    success: number;
    failed: number;
  };
  logs: string[];
  status: 'idle' | 'downloading' | 'paused' | 'completed';
}
```

## Risks / Trade-offs

### 风险 1: Excel 文件格式兼容性
- **风险:** 部分 Excel 文件可能包含特殊格式或公式,导致解析失败
- **缓解:** 使用 calamine 的错误处理,提供清晰的错误提示给用户

### 风险 2: 图片下载失败率
- **风险:** 网络问题、URL 失效、服务器限流可能导致下载失败
- **缓解:** 
  - 设置合理的超时时间
  - 记录失败原因到日志
  - 允许用户调整下载延迟
  - 单个失败不中断整体任务

### 风险 3: 大文件处理性能
- **风险:** Excel 文件包含数千行数据时,UI 可能卡顿
- **缓解:**
  - 使用虚拟滚动展示日志 (如超过 1000 条)
  - 后端异步处理,不阻塞 UI 线程
  - 提供暂停/停止功能,避免资源耗尽

### Trade-off: 简化 vs 功能完整
- **选择:** 优先简化实现,不支持预览表格、断点续传等高级功能
- **理由:** MVP 版本专注核心流程,后续根据用户反馈迭代

## Migration Plan

### 依赖安装
1. Rust 依赖 (src-tauri/Cargo.toml):
   ```toml
   calamine = "0.24"
   reqwest = { version = "0.11", features = ["stream"] }
   tokio = { version = "1", features = ["full"] }
   serde = { version = "1.0", features = ["derive"] }
   ```

2. 前端依赖: 无需额外安装 (已有 Ant Design)

### 代码组织
- 新增目录: `src-tauri/src/commands/excel_downloader.rs`
- 新增目录: `src/components/ImageDownloader/`
- 修改文件: `src-tauri/src/main.rs` (注册命令)
- 修改文件: `src/App.tsx` (集成组件)

### Rollback
如果功能出现严重问题,可暂时恢复使用 `example.js` 命令行工具,前端隐藏该功能入口。

## Open Questions
- 是否需要支持多文件同时处理? (当前设计为单文件)
- 是否需要持久化配置 (如用户上次选择的列和输出目录)?
- 是否需要导出下载报告 (CSV/TXT)?
