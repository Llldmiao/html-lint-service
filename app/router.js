/**
 * Egg.js Router 配置
 * @author Llldmiao
 */

module.exports = app => {
  const { router, controller } = app;

  // API 文档
  router.get('/', controller.lint.index);

  // 健康检查
  router.get('/health', controller.lint.health);

  // 主校验接口
  router.post('/lint', controller.lint.lint);

  // 格式化报告接口
  router.post('/lint/report', controller.lint.report);

  // 批量校验接口
  router.post('/lint/batch', controller.lint.batch);
};

