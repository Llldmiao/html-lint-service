# 快速开始指南

快速了解如何使用 HTML Lint Service (Egg.js 版本)。

## 作者

Llldmiao

## 安装

```bash
cd html-lint-service
npm install
```

## 启动服务

### 开发模式（推荐用于开发）

```bash
npm run dev
```

服务将在 `http://localhost:3000` 启动，代码修改会自动重启。

### 生产模式

```bash
npm start
```

使用多进程模式启动，性能更好。

## 停止服务

```bash
npm stop
```

## 测试 API

### 1. 健康检查

```bash
curl http://localhost:3000/health
```

### 2. 校验 HTML（JSON 格式）

```bash
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: application/json" \
  -d '{
    "html": "<!DOCTYPE html><html><head><title>Test</title></head><body><h1>Hello</h1></body></html>"
  }'
```

### 3. 校验 HTML（直接发送 HTML）

```bash
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: text/html" \
  -d '<!DOCTYPE html><html><head><title>Test</title></head><body><h1>Hello</h1></body></html>'
```

### 4. 获取文本报告

```bash
curl -X POST http://localhost:3000/lint/report \
  -H "Content-Type: application/json" \
  -d '{
    "html": "<!DOCTYPE html><html><body><h1>Test</h1></body></html>"
  }'
```

### 5. 批量校验

```bash
curl -X POST http://localhost:3000/lint/batch \
  -H "Content-Type: application/json" \
  -d '{
    "files": [
      {
        "name": "file1.html",
        "content": "<!DOCTYPE html><html><body><h1>File 1</h1></body></html>"
      },
      {
        "name": "file2.html",
        "content": "<!DOCTYPE html><html><body><h1>File 2</h1></body></html>"
      }
    ]
  }'
```

## 使用测试文件

项目包含了测试用例，可以直接使用：

```bash
# 校验完美的 HTML
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: text/html" \
  --data-binary @test/cases/perfect.html

# 校验有错误的 HTML
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: text/html" \
  --data-binary @test/cases/html-errors.html

# 获取文本报告
curl -X POST http://localhost:3000/lint/report \
  -H "Content-Type: text/html" \
  --data-binary @test/cases/mixed-errors.html
```

## 运行测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run cov

# 只运行 lint 检查
npm run lint
```

## 自定义配置

编辑 `config/config.default.js` 来修改配置：

```javascript
// 修改端口
config.cluster = {
  listen: {
    port: 8080,  // 改为你想要的端口
  },
};

// 修改日志级别
config.logger = {
  level: 'DEBUG',  // INFO, WARN, ERROR
};
```

## 自定义校验规则

在请求中传递自定义规则：

```bash
curl -X POST http://localhost:3000/lint \
  -H "Content-Type: application/json" \
  -d '{
    "html": "<!DOCTYPE html><html><body><h1>Test</h1></body></html>",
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
        "color-no-invalid-hex": true
      }
    }
  }'
```

## 常见问题

### 端口被占用

修改 `config/config.default.js` 中的端口号：

```javascript
config.cluster = {
  listen: {
    port: 3001,  // 使用其他端口
  },
};
```

### 如何查看日志？

日志文件位于 `logs/` 目录：

```bash
# 查看应用日志
tail -f logs/html-lint-service/html-lint-service-web.log

# 查看错误日志
tail -f logs/html-lint-service/common-error.log
```

### 如何停止服务？

```bash
npm stop
```

或者查找进程并杀掉：

```bash
ps aux | grep egg
kill -9 <PID>
```

## 下一步

- 查看 [README.md](README.md) 了解完整功能
- 查看 [MIGRATION.md](MIGRATION.md) 了解从 Express 迁移的细节
- 查看 `test/cases/` 目录了解测试用例

## 获取帮助

访问 `http://localhost:3000` 查看 API 文档。

---

**作者：** Llldmiao  
**版本：** 2.0.0 (Egg.js)
