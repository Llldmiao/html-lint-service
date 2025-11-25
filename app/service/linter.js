/**
 * HTML Lint Service - 核心校验逻辑
 * 支持对包含 CSS 和 JavaScript 的单文件 HTML 进行全面校验
 * 
 * @author Llldmiao
 */

const { Service } = require('egg');
const { ESLint } = require('eslint');
const stylelint = require('stylelint');
const { HTMLHint } = require('htmlhint');

class LinterService extends Service {
  /**
   * 主校验函数
   * @param {string} htmlContent - HTML 文件内容
   * @param {Object} options - 校验选项
   * @returns {Promise<Object>} 校验结果
   */
  async lintHTML(htmlContent, options = {}) {
    const startTime = Date.now();
    
    const result = {
      success: true,
      timestamp: new Date().toISOString(),
      duration: 0,
      summary: {
        totalErrors: 0,
        totalWarnings: 0,
        htmlErrors: 0,
        jsErrors: 0,
        cssErrors: 0,
      },
      reports: {
        html: [],
        javascript: [],
        css: [],
      },
      score: 100, // 基础分数，根据错误数量扣分
    };

    try {
      // 1. HTML 结构校验
      const htmlReport = await this.lintHTMLStructure(htmlContent, options.htmlRules);
      result.reports.html = htmlReport;
      result.summary.htmlErrors = htmlReport.filter(r => r.type === 'error').length;

      // 2. JavaScript 校验
      const jsReport = await this.lintJavaScript(htmlContent, options.jsRules);
      result.reports.javascript = jsReport;
      result.summary.jsErrors = jsReport.filter(r => r.severity === 2).length;

      // 3. CSS 校验
      const cssReport = await this.lintCSS(htmlContent, options.cssRules);
      result.reports.css = cssReport;
      result.summary.cssErrors = cssReport.filter(r => r.severity === 'error').length;

      // 计算总计
      result.summary.totalErrors = 
        result.summary.htmlErrors + 
        result.summary.jsErrors + 
        result.summary.cssErrors;
      
      result.summary.totalWarnings = 
        result.reports.html.filter(r => r.type === 'warning').length +
        result.reports.javascript.filter(r => r.severity === 1).length +
        result.reports.css.filter(r => r.severity === 'warning').length;

      // 计算分数（每个错误扣5分，每个警告扣1分）
      result.score = Math.max(0, 100 - (result.summary.totalErrors * 5) - (result.summary.totalWarnings * 1));
      
      result.success = result.summary.totalErrors === 0;

    } catch (error) {
      result.success = false;
      result.error = {
        message: error.message,
        stack: error.stack,
      };
    }

    result.duration = Date.now() - startTime;
    return result;
  }

  /**
   * HTML 结构校验（使用 HTMLHint）
   */
  async lintHTMLStructure(htmlContent, customRules = {}) {
    const defaultRules = {
      'tagname-lowercase': true,
      'attr-lowercase': true,
      'attr-value-double-quotes': true,
      'doctype-first': false, // Agent 生成的代码可能不总是有 DOCTYPE
      'tag-pair': true,
      'spec-char-escape': true,
      'id-unique': true,
      'src-not-empty': true,
      'attr-no-duplication': true,
      'title-require': false,
      'tag-check': true,
      ...customRules,
    };

    const messages = HTMLHint.verify(htmlContent, defaultRules);
    
    return messages.map(msg => ({
      line: msg.line,
      column: msg.col,
      type: msg.type, // 'error' or 'warning'
      message: msg.message,
      rule: msg.rule.id,
      evidence: msg.evidence,
    }));
  }

