/**
 * Egg.js 生产环境配置
 * @author Llldmiao
 */

module.exports = () => {
  const config = exports = {};

  // 生产环境日志级别
  config.logger = {
    level: 'INFO',
    consoleLevel: 'WARN',
  };

  // 生产环境关闭调试信息
  config.security = {
    csrf: {
      enable: false,
    },
  };

  return config;
};

