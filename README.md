# HTML Lint Service

一个用于校验 Agent 生成的包含 CSS 和 JavaScript 的单文件 HTML 的 Node.js 服务，基于 **Egg.js** 框架构建。

## 作者

Llldmiao

## 版本

v2.0.0 - 已从 Express 重构为 Egg.js

## 功能特性

- ✅ **HTML 结构校验** - 使用 HTMLHint 检查标签闭合、属性规范等
- ✅ **JavaScript 校验** - 使用 ESLint + eslint-plugin-html 检查 JS 语法和逻辑错误
- ✅ **CSS 校验** - 使用 Stylelint + postcss-html 检查样式规范
- ✅ **混合语言支持** - 自动识别并分别校验 HTML 中的 `<script>` 和 `<style>` 标签
- ✅ **🌟 智能 CDN 检测** - 自动识别 30+ 常用库的全局变量（Tailwind, Vue, React 等）
- ✅ **详细报告** - 提供 JSON 和文本两种格式的报告
- ✅ **批量校验** - 支持一次性校验多个文件
- ✅ **评分系统** - 根据错误和警告数量自动计算代码质量分数
- ✅ **企业级框架** - 基于 Egg.js，提供更好的可维护性和扩展性

## 技术原理

### eslint-plugin-html 工作原理

ESLint 原生只能解析 JS 文件。`eslint-plugin-html` 通过 **Processor API** 实现：

1. **预处理阶段**：扫描 HTML 文件，提取所有 `<script>` 标签内容
2. **映射处理**：维护源码位置映射（Source Map），确保错误行号准确
3. **校验阶段**：ESLint 对提取的 JS 代码进行标准校验
4. **后处理阶段**：将错误信息映射回原始 HTML 文件的行号

### stylelint-config-html 工作原理

Stylelint 基于 **PostCSS**。`stylelint-config-html` 通过 **Custom Syntax** 实现：

1. **自定义解析器**：使用 `postcss-html` 替代默认的 CSS 解析器
2. **混合 AST**：将 HTML 和 CSS 解析为统一的抽象语法树
3. **选择性校验**：只对 `<style>` 标签内的内容应用 CSS 规则
4. **原生位置信息**：AST 节点自带准确的位置信息，无需额外映射

## 安装

```bash
cd html-lint-service
npm install
```

## 使用方法

### 1. 启动服务（生产环境）

```bash
npm start
```

服务将在 `http://localhost:3000` 启动。

### 2. 开发模式（自动重启）

```bash
npm run dev
```

### 3. 停止服务

```bash
npm stop
```

### 4. 运行测试

```bash
npm test
```

### 5. 代码覆盖率

```bash
npm run cov
```

## API 接口

### GET /

API 文档接口，返回服务信息和使用说明。

**响应示例：**
```json
{
  "service": "HTML Lint Service",
  "version": "2.0.0",
  "author": "Llldmiao",
  "framework": "Egg.js",
  "endpoints": {
    "GET /health": "健康检查",
    "POST /lint": "校验单个 HTML 文件，返回详细的 JSON 报告",
    "POST /lint/report": "校验单个 HTML 文件，返回人类可读的文本报告",
    "POST /lint/batch": "批量校验多个 HTML 文件"
  }
}
```

### GET /health

健康检查接口。

**响应示例：**
```json
{
  "status": "ok",
  "service": "html-lint-service",
  "version": "2.0.0",
  "timestamp": "2025-11-24T10:00:00.000Z"
}
```

### POST /lint

校验单个 HTML 文件，返回详细的 JSON 报告。

**请求格式 1：JSON**
```bash
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: application/json" \
  -d '{
    "html": "<!DOCTYPE html><html>...</html>",
    "options": {
      "htmlRules": {},
      "jsRules": {},
      "cssRules": {}
    }
  }'
```

**请求格式 2：纯 HTML**
```bash
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: text/html" \
  --data-binary @test.html
```

**响应示例：**
```json
{
  "success": true,
  "timestamp": "2025-11-24T10:00:00.000Z",
  "duration": 150,
  "summary": {
    "totalErrors": 3,
    "totalWarnings": 5,
    "htmlErrors": 1,
    "jsErrors": 2,
    "cssErrors": 0
  },
  "reports": {
    "html": [
      {
        "line": 10,
        "column": 5,
        "type": "error",
        "message": "Tag must be paired",
        "rule": "tag-pair"
      }
    ],
    "javascript": [...],
    "css": [...]
  },
  "score": 82
}
```

### POST /lint/report

校验单个 HTML 文件，返回人类可读的文本报告。

**请求示例：**
```bash
curl -X POST http://localhost:3000/lint/report \
  -H "Content-Type: application/json" \
  -d '{"html": "<!DOCTYPE html>..."}'
```

**响应示例：**
```
## HTML 校验报告
总分: 82/100
错误: 3 | 警告: 5
耗时: 150ms

### HTML 结构问题:
- 第 10 行: Tag must be paired [tag-pair]

### JavaScript 问题:
❌ 第 15 行: 'undefinedVar' is not defined [no-undef]
⚠️ 第 20 行: Missing semicolon [semi]
```

### POST /lint/batch

批量校验多个 HTML 文件。

