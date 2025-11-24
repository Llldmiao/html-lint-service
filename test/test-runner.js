/**
 * 测试运行器 - 自动测试所有用例
 * @author Llldmiao
 */

const fs = require("fs");
const path = require("path");
const http = require("http");

const BASE_URL = "http://localhost:3000";
const CASES_DIR = path.join(__dirname, "cases");

// ANSI 颜色代码
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m"
};

/**
 * 发送 HTTP 请求
 */
function request(method, path, data, contentType = "application/json") {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: method,
      headers: {
        "Content-Type": contentType
      }
    };

    if (data) {
      const body = contentType === "application/json" ? JSON.stringify(data) : data;
      options.headers["Content-Length"] = Buffer.byteLength(body);
    }

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => body += chunk);
      res.on("end", () => {
        try {
          const result = contentType.includes("json") ? JSON.parse(body) : body;
          resolve({ status: res.statusCode, data: result });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on("error", reject);
    
    if (data) {
      const body = contentType === "application/json" ? JSON.stringify(data) : data;
      req.write(body);
    }
    
    req.end();
  });
}

/**
 * 检查服务器是否运行
 */
async function checkServer() {
  try {
    const response = await request("GET", "/health");
    return response.status === 200;
  } catch (error) {
    return false;
  }
}

/**
 * 测试单个文件
 */
