#!/bin/bash

# HTML Lint Service - 功能演示脚本 (Egg.js 版本)
# 作者: Llldmiao

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  HTML Lint Service - 功能演示 (Egg.js v2.0)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 检查服务器是否运行
echo "🔍 检查服务器状态..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ 服务器正在运行"
else
    echo "❌ 服务器未运行，请先执行: npm start"
    exit 1
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  演示 1: 校验完美代码"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

curl -s -X POST http://localhost:3000/lint/report \
  -H "Content-Type: application/json" \
  -d "{\"html\": $(cat test/cases/perfect.html | jq -Rs .)}" \
  | head -20

echo ""
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  演示 2: 校验 Tailwind CSS CDN 配置"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

curl -s -X POST http://localhost:3000/lint \
  -H "Content-Type: application/json" \
  -d "{\"html\": $(cat test/cases/tailwind-cdn.html | jq -Rs .)}" \
  | jq '{
      score: .score,
      success: .success,
      summary: .summary,
      jsErrors: .reports.javascript | length,
      tailwindDetected: (.reports.javascript | map(select(.message | contains("tailwind"))) | length == 0)
    }'

echo ""
echo "💡 注意: tailwindDetected=true 表示成功识别了 tailwind 全局变量"
echo ""

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  演示 3: 校验包含错误的代码"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

curl -s -X POST http://localhost:3000/lint/report \
  -H "Content-Type: application/json" \
  -d "{\"html\": $(cat test/cases/mixed-errors.html | jq -Rs .)}"

echo ""
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  演示 4: 批量校验"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

curl -s -X POST http://localhost:3000/lint/batch \
  -H "Content-Type: application/json" \
  -d "{
    \"files\": [
      {\"name\": \"perfect.html\", \"content\": $(cat test/cases/perfect.html | jq -Rs .)},
      {\"name\": \"tailwind-cdn.html\", \"content\": $(cat test/cases/tailwind-cdn.html | jq -Rs .)},
      {\"name\": \"html-errors.html\", \"content\": $(cat test/cases/html-errors.html | jq -Rs .)}
    ]
  }" \
  | jq '{
      totalFiles: .summary.totalFiles,
      passed: .summary.passed,
      failed: .summary.failed,
      files: .results | map({name: .name, score: .score, errors: .summary.totalErrors})
    }'

echo ""
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  演示 5: 测试 CDN 全局变量检测"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 创建一个临时的测试文件
TEST_HTML='<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/vue@3"></script>
    <script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
</head>
<body>
    <script>
        // 这些全局变量应该被自动识别，不会报错
        tailwind.config = { theme: {} };
        const app = Vue.createApp({});
        axios.get("/api/data");
    </script>
</body>
</html>'

echo "测试 HTML 包含以下 CDN:"
echo "  - Tailwind CSS"
echo "  - Vue.js"
echo "  - Axios"
echo ""
echo "校验结果:"

curl -s -X POST http://localhost:3000/lint \
  -H "Content-Type: application/json" \
  -d "{\"html\": $(echo "$TEST_HTML" | jq -Rs .)}" \
  | jq '{
      score: .score,
      jsErrors: .summary.jsErrors,
      jsWarnings: (.reports.javascript | map(select(.severity == 1)) | length),
      detectedGlobals: "tailwind, Vue, axios"
    }'

echo ""
echo "✅ 如果 jsErrors=0，说明所有 CDN 全局变量都被正确识别！"
echo ""

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  演示完成！"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📚 更多信息:"
echo "  - API 文档: http://localhost:3000"
echo "  - 运行测试: npm test"
echo "  - 查看文档: cat README.md"
echo ""

