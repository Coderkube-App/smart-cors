const test = require('node:test');
const assert = require('node:assert');
const { validateConfig } = require('../src/validators/configValidator');

test('Configuration Validator Tests', async (t) => {

  await t.test('should merge user configuration with default values', () => {
    const config = validateConfig({ origins: ['https://app.company.com'] });
    
    assert.strictEqual(config.credentials, false);
    assert.strictEqual(config.autoPreflight, true);
    assert.strictEqual(config.allowAllInDev, true);
    assert.deepStrictEqual(config.origins, ['https://app.company.com']);
    // default methods
    assert.ok(config.methods.includes('GET'));
    assert.ok(config.methods.includes('POST'));
  });

  await t.test('should throw a startup error if credentials:true is combined with origin: *', () => {
    assert.throws(() => {
      validateConfig({
        credentials: true,
        origins: ['*']
      });
    }, /combination of "credentials: true" and wildcard origin "\*" is always blocked/);
  });

  await t.test('should auto-convert single string fields into arrays', () => {
    const config = validateConfig({
      origins: 'https://app.company.com',
      methods: 'GET',
      headers: 'X-Requested-With'
    });

    assert.deepStrictEqual(config.origins, ['https://app.company.com']);
    assert.deepStrictEqual(config.methods, ['GET']);
    assert.deepStrictEqual(config.headers, ['X-Requested-With']);
  });

  await t.test('should throw an error on invalid arrays', () => {
    assert.throws(() => {
      validateConfig({
        origins: 12345
      });
    }, /'origins' must be an array of strings/);
  });

  await t.test('should sanitize and uppercase HTTP methods', () => {
    const config = validateConfig({
      methods: ['get', 'Post', 'delete']
    });

    assert.deepStrictEqual(config.methods, ['GET', 'POST', 'DELETE']);
  });

  await t.test('should default environment to development if NODE_ENV is unset or development', () => {
    const originalEnv = process.env.NODE_ENV;
    
    process.env.NODE_ENV = 'development';
    let config = validateConfig({ environment: 'auto' });
    assert.strictEqual(config.environment, 'development');

    process.env.NODE_ENV = 'production';
    config = validateConfig({ environment: 'auto' });
    assert.strictEqual(config.environment, 'production');
    
    // Restore env
    process.env.NODE_ENV = originalEnv;
  });
});
