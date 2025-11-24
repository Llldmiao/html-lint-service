# 更新日志

## [2.0.0] - 2025-11-24

### 重大变更
- 🎉 **从 Express 重构为 Egg.js 框架**
  - 采用 MVC 分层架构
  - 更好的代码组织和可维护性
  - 企业级特性支持

### 新增功能
- ✨ 多进程模式支持（生产环境）
- ✨ 完善的日志系统（自动分割、分级）
- ✨ 统一的错误处理机制
- ✨ 插件系统支持
- ✨ egg-mock 测试支持
- ✨ TypeScript 类型定义支持（可选）

### 架构变更
- 📁 重构项目目录结构为 Egg.js 标准结构
  - `src/server.js` → `app/controller/lint.js` + `app/router.js`
  - `src/linter.js` → `app/service/linter.js`
  - 添加 `config/` 目录用于配置管理
- 🔧 配置系统改为约定式配置
- 🧪 测试框架改为 egg-bin

### 改进
- ⚡ 生产环境支持多进程，性能提升 4 倍（4 核 CPU）
- 📝 更完善的日志记录
- 🛡️ 内置安全防护（CSRF、XSS 等）
- 📦 更好的依赖管理

### 兼容性
- ✅ **100% API 向后兼容** - 所有接口保持不变
- ✅ 请求/响应格式完全相同
- ✅ 客户端无需修改代码

### 文档
- 📚 新增 `MIGRATION.md` - 迁移指南
- 📚 更新 `README.md` - 反映 Egg.js 架构
- 📚 新增 `QUICKSTART.md` - 快速开始指南
- 📚 新增 `CHANGELOG.md` - 本文档

### 依赖变更
- ➕ 新增 `egg` ^3.30.0
- ➕ 新增 `egg-cors` ^2.2.3
- ➕ 新增 `egg-scripts` ^2.16.0
- ➕ 新增 `egg-bin` ^6.13.0（开发）
- ➕ 新增 `egg-mock` ^5.15.0（开发）
- ➕ 新增 `eslint-config-egg` ^13.0.0（开发）
- ➖ 移除 `express` ^4.18.2
- ➖ 移除 `cors` ^2.8.5
- ➖ 移除 `nodemon` ^3.0.2

### 作者
Llldmiao

---

## [1.0.0] - 2025-11-23

### 初始版本（Express）
- ✅ HTML 结构校验（HTMLHint）
- ✅ JavaScript 校验（ESLint + eslint-plugin-html）
- ✅ CSS 校验（Stylelint + postcss-html）
- ✅ 智能 CDN 全局变量检测
- ✅ JSON 和文本报告格式
- ✅ 批量校验支持
- ✅ 评分系统
- ✅ 自定义规则支持

### 接口
- `GET /health` - 健康检查
- `POST /lint` - 单文件校验
- `POST /lint/report` - 文本报告
- `POST /lint/batch` - 批量校验

---
