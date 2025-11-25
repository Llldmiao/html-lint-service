/**
 * Egg.js 生产环境配置
 * @author Llldmiao
 */

module.exports = () => {
  const config = exports = {};

  // 检测是否在云平台环境（Railway、Heroku 等）
  // 这些环境通常有 RAILWAY_ENVIRONMENT、DYNO 等环境变量
  const isCloudPlatform = !!(
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.RAILWAY_ENVIRONMENT_NAME ||
    process.env.DYNO ||
    process.env.VERCEL ||
    process.env.RENDER
  );

  // 生产环境日志级别
  // 云平台环境：只输出 ERROR（解决 Railway 500 logs/sec 限制）
  // 本地生产环境：保留 WARN 级别（便于本地调试）
  config.logger = {
    level: isCloudPlatform ? 'ERROR' : 'WARN',        // 云平台只记录 ERROR，本地保留 WARN
    consoleLevel: isCloudPlatform ? 'ERROR' : 'WARN', // 控制台输出级别
    buffer: false,                                   // 禁用缓冲，立即输出
    disableConsoleAfterReady: false,                 // 保持控制台输出
  };

  // 禁用 JSON 格式日志
  config.loggerJSON = false;
  
  // 禁用框架核心日志的详细输出
  config.coreLogger = {
    level: 'ERROR',
  };

  // 减少 worker 进程数量（Railway 环境通常不需要那么多进程）
  // 默认会根据 CPU 核心数启动，这里限制为 1-2 个 worker
  // 对于 Railway 这种容器环境，单进程或少量进程更合适
  config.cluster = {
    listen: {
      port: process.env.PORT || 3000,
      hostname: '0.0.0.0',
    },
    // 限制 worker 数量，减少启动日志
    // 可以通过环境变量 WORKERS 控制，默认 1 个（单进程模式）
    count: parseInt(process.env.WORKERS || '1', 10),
  };

  // 错误处理配置 - 减少详细堆栈输出
  config.onerror = {
    all(err, ctx) {
      // 只记录错误消息，不输出完整堆栈
      ctx.logger.error(`Error: ${err.message}`);
    },
  };

  // 生产环境关闭调试信息
  config.security = {
    csrf: {
      enable: false,
    },
  };

  return config;
};

