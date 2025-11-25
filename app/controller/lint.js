/**
 * HTML Lint Controller
 * @author Llldmiao
 */

const { Controller } = require('egg');

class LintController extends Controller {
  /**
   * 健康检查接口
   * GET /health
   */
  async health() {
    const { ctx, config } = this;
    ctx.body = {
      status: 'ok',
      service: 'html-lint-service',
      version: config.appInfo.version,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 主校验接口
   * POST /lint
   */
  async lint() {
    const { ctx } = this;
    
    try {
      let htmlContent;
      let options = {};

      // 支持两种请求格式
      if (typeof ctx.request.body === 'string') {
        // Content-Type: text/html
        htmlContent = ctx.request.body;
      } else if (ctx.request.body.html) {
        // Content-Type: application/json
        htmlContent = ctx.request.body.html;
        options = ctx.request.body.options || {};
      } else {
        ctx.status = 400;
        ctx.body = {
          success: false,
          error: '请提供 HTML 内容。支持的格式: 1) Content-Type: text/html 直接发送 HTML; 2) JSON 格式 {"html": "...", "options": {...}}',
        };
        return;
      }

      if (!htmlContent || htmlContent.trim().length === 0) {
        ctx.status = 400;
        ctx.body = {
          success: false,
          error: 'HTML 内容不能为空',
        };
        return;
      }

      // 执行校验
      const result = await ctx.service.linter.lintHTML(htmlContent, options);
      ctx.body = result;

    } catch (error) {
      // 只记录错误消息，不记录完整对象（减少日志量）
      ctx.logger.error(`Lint error: ${error.message}`);
      ctx.status = 500;
      ctx.body = {
        success: false,
        error: {
          message: error.message,
          stack: ctx.app.config.env === 'local' ? error.stack : undefined,
        },
      };
    }
  }

  /**
   * 格式化报告接口（返回人类可读的文本）
   * POST /lint/report
   */
  async report() {
    const { ctx } = this;
    
    try {
      let htmlContent;
      let options = {};

      if (typeof ctx.request.body === 'string') {
        htmlContent = ctx.request.body;
      } else if (ctx.request.body.html) {
        htmlContent = ctx.request.body.html;
        options = ctx.request.body.options || {};
      } else {
        ctx.status = 400;
        ctx.body = {
          success: false,
          error: '请提供 HTML 内容',
        };
        return;
      }

      const result = await ctx.service.linter.lintHTML(htmlContent, options);
      const report = ctx.service.linter.formatReportForAgent(result);

      ctx.type = 'text/plain';
      ctx.body = report;

    } catch (error) {
      // 只记录错误消息，不记录完整对象（减少日志量）
      ctx.logger.error(`Report error: ${error.message}`);
      ctx.status = 500;
      ctx.type = 'text/plain';
      ctx.body = `错误: ${error.message}`;
    }
  }

  /**
   * 批量校验接口
   * POST /lint/batch
   */
  async batch() {
    const { ctx } = this;
    
    try {
      const { files } = ctx.request.body;

      if (!Array.isArray(files) || files.length === 0) {
        ctx.status = 400;
        ctx.body = {
          success: false,
          error: '请提供文件数组，格式: {"files": [{"name": "file1.html", "content": "..."}]}',
        };
        return;
      }

      const results = await Promise.all(
        files.map(async file => {
          try {
            const lintResult = await ctx.service.linter.lintHTML(file.content, file.options || {});
            return {
              name: file.name,
              ...lintResult,
            };
          } catch (error) {
            return {
              name: file.name,
              success: false,
              error: {
                message: error.message,
              },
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
        totalWarnings: results.reduce((sum, r) => sum + (r.summary?.totalWarnings || 0), 0),
      };

      ctx.body = {
        success: true,
        summary,
        results,
      };

    } catch (error) {
      // 只记录错误消息，不记录完整对象（减少日志量）
      ctx.logger.error(`Batch lint error: ${error.message}`);
      ctx.status = 500;
      ctx.body = {
        success: false,
        error: {
          message: error.message,
        },
      };
    }
  }

  /**
   * API 文档
   * GET /
   */
  async index() {
    const { ctx, config } = this;
    ctx.body = {
      service: 'HTML Lint Service',
      version: config.appInfo.version,
      author: config.appInfo.author,
      description: config.appInfo.description,
      framework: 'Egg.js',
      endpoints: {
        'GET /health': '健康检查',
        'POST /lint': '校验单个 HTML 文件，返回详细的 JSON 报告',
        'POST /lint/report': '校验单个 HTML 文件，返回人类可读的文本报告',
        'POST /lint/batch': '批量校验多个 HTML 文件',
      },
      examples: {
        '单文件校验 (JSON)': {
          method: 'POST',
          url: '/lint',
          headers: { 'Content-Type': 'application/json' },
          body: {
            html: '<!DOCTYPE html><html>...</html>',
            options: {
              htmlRules: {},
              jsRules: {},
              cssRules: {},
            },
          },
        },
        '单文件校验 (HTML)': {
          method: 'POST',
          url: '/lint',
          headers: { 'Content-Type': 'text/html' },
          body: '<!DOCTYPE html><html>...</html>',
        },
        '批量校验': {
          method: 'POST',
          url: '/lint/batch',
          headers: { 'Content-Type': 'application/json' },
          body: {
            files: [
              { name: 'file1.html', content: '...' },
              { name: 'file2.html', content: '...' },
            ],
          },
        },
      },
    };
  }
}

module.exports = LintController;