async function testFile(filename) {
  const filePath = path.join(CASES_DIR, filename);
  const content = fs.readFileSync(filePath, "utf-8");
  
  console.log(`\n${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log(`${colors.bright}测试文件: ${filename}${colors.reset}`);
  console.log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  
  try {
    // 测试 JSON 格式接口
    console.log(`\n${colors.blue}[1] 测试 /lint 接口 (JSON 格式)${colors.reset}`);
    const jsonResponse = await request("POST", "/lint", { html: content });
    
    if (jsonResponse.status === 200) {
      const result = jsonResponse.data;
      console.log(`${colors.green}✓${colors.reset} 状态码: ${jsonResponse.status}`);
      console.log(`${colors.green}✓${colors.reset} 校验成功: ${result.success}`);
      console.log(`${colors.green}✓${colors.reset} 分数: ${result.score}/100`);
      console.log(`${colors.green}✓${colors.reset} 总错误: ${result.summary.totalErrors}`);
      console.log(`${colors.green}✓${colors.reset} 总警告: ${result.summary.totalWarnings}`);
      console.log(`  - HTML 错误: ${result.summary.htmlErrors}`);
      console.log(`  - JS 错误: ${result.summary.jsErrors}`);
      console.log(`  - CSS 错误: ${result.summary.cssErrors}`);
      console.log(`${colors.green}✓${colors.reset} 耗时: ${result.duration}ms`);
      
      // 显示前3个错误
      if (result.reports.html.length > 0) {
        console.log(`\n  ${colors.yellow}HTML 问题示例:${colors.reset}`);
        result.reports.html.slice(0, 3).forEach(err => {
          console.log(`    第 ${err.line} 行: ${err.message}`);
        });
      }
      
      if (result.reports.javascript.length > 0) {
        console.log(`\n  ${colors.yellow}JavaScript 问题示例:${colors.reset}`);
        result.reports.javascript.slice(0, 3).forEach(err => {
          console.log(`    第 ${err.line} 行: ${err.message}`);
        });
      }
      
      if (result.reports.css.length > 0) {
        console.log(`\n  ${colors.yellow}CSS 问题示例:${colors.reset}`);
        result.reports.css.slice(0, 3).forEach(err => {
          console.log(`    第 ${err.line} 行: ${err.message}`);
        });
      }
    } else {
      console.log(`${colors.red}✗${colors.reset} 请求失败: ${jsonResponse.status}`);
    }
    
    // 测试文本格式接口
    console.log(`\n${colors.blue}[2] 测试 /lint/report 接口 (文本格式)${colors.reset}`);
    const textResponse = await request("POST", "/lint/report", { html: content });
    
    if (textResponse.status === 200) {
      console.log(`${colors.green}✓${colors.reset} 状态码: ${textResponse.status}`);
      console.log(`\n${colors.cyan}生成的报告:${colors.reset}`);
      console.log("─".repeat(50));
      console.log(textResponse.data);
      console.log("─".repeat(50));
    } else {
      console.log(`${colors.red}✗${colors.reset} 请求失败: ${textResponse.status}`);
    }
    
    return true;
  } catch (error) {
    console.log(`${colors.red}✗ 测试失败: ${error.message}${colors.reset}`);
    return false;
  }
}

/**
 * 测试批量接口
 */
async function testBatch() {
  console.log(`\n${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log(`${colors.bright}测试批量校验接口${colors.reset}`);
  console.log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  
  const files = fs.readdirSync(CASES_DIR)
    .filter(f => f.endsWith(".html"))
    .slice(0, 3) // 只测试前3个文件
    .map(filename => ({
      name: filename,
      content: fs.readFileSync(path.join(CASES_DIR, filename), "utf-8")
    }));
  
  try {
    const response = await request("POST", "/lint/batch", { files });
    
    if (response.status === 200) {
      const result = response.data;
      console.log(`${colors.green}✓${colors.reset} 状态码: ${response.status}`);
      console.log(`${colors.green}✓${colors.reset} 批量校验成功`);
      console.log(`\n汇总统计:`);
      console.log(`  - 总文件数: ${result.summary.total}`);
      console.log(`  - 通过: ${result.summary.passed}`);
      console.log(`  - 失败: ${result.summary.failed}`);
      console.log(`  - 总错误: ${result.summary.totalErrors}`);
      console.log(`  - 总警告: ${result.summary.totalWarnings}`);
      
      console.log(`\n各文件详情:`);
      result.results.forEach(r => {
        const icon = r.success ? colors.green + "✓" : colors.red + "✗";
        console.log(`  ${icon} ${r.name} - 分数: ${r.score}/100${colors.reset}`);
      });
      
      return true;
    } else {
      console.log(`${colors.red}✗${colors.reset} 请求失败: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`${colors.red}✗ 测试失败: ${error.message}${colors.reset}`);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runTests() {
  console.log(`\n${colors.bright}${colors.blue}`);
  console.log("╔═══════════════════════════════════════════════════════╗");
  console.log("║                                                       ║");
  console.log("║       HTML Lint Service - 测试运行器                  ║");
  console.log("║                                                       ║");
  console.log("╚═══════════════════════════════════════════════════════╝");
  console.log(colors.reset);
  
  // 检查服务器
  console.log(`${colors.yellow}检查服务器状态...${colors.reset}`);
  const serverRunning = await checkServer();
  
  if (!serverRunning) {
    console.log(`${colors.red}✗ 服务器未运行！${colors.reset}`);
    console.log(`${colors.yellow}请先运行: npm start${colors.reset}`);
    process.exit(1);
  }
  
  console.log(`${colors.green}✓ 服务器正在运行${colors.reset}`);
  
  // 获取所有测试用例
  const testFiles = fs.readdirSync(CASES_DIR).filter(f => f.endsWith(".html"));
  console.log(`\n找到 ${testFiles.length} 个测试用例\n`);
  
  // 测试每个文件
  let passed = 0;
  let failed = 0;
  
  for (const file of testFiles) {
    const result = await testFile(file);
    if (result) {
      passed++;
    } else {
      failed++;
    }
  }
  
  // 测试批量接口
  const batchResult = await testBatch();
  if (batchResult) {
    passed++;
  } else {
    failed++;
  }
  
  // 总结
  console.log(`\n${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log(`${colors.bright}测试总结${colors.reset}`);
  console.log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log(`${colors.green}通过: ${passed}${colors.reset}`);
  console.log(`${colors.red}失败: ${failed}${colors.reset}`);
  console.log(`总计: ${passed + failed}`);
  
  if (failed === 0) {
    console.log(`\n${colors.green}${colors.bright}✓ 所有测试通过！${colors.reset}\n`);
  } else {
    console.log(`\n${colors.red}${colors.bright}✗ 部分测试失败${colors.reset}\n`);
  }
}

// 运行测试
runTests().catch(error => {
  console.error(`${colors.red}测试运行器错误: ${error.message}${colors.reset}`);
  process.exit(1);
});

