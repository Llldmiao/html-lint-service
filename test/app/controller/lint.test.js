/**
 * Egg.js 测试文件 - Lint Controller
 * @author Llldmiao
 */

const { app, assert } = require('egg-mock/bootstrap');
const fs = require('fs');
const path = require('path');

describe('test/app/controller/lint.test.js', () => {
  
  describe('GET /', () => {
    it('should return API documentation', () => {
      return app.httpRequest()
        .get('/')
        .expect(200)
        .expect('Content-Type', /json/)
        .then(response => {
          assert(response.body.service === 'HTML Lint Service');
          assert(response.body.framework === 'Egg.js');
          assert(response.body.endpoints);
        });
    });
  });

  describe('GET /health', () => {
    it('should return health status', () => {
      return app.httpRequest()
        .get('/health')
        .expect(200)
        .expect('Content-Type', /json/)
        .then(response => {
          assert(response.body.status === 'ok');
          assert(response.body.service === 'html-lint-service');
        });
    });
  });

  describe('POST /lint', () => {
    it('should lint perfect HTML', () => {
      const html = fs.readFileSync(path.join(__dirname, '../../cases/perfect.html'), 'utf8');
      
      return app.httpRequest()
        .post('/lint')
        .send({ html })
        .expect(200)
        .expect('Content-Type', /json/)
        .then(response => {
          assert(response.body.success === true);
          assert(response.body.summary.totalErrors === 0);
          assert(response.body.score === 100);
        });
    });

    it('should detect HTML errors', () => {
      const html = fs.readFileSync(path.join(__dirname, '../../cases/html-errors.html'), 'utf8');
      
      return app.httpRequest()
        .post('/lint')
        .send({ html })
        .expect(200)
        .then(response => {
          assert(response.body.summary.htmlErrors > 0);
        });
    });

    it('should detect JavaScript errors', () => {
      const html = fs.readFileSync(path.join(__dirname, '../../cases/js-errors.html'), 'utf8');
      
      return app.httpRequest()
        .post('/lint')
        .send({ html })
        .expect(200)
        .then(response => {
          assert(response.body.summary.jsErrors > 0);
        });
    });

    it('should detect CSS errors', () => {
      const html = fs.readFileSync(path.join(__dirname, '../../cases/css-errors.html'), 'utf8');
      
      return app.httpRequest()
        .post('/lint')
        .send({ html })
        .expect(200)
        .then(response => {
          assert(response.body.summary.cssErrors > 0);
        });
    });

    it('should accept text/html content type', () => {
      const html = '<!DOCTYPE html><html><body><h1>Test</h1></body></html>';
      
      return app.httpRequest()
        .post('/lint')
        .set('Content-Type', 'text/html')
        .send(html)
        .expect(200)
        .then(response => {
          assert(response.body.success === true);
        });
    });

    it('should return 400 for empty HTML', () => {
      return app.httpRequest()
        .post('/lint')
        .send({ html: '' })
        .expect(400)
        .then(response => {
          assert(response.body.success === false);
          assert(response.body.error.includes('不能为空'));
        });
    });

    it('should return 400 for missing HTML', () => {
      return app.httpRequest()
        .post('/lint')
        .send({})
        .expect(400)
        .then(response => {
          assert(response.body.success === false);
        });
    });
  });

  describe('POST /lint/report', () => {
    it('should return text report', () => {
      const html = fs.readFileSync(path.join(__dirname, '../../cases/perfect.html'), 'utf8');
      
      return app.httpRequest()
        .post('/lint/report')
        .send({ html })
        .expect(200)
        .expect('Content-Type', /text\/plain/)
        .then(response => {
          assert(response.text.includes('HTML 校验报告'));
          assert(response.text.includes('100/100'));
        });
    });
  });

  describe('POST /lint/batch', () => {
    it('should batch lint multiple files', () => {
      const html1 = fs.readFileSync(path.join(__dirname, '../../cases/perfect.html'), 'utf8');
      const html2 = fs.readFileSync(path.join(__dirname, '../../cases/html-errors.html'), 'utf8');
      
      return app.httpRequest()
        .post('/lint/batch')
        .send({
          files: [
            { name: 'file1.html', content: html1 },
            { name: 'file2.html', content: html2 },
          ],
        })
        .expect(200)
        .then(response => {
          assert(response.body.success === true);
          assert(response.body.summary.total === 2);
          assert(response.body.results.length === 2);
          assert(response.body.results[0].name === 'file1.html');
        });
    });

    it('should return 400 for invalid batch request', () => {
      return app.httpRequest()
        .post('/lint/batch')
        .send({ files: [] })
        .expect(400)
        .then(response => {
          assert(response.body.success === false);
        });
    });
  });
});

