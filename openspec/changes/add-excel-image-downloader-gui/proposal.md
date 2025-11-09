# Change: 添加 Excel 图片下载器 GUI 界面

## Why
当前的 `example.js` 是一个命令行工具,用于从 Excel 文件批量下载图片。命令行操作对于非技术用户不够友好,且缺乏可视化反馈。需要提供一个图形化界面来提升用户体验,让用户可以更直观地配置、监控和管理图片下载任务。

## What Changes
- 新增 Excel 图片下载器功能模块,包含完整的 GUI 界面
- 提供文件选择、列配置、输出目录设置等交互功能
- 实时显示下载进度、成功/失败统计和详细日志
- 支持开始/暂停/停止下载控制
- 使用 Tauri 后端处理 Excel 解析和图片下载
- 使用 Ant Design 组件构建用户界面

## Impact
- 影响的 specs: 
  - `excel-image-downloader` (新增)
- 影响的代码:
  - 新增前端组件: `src/components/ImageDownloader/`
  - 新增 Tauri 命令: `src-tauri/src/commands/excel_downloader.rs`
  - 更新主应用: `src/App.tsx`
  - 添加依赖: Excel 解析库(Rust: calamine)、HTTP 客户端(Rust: reqwest)
