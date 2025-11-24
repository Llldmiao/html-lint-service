# CDN 全局变量智能检测

## 📋 概述

HTML Lint Service 实现了智能 CDN 全局变量检测功能，能够自动识别 HTML 文件中通过 CDN 引入的第三方库，并在 ESLint 校验时自动声明这些库的全局变量，避免误报 `'xxx' is not defined` 错误。

## 🎯 解决的问题

### 问题场景
当 Agent 生成的 HTML 文件使用 CDN 方式引入库（如 Tailwind CSS）时：

```html
<script src="https://cdn.tailwindcss.com"></script>
<script>
    tailwind.config = { /* ... */ }  // ❌ ESLint 报错: 'tailwind' is not defined
</script>
```

ESLint 不知道 `tailwind` 是由外部脚本注入的全局变量，会报错。

### 解决方案
通过正则表达式扫描 HTML 内容，检测 CDN 引用，自动添加对应的全局变量声明。

## 🔧 实现原理

### 核心函数: `detectCDNGlobals(htmlContent)`

```javascript
function detectCDNGlobals(htmlContent) {
  const globals = {};
  
  const cdnPatterns = [
    { pattern: /tailwindcss\.com/i, globals: { tailwind: "readonly" } },
    { pattern: /vue[@/]|vue\.js/i, globals: { Vue: "readonly" } },
    // ... 更多模式
  ];
  
  cdnPatterns.forEach(({ pattern, globals: patternGlobals }) => {
    if (pattern.test(htmlContent)) {
      Object.assign(globals, patternGlobals);
    }
  });
  
  return globals;
}
```

### 集成到 ESLint

```javascript
async function lintJavaScript(htmlContent, customRules = {}) {
  const detectedGlobals = detectCDNGlobals(htmlContent);
  
  const eslint = new ESLint({
    overrideConfig: {
      globals: detectedGlobals,  // 🔑 关键：注入检测到的全局变量
      // ... 其他配置
    }
  });
  
  // ... 执行校验
}
```

## 📚 支持的 CDN 库

### CSS 框架
- **Tailwind CSS** → `tailwind`
- **Bootstrap** → `bootstrap`

### JavaScript 框架
- **Vue.js** → `Vue`
- **React** → `React`, `ReactDOM`
- **Alpine.js** → `Alpine`
- **Angular** → `angular`
- **Svelte** → `Svelte`

### 工具库
- **htmx** → `htmx`
- **jQuery** → `jQuery`, `$`
- **Lodash** → `_`
- **Underscore** → `_`

### 日期时间
- **Moment.js** → `moment`
- **Day.js** → `dayjs`
- **date-fns** → `dateFns`

### HTTP 请求
- **Axios** → `axios`

### 图表库
- **Chart.js** → `Chart`
- **ECharts** → `echarts`
- **Highcharts** → `Highcharts`
- **ApexCharts** → `ApexCharts`

### UI 组件
- **Swiper** → `Swiper`
- **Slick** → `Slick`

### 动画库
- **GSAP** → `gsap`, `TweenMax`, `TweenLite`, `TimelineMax`
- **Anime.js** → `anime`
- **Lottie** → `lottie`

### 3D/Canvas
- **Three.js** → `THREE`
- **D3.js** → `d3`
- **P5.js** → `p5`

### 地图
- **Leaflet** → `L`
- **Mapbox GL** → `mapboxgl`

### 其他
- **Socket.io** → `io`
- **Firebase** → `firebase`
- **Stripe** → `Stripe`
- **PayPal** → `paypal`

## 📊 效果对比

### 改进前
```
测试文件: tailwind-cdn.html
✓ 分数: 69/100
✓ 总错误: 3
  - JS 错误: 2  ❌ 'tailwind' is not defined
```

### 改进后
```
测试文件: tailwind-cdn.html
✓ 分数: 79/100
✓ 总错误: 1
  - JS 错误: 0  ✅ 全局变量识别成功
```