**请求示例：**
```bash
curl -X POST http://localhost:3000/lint/batch \
  -H "Content-Type: application/json" \
  -d '{
    "files": [
      {
        "name": "file1.html",
        "content": "<!DOCTYPE html>..."
      },
      {
        "name": "file2.html",
        "content": "<!DOCTYPE html>..."
      }
    ]
  }'
```

**响应示例：**
```json
{
  "success": true,
  "summary": {
    "total": 2,
    "passed": 1,
    "failed": 1,
    "totalErrors": 5,
    "totalWarnings": 8
  },
  "results": [
    {
      "name": "file1.html",
      "success": true,
      "score": 95,
      "summary": {...},
      "reports": {...}
    },
    {
      "name": "file2.html",
      "success": false,
      "score": 65,
      "summary": {...},
      "reports": {...}
    }
  ]
}
```

## 测试用例

项目包含全面的测试用例，涵盖各种错误场景：

| 文件 | 说明 |
|------|------|
| `perfect.html` | ✅ 完美的 HTML 文件，无任何错误 |
| `html-errors.html` | ❌ HTML 结构错误（标签未闭合、属性问题等） |
| `js-errors.html` | ❌ JavaScript 错误（未定义变量、语法错误等） |
| `css-errors.html` | ❌ CSS 错误（无效颜色、未知属性等） |
| `mixed-errors.html` | ❌ 混合错误（HTML + CSS + JS 都有问题） |
| `agent-typical.html` | ✅ Agent 典型生成的高质量代码 |
| `malformed.html` | ❌ 严重畸形的 HTML（用于测试容错性） |

## 评分规则

- 基础分数：100 分
- 每个错误扣 5 分
- 每个警告扣 1 分
- 最低分数：0 分

## 自定义规则

你可以在请求中传递自定义规则：

```json
{
  "html": "...",
  "options": {
    "htmlRules": {
      "tag-pair": true,
      "attr-lowercase": false
    },
    "jsRules": {
      "no-console": "error",
      "semi": ["warn", "always"]
    },
    "cssRules": {
      "color-no-invalid-hex": true,
      "selector-class-pattern": null
    }
  }
}
```

## 项目结构

```
html-lint-service/
├── app/
│   ├── controller/
│   │   └── lint.js          # 控制器
│   ├── service/
│   │   └── linter.js        # 核心校验逻辑
│   └── router.js            # 路由配置
├── config/
│   ├── config.default.js    # 默认配置
│   └── plugin.js            # 插件配置
├── test/
│   ├── app/
│   │   └── controller/
│   │       └── lint.test.js # 控制器测试
│   └── cases/               # 测试用例
│       ├── perfect.html
│       ├── html-errors.html
│       ├── js-errors.html
│       ├── css-errors.html
│       ├── mixed-errors.html
│       ├── agent-typical.html
│       └── malformed.html
├── app.js                   # 应用启动文件
├── package.json
└── README.md
```

## Egg.js 优势

相比之前的 Express 版本，Egg.js 版本提供了：

1. **更好的代码组织** - MVC 分层架构，职责清晰
2. **强大的插件系统** - 易于扩展和维护
3. **内置安全机制** - CSRF、XSS 等防护
4. **完善的日志系统** - 便于线上问题排查
5. **优秀的测试支持** - egg-mock 提供便捷的测试工具
6. **多进程管理** - egg-scripts 提供生产环境进程管理
7. **TypeScript 支持** - 可选的类型定义支持

## 依赖包

### 核心依赖
- **egg** - 企业级 Node.js 框架
- **egg-cors** - CORS 跨域支持
- **egg-scripts** - 生产环境启动器
- **eslint** + **eslint-plugin-html** - JavaScript 校验
- **stylelint** + **stylelint-config-html** + **postcss-html** - CSS 校验
- **htmlhint** - HTML 结构校验

### 开发依赖
- **egg-bin** - 本地开发工具
- **egg-mock** - 测试工具
- **eslint-config-egg** - Egg.js ESLint 配置

## 开发建议

### 针对 Agent 生成代码的优化

1. **容错解析**：Agent 生成的代码可能有严重语法错误，建议先用解析器检查是否能正常解析
2. **精简报错**：不要一次性返回所有错误，只返回前 3-5 个最严重的
3. **自然语言反馈**：将技术性的 Lint 报告转换为 Agent 能理解的自然语言提示
4. **迭代修复**：设计一个反馈循环，让 Agent 根据报告逐步修复问题

### 扩展建议

- 添加 TypeScript 支持
- 集成 Prettier 进行代码格式化
- 添加性能分析（检查过大的 CSS/JS）
- 支持 Vue/React 单文件组件
- 添加可访问性（a11y）检查

## 从 Express 迁移说明

如果你正在从 v1.0 (Express) 迁移到 v2.0 (Egg.js)：

1. API 接口保持完全兼容，无需修改客户端代码
2. 启动命令改为 `npm start`（生产）或 `npm run dev`（开发）
3. 配置文件移至 `config/` 目录
4. 测试框架改为 egg-bin

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！

---

**作者：** Llldmiao  
**创建日期：** 2025-11-24  
**框架：** Egg.js v3.x