  /**
   * 从 HTML 中检测 CDN 引用的库，返回全局变量列表
   */
  detectCDNGlobals(htmlContent) {
    const globals = {};
    
    const cdnPatterns = [
      // CSS 框架
      { pattern: /tailwindcss\.com/i, globals: { tailwind: 'readonly' } },
      { pattern: /bootstrap/i, globals: { bootstrap: 'readonly' } },
      
      // JavaScript 框架
      { pattern: /vue[@/]|vue\.js|vue\.global/i, globals: { Vue: 'readonly' } },
      { pattern: /react[@/]|react\.js|react\.development|react\.production/i, globals: { React: 'readonly', ReactDOM: 'readonly' } },
      { pattern: /alpine[@/]|alpinejs/i, globals: { Alpine: 'readonly' } },
      { pattern: /angular[@/]|angular\.js/i, globals: { angular: 'readonly' } },
      { pattern: /svelte/i, globals: { Svelte: 'readonly' } },
      
      // 工具库
      { pattern: /htmx\.org|htmx\.js|htmx\.min\.js/i, globals: { htmx: 'readonly' } },
      { pattern: /jquery/i, globals: { jQuery: 'readonly', $: 'readonly' } },
      { pattern: /lodash/i, globals: { _: 'readonly' } },
      { pattern: /underscore/i, globals: { _: 'readonly' } },
      
      // 日期时间
      { pattern: /moment\.js|momentjs/i, globals: { moment: 'readonly' } },
      { pattern: /dayjs/i, globals: { dayjs: 'readonly' } },
      { pattern: /date-fns/i, globals: { dateFns: 'readonly' } },
      
      // HTTP 请求
      { pattern: /axios/i, globals: { axios: 'readonly' } },
      { pattern: /fetch/i, globals: { fetch: 'readonly' } },
      
      // 图表库
      { pattern: /chart\.js|chartjs/i, globals: { Chart: 'readonly' } },
      { pattern: /echarts/i, globals: { echarts: 'readonly' } },
      { pattern: /highcharts/i, globals: { Highcharts: 'readonly' } },
      { pattern: /apexcharts/i, globals: { ApexCharts: 'readonly' } },
      
      // UI 组件
      { pattern: /swiper/i, globals: { Swiper: 'readonly' } },
      { pattern: /slick/i, globals: { Slick: 'readonly' } },
      
      // 动画库
      { pattern: /gsap|greensock/i, globals: { gsap: 'readonly', TweenMax: 'readonly', TweenLite: 'readonly', TimelineMax: 'readonly' } },
      { pattern: /anime\.js|animejs/i, globals: { anime: 'readonly' } },
      { pattern: /lottie/i, globals: { lottie: 'readonly' } },
      
      // 3D/Canvas
      { pattern: /three\.js|three\.min\.js|threejs/i, globals: { THREE: 'readonly' } },
      { pattern: /d3\.js|d3\.min\.js|d3js/i, globals: { d3: 'readonly' } },
      { pattern: /p5\.js|p5\.min\.js/i, globals: { p5: 'readonly' } },
      
      // 地图
      { pattern: /leaflet/i, globals: { L: 'readonly' } },
      { pattern: /mapbox/i, globals: { mapboxgl: 'readonly' } },
      
      // 其他常用库
      { pattern: /socket\.io/i, globals: { io: 'readonly' } },
      { pattern: /firebase/i, globals: { firebase: 'readonly' } },
      { pattern: /stripe/i, globals: { Stripe: 'readonly' } },
      { pattern: /paypal/i, globals: { paypal: 'readonly' } },
    ];
    
    cdnPatterns.forEach(({ pattern, globals: patternGlobals }) => {
      if (pattern.test(htmlContent)) {
        Object.assign(globals, patternGlobals);
      }
    });
    
    return globals;
  }

  /**
   * JavaScript 校验（使用 ESLint + eslint-plugin-html）
   */
  async lintJavaScript(htmlContent, customRules = {}) {
    // 自动检测 HTML 中引用的 CDN 全局变量
    const detectedGlobals = this.detectCDNGlobals(htmlContent);
    
    const eslint = new ESLint({
      useEslintrc: false,
      overrideConfig: {
        parserOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          ecmaFeatures: {
            jsx: false,
          },
        },
        env: {
          browser: true,
          es2022: true,
        },
        globals: detectedGlobals, // 使用智能检测到的全局变量
        plugins: ['html'],
        extends: ['eslint:recommended'],
        rules: {
          'no-console': 'off', // Agent 生成的代码经常用 console
          'no-undef': 'error',
          'no-unused-vars': 'warn',
          'no-redeclare': 'error',
          semi: ['warn', 'always'],
          quotes: ['warn', 'double'],
          ...customRules,
        },
      },
    });