**分数提升**: 69 → 79 (+10 分)  
**JS 错误**: 2 → 0 (完全消除)

## 🚀 使用示例

### 示例 1: Tailwind CSS CDN

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        // ✅ 不会报错，自动识别 tailwind 全局变量
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '#667eea'
                    }
                }
            }
        }
    </script>
</head>
<body class="bg-primary">
    <!-- ... -->
</body>
</html>
```

### 示例 2: Vue.js CDN

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
</head>
<body>
    <div id="app">{{ message }}</div>
    
    <script>
        // ✅ 不会报错，自动识别 Vue 全局变量
        const { createApp } = Vue;
        
        createApp({
            data() {
                return {
                    message: 'Hello Vue!'
                }
            }
        }).mount('#app');
    </script>
</body>
</html>
```

### 示例 3: 多个 CDN 库

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
    <canvas id="myChart"></canvas>
    
    <script>
        // ✅ axios 和 Chart 都会被自动识别
        axios.get('/api/data')
            .then(response => {
                new Chart(document.getElementById('myChart'), {
                    type: 'bar',
                    data: response.data
                });
            });
    </script>
</body>
</html>
```

## 🔍 检测逻辑

检测基于以下规则：

1. **正则匹配**: 扫描 HTML 内容中的 `<script src="...">` 标签
2. **模式识别**: 匹配 CDN URL 中的特征字符串（如 `tailwindcss.com`）
3. **全局变量映射**: 根据检测到的库，添加对应的全局变量声明
4. **传递给 ESLint**: 将全局变量列表注入到 ESLint 配置中

## 📝 扩展支持

如需添加新的 CDN 库支持，只需在 `detectCDNGlobals` 函数的 `cdnPatterns` 数组中添加新的模式：

```javascript
const cdnPatterns = [
  // ... 现有模式
  
  // 添加新库
  { 
    pattern: /your-library\.com|your-library\.js/i, 
    globals: { 
      YourLibrary: "readonly",
      YL: "readonly"  // 如果有别名
    } 
  }
];
```

## 🎓 最佳实践

1. **优先使用 CDN**: 对于原型开发和 Agent 生成的代码，CDN 是最简单的方式
2. **保持 URL 特征明显**: 使用常见的 CDN 域名，便于自动检测
3. **手动声明备选**: 如果检测失败，可在 `<script>` 中添加 ESLint 注释：
   ```javascript
   /* global myCustomGlobal */
   ```

## 🐛 故障排除

### 问题: 仍然报 "xxx is not defined"

**可能原因**:
1. CDN URL 不在检测模式中
2. 库名与全局变量名不匹配

**解决方案**:
1. 检查 `src/linter.js` 中的 `cdnPatterns` 是否包含该库
2. 手动在 HTML 中添加 ESLint 注释
3. 提交 Issue 请求添加支持

### 问题: 检测到错误的全局变量

**可能原因**: 
正则表达式过于宽泛，误匹配了其他内容

**解决方案**:
调整正则表达式，使其更精确

## 📄 相关文件

- `src/linter.js` - 核心实现
- `test/cases/tailwind-cdn.html` - Tailwind CDN 测试用例
- `test/test-runner.js` - 测试脚本

## 🤝 贡献

欢迎提交 PR 添加更多 CDN 库的支持！

## 🐛 CSS 假阳性过滤 (v1.2.0)

### 问题背景
postcss-html 解析器在处理 HTML 中的 CSS 时，有时会将 HTML 闭合标签（如 `</style>`, `</head>`）错误地包含到 CSS 内容中进行解析，导致误报 `Unknown word </xxx>` 错误。

### 解决方案
自动过滤这类假阳性错误，确保只报告真实的 CSS 问题。

### 效果
- perfect.html: 95 → **100 分**
- agent-typical.html: 95 → **100 分**  
- css-errors.html: 95 → **100 分**

---

**作者**: Llldmiao  
**最后更新**: 2025-11-24

