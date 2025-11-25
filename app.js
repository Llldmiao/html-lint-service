/**
 * Egg.js 应用启动文件
 * @author Llldmiao
 */

class AppBootHook {
  constructor(app) {
    this.app = app;
  }

  configWillLoad() {
    // 此时 config 文件已经被读取并合并，但是还并未生效
    // 这是应用层修改配置的最后时机
  }

  async didLoad() {
    // 所有的配置已经加载完毕
    // 可以用来加载应用自定义的文件，启动自定义的服务
  }

  async willReady() {
    // 所有的插件都已启动完毕，但是应用整体还未 ready
    // 可以做一些数据初始化等操作
  }

  async didReady() {
    // 应用已经启动完毕
    const { config } = this.app;
    
    // 生产环境简化启动日志，减少输出
    if (this.app.config.env === 'production') {
      // 生产环境只输出一行简单日志
      this.app.logger.warn(`HTML Lint Service v${config.appInfo.version} started on port ${config.cluster.listen.port}`);
    } else {
      // 开发环境保留详细日志
      this.app.logger.info(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║       HTML Lint Service 已启动                        ║
║                                                       ║
║       框架: Egg.js                                    ║
║       版本: ${config.appInfo.version}                              ║
║       端口: ${config.cluster.listen.port}                                     ║
║       环境: ${this.app.config.env}                                ║
║       作者: ${config.appInfo.author}                                  ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
      `);
    }
  }

  async serverDidReady() {
    // http / https server 已启动，开始接受外部请求
  }

  async beforeClose() {
    // 应用即将关闭
  }
}

module.exports = AppBootHook;

