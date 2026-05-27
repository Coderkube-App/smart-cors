const test = require('node:test');
const assert = require('node:assert');
const smartCors = require('../index');

test('CORS Middleware Integration Tests', async (t) => {

  // Helper to create mocked express objects
  const createMockExpress = (headers = {}, method = 'GET', url = '/api') => {
    const req = {
      method,
      url,
      path: url.split('?')[0],
      headers
    };

    const headersMap = {};
    const res = {
      statusCode: 200,
      setHeader: (name, val) => {
        headersMap[name.toLowerCase()] = String(val);
      },
      getHeader: (name) => {
        return headersMap[name.toLowerCase()];
      },
      getHeaders: () => headersMap,
      end: () => {
        res.ended = true;
      }
    };

    return { req, res, next: () => { res.nextCalled = true; } };
  };

  await t.test('should inject standard CORS headers when origin is allowed', () => {
    const middleware = smartCors({
      environment: 'development',
      origins: ['https://app.company.com'],
      credentials: true,
      exposedHeaders: ['X-Total-Count']
    });

    const { req, res, next } = createMockExpress({ origin: 'https://app.company.com' });
    
    middleware(req, res, next);

    assert.strictEqual(res.nextCalled, true);
    assert.strictEqual(res.getHeader('Access-Control-Allow-Origin'), 'https://app.company.com');
    assert.strictEqual(res.getHeader('Access-Control-Allow-Credentials'), 'true');
    assert.strictEqual(res.getHeader('Access-Control-Expose-Headers'), 'X-Total-Count');
    assert.strictEqual(res.getHeader('Vary'), 'Origin');
  });

  await t.test('should NOT inject Allow-Origin headers when origin is blocked', () => {
    const middleware = smartCors({
      environment: 'production',
      origins: ['https://app.company.com']
    });

    const { req, res, next } = createMockExpress({ origin: 'https://evil.attacker.com' });
    
    middleware(req, res, next);

    assert.strictEqual(res.nextCalled, true);
    assert.strictEqual(res.getHeader('Access-Control-Allow-Origin'), undefined);
    assert.strictEqual(res.getHeader('Vary'), 'Origin');
  });

  await t.test('should intercept and handle OPTIONS preflight requests successfully', () => {
    const middleware = smartCors({
      environment: 'development',
      origins: ['https://app.company.com'],
      methods: ['GET', 'POST'],
      headers: ['X-Requested-With', 'Content-Type']
    });

    const { req, res, next } = createMockExpress({
      origin: 'https://app.company.com',
      'access-control-request-method': 'POST',
      'access-control-request-headers': 'Content-Type'
    }, 'OPTIONS');

    middleware(req, res, next);

    assert.strictEqual(res.nextCalled, undefined); // Should terminate request
    assert.strictEqual(res.ended, true);
    assert.strictEqual(res.statusCode, 204);
    assert.strictEqual(res.getHeader('Access-Control-Allow-Origin'), 'https://app.company.com');
    assert.strictEqual(res.getHeader('Access-Control-Allow-Methods'), 'GET, POST');
    assert.strictEqual(res.getHeader('Access-Control-Allow-Headers'), 'X-Requested-With, Content-Type');
  });

  await t.test('should intercept preflight and block disallowed origins', () => {
    const middleware = smartCors({
      environment: 'production',
      origins: ['https://app.company.com']
    });

    const { req, res, next } = createMockExpress({
      origin: 'https://evil.attacker.com',
      'access-control-request-method': 'POST'
    }, 'OPTIONS');

    middleware(req, res, next);

    assert.strictEqual(res.nextCalled, undefined); // Should terminate request
    assert.strictEqual(res.ended, true);
    assert.strictEqual(res.statusCode, 204);
    assert.strictEqual(res.getHeader('Access-Control-Allow-Origin'), undefined); // Missing CORS header triggers browser rejection
  });
});