    try {
      const results = await eslint.lintText(htmlContent, {
        filePath: 'generated.html', // 必须是 .html 后缀才能触发 plugin-html
      });

      if (results.length === 0) return [];

      return results[0].messages.map(msg => ({
        line: msg.line,
        column: msg.column,
        endLine: msg.endLine,
        endColumn: msg.endColumn,
        severity: msg.severity, // 1=warning, 2=error
        message: msg.message,
        rule: msg.ruleId,
        source: msg.source,
      }));
    } catch (error) {
      // 只记录错误消息，不记录完整对象（减少日志量）
      console.error(`ESLint error: ${error.message}`);
      return [{
        line: 0,
        column: 0,
        severity: 2,
        message: `ESLint 解析失败: ${error.message}`,
        rule: 'parsing-error',
      }];
    }
  }

  /**
   * CSS 校验（使用 Stylelint + postcss-html）
   */
  async lintCSS(htmlContent, customRules = {}) {
    try {
      const result = await stylelint.lint({
        code: htmlContent,
        config: {
          extends: [
            'stylelint-config-standard',
            'stylelint-config-html',
          ],
          rules: {
            'color-no-invalid-hex': true,
            'font-family-no-duplicate-names': true,
            'function-calc-no-unspaced-operator': true,
            'selector-pseudo-class-no-unknown': true,
            'selector-pseudo-element-no-unknown': true,
            'selector-type-no-unknown': [ true, {
              ignore: ['custom-elements'],
            }],
            'property-no-unknown': true,
            'declaration-block-no-duplicate-properties': true,
            'block-no-empty': true,
            // 放宽一些格式要求，因为 Agent 生成的代码可能不够规范
            'selector-class-pattern': null,
            'selector-id-pattern': null,
            ...customRules,
          },
        },
        formatter: 'json',
      });

      if (result.errored && result.results.length > 0) {
        return result.results[0].warnings
          .filter(warning => {
            // 过滤掉 postcss-html 解析器的假阳性错误
            // 这些错误是由于解析器将 HTML 闭合标签错误地包含到 CSS 内容中导致的
            const isFalsePositive = 
              warning.rule === 'CssSyntaxError' && 
              (warning.text.includes('</style>') || 
               warning.text.includes('</head>') ||
               warning.text.includes('Unknown word </'));
            return !isFalsePositive;
          })
          .map(warning => ({
            line: warning.line,
            column: warning.column,
            endLine: warning.endLine,
            endColumn: warning.endColumn,
            severity: warning.severity, // 'error' or 'warning'
            message: warning.text,
            rule: warning.rule,
          }));
      }

      return [];
    } catch (error) {
      // 只记录错误消息，不记录完整对象（减少日志量）
      console.error(`Stylelint error: ${error.message}`);
      return [{
        line: 0,
        column: 0,
        severity: 'error',
        message: `Stylelint 解析失败: ${error.message}`,
        rule: 'parsing-error',
      }];
    }
  }

  /**
   * 格式化报告为适合 Agent 阅读的自然语言
   */
  formatReportForAgent(lintResult) {
    const lines = [];
    
    lines.push('## HTML 校验报告');
    lines.push(`总分: ${lintResult.score}/100`);
    lines.push(`错误: ${lintResult.summary.totalErrors} | 警告: ${lintResult.summary.totalWarnings}`);
    lines.push(`耗时: ${lintResult.duration}ms\n`);

    if (lintResult.summary.totalErrors === 0 && lintResult.summary.totalWarnings === 0) {
      lines.push('✅ 代码完美！没有发现任何问题。');
      return lines.join('\n');
    }

    // HTML 错误
    if (lintResult.reports.html.length > 0) {
      lines.push('### HTML 结构问题:');
      lintResult.reports.html.slice(0, 5).forEach(err => {
        lines.push(`- 第 ${err.line} 行: ${err.message} [${err.rule}]`);
      });
      if (lintResult.reports.html.length > 5) {
        lines.push(`  ... 还有 ${lintResult.reports.html.length - 5} 个问题\n`);
      }
    }

    // JavaScript 错误
    if (lintResult.reports.javascript.length > 0) {
      lines.push('\n### JavaScript 问题:');
      lintResult.reports.javascript.slice(0, 5).forEach(err => {
        const type = err.severity === 2 ? '❌' : '⚠️';
        lines.push(`${type} 第 ${err.line} 行: ${err.message} [${err.rule}]`);
      });
      if (lintResult.reports.javascript.length > 5) {
        lines.push(`  ... 还有 ${lintResult.reports.javascript.length - 5} 个问题\n`);
      }
    }

    // CSS 错误
    if (lintResult.reports.css.length > 0) {
      lines.push('\n### CSS 样式问题:');
      lintResult.reports.css.slice(0, 5).forEach(err => {
        const type = err.severity === 'error' ? '❌' : '⚠️';
        lines.push(`${type} 第 ${err.line} 行: ${err.message} [${err.rule}]`);
      });
      if (lintResult.reports.css.length > 5) {
        lines.push(`  ... 还有 ${lintResult.reports.css.length - 5} 个问题`);
      }
    }

    return lines.join('\n');
  }
}

module.exports = LinterService;

