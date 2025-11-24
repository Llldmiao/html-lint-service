/**
 * HTML Lint Service - Express 服务器
 * 提供 RESTful API 接口用于校验 HTML 文件
 * 
 * @author Llldmiao
 */

const express = require("express");
const cors = require("cors");
const { lintHTML, formatReportForAgent } = require("./linter");

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: "10mb" })); // 支持大文件
app.use(express.text({ type: "text/html", limit: "10mb" }));

// 健康检查接口
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "html-lint-service",
    version: "1.0.0",
    timestamp: new Date().toISOString()
  });
});

// 主校验接口
app.post("/lint", async (req, res) => {
  try {
    let htmlContent;
    let options = {};

    // 支持两种请求格式
    if (typeof req.body === "string") {
      // Content-Type: text/html
      htmlContent = req.body;
    } else if (req.body.html) {
      // Content-Type: application/json
      htmlContent = req.body.html;
      options = req.body.options || {};
    } else {
      return res.status(400).json({
        success: false,
        error: "请提供 HTML 内容。支持的格式: 1) Content-Type: text/html 直接发送 HTML; 2) JSON 格式 {\"html\": \"...\", \"options\": {...}}"
      });
    }

    if (!htmlContent || htmlContent.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "HTML 内容不能为空"
      });
    }

    // 执行校验
    const result = await lintHTML(htmlContent, options);

    res.json(result);

  } catch (error) {
    console.error("Lint error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined
      }
    });
  }
});

// 格式化报告接口（返回人类可读的文本）
app.post("/lint/report", async (req, res) => {
  try {
    let htmlContent;
    let options = {};

    if (typeof req.body === "string") {
      htmlContent = req.body;
    } else if (req.body.html) {
      htmlContent = req.body.html;
      options = req.body.options || {};
    } else {
      return res.status(400).json({
        success: false,
        error: "请提供 HTML 内容"
      });
    }

    const result = await lintHTML(htmlContent, options);
    const report = formatReportForAgent(result);

    res.type("text/plain").send(report);

  } catch (error) {
    console.error("Report error:", error);
    res.status(500).type("text/plain").send(`错误: ${error.message}`);
  }
});

// 批量校验接口
app.post("/lint/batch", async (req, res) => {
  try {
    const { files } = req.body;

    if (!Array.isArray(files) || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: "请提供文件数组，格式: {\"files\": [{\"name\": \"file1.html\", \"content\": \"...\"}]}"
      });
    }

    const results = await Promise.all(
      files.map(async (file) => {
        try {
          const lintResult = await lintHTML(file.content, file.options || {});
          return {
            name: file.name,
            ...lintResult
          };
        } catch (error) {
          return {
            name: file.name,
            success: false,
            error: {
              message: error.message
            }
          };
        }
      })
    );

    // 汇总统计
    const summary = {
      total: results.length,
      passed: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      totalErrors: results.reduce((sum, r) => sum + (r.summary?.totalErrors || 0), 0),
      totalWarnings: results.reduce((sum, r) => sum + (r.summary?.totalWarnings || 0), 0)
    };

    res.json({
      success: true,
      summary,
      results
    });

  } catch (error) {
    console.error("Batch lint error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: error.message
      }
    });
  }
});

// API 文档
app.get("/", (req, res) => {
  res.json({
    service: "HTML Lint Service",
    version: "1.0.0",
    author: "Llldmiao",
    description: "用于校验 Agent 生成的包含 CSS 和 JavaScript 的单文件 HTML",
    endpoints: {
      "GET /health": "健康检查",
      "POST /lint": "校验单个 HTML 文件，返回详细的 JSON 报告",
      "POST /lint/report": "校验单个 HTML 文件，返回人类可读的文本报告",
      "POST /lint/batch": "批量校验多个 HTML 文件"
    },
    examples: {
      "单文件校验 (JSON)": {
        method: "POST",
        url: "/lint",
        headers: { "Content-Type": "application/json" },
        body: {
          html: "<!DOCTYPE html><html>...</html>",
          options: {
            htmlRules: {},
            jsRules: {},
            cssRules: {}
          }
        }
      },
      "单文件校验 (HTML)": {
        method: "POST",
        url: "/lint",
        headers: { "Content-Type": "text/html" },
        body: "<!DOCTYPE html><html>...</html>"
      },
      "批量校验": {
        method: "POST",
        url: "/lint/batch",
        headers: { "Content-Type": "application/json" },
        body: {
          files: [
            { name: "file1.html", content: "..." },
            { name: "file2.html", content: "..." }
          ]
        }
      }
    }
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "接口不存在",
    availableEndpoints: ["/health", "/lint", "/lint/report", "/lint/batch"]
  });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    success: false,
    error: {
      message: "服务器内部错误",
      details: process.env.NODE_ENV === "development" ? err.message : undefined
    }
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║       HTML Lint Service 已启动                        ║
║                                                       ║
║       端口: ${PORT}                                     ║
║       环境: ${process.env.NODE_ENV || "development"}                              ║
║       作者: Llldmiao                                  ║
║                                                       ║
║       访问 http://localhost:${PORT} 查看 API 文档        ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

module.exports = app;

