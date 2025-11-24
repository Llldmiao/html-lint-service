/**
 * Egg.js 默认配置
 * @author Llldmiao
 */

module.exports = appInfo => {
  const config = exports = {};

  // 使用配置项，用于指定监听的端口
  config.cluster = {
    listen: {
      port: 3000,
      hostname: '0.0.0.0',
    },
  };

  // 配置需要的中间件，数组顺序即为中间件的加载顺序
  config.middleware = [];

  // 安全配置
  config.security = {
    csrf: {
      enable: false, // API 服务可以关闭 CSRF
    },
    domainWhiteList: ['*'], // 允许所有域名跨域访问
  };

  // CORS 配置
  config.cors = {
    origin: '*',
    allowMethods: 'GET,HEAD,PUT,POST,DELETE,PATCH,OPTIONS',
  };

  // body parser 配置
  config.bodyParser = {
    jsonLimit: '10mb',
    formLimit: '10mb',
    textLimit: '10mb',
    enable: true,
    encoding: 'utf8',
    enableTypes: ['json', 'form', 'text'],
    extendTypes: {
      text: ['text/html'], // 支持 text/html 类型
    },
  };

  // 日志配置
  config.logger = {
    dir: 'logs',
    encoding: 'utf8',
    level: 'INFO',
    consoleLevel: 'INFO',
  };

  // 应用信息
  config.appInfo = {
    name: 'html-lint-service',
    version: '2.0.0',
    author: 'Llldmiao',
    description: 'HTML Lint Service - Powered by Egg.js',
  };

  return config;
};

