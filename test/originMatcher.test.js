const test = require('node:test');
const assert = require('node:assert');
const { matchOrigin } = require('../src/matchers/originMatcher');

test('Origin Matcher Tests', async (t) => {

  const baseConfig = {
    environment: 'development',
    allowAllInDev: true,
    origins: ['https://app.company.com'],
    devOrigins: [],
    productionOrigins: [],
    credentials: false
  };

  await t.test('should return allowed for same-origin or server-to-server (no Origin header)', () => {
    const res = matchOrigin(undefined, baseConfig);
    assert.strictEqual(res.allowed, true);
    assert.strictEqual(res.origin, null);
  });

  await t.test('should auto-allow localhost ports in development mode', () => {
    const devConfig = { ...baseConfig, environment: 'development', allowAllInDev: true };
    
    assert.strictEqual(matchOrigin('http://localhost:3000', devConfig).allowed, true);
    assert.strictEqual(matchOrigin('http://127.0.0.1:5173', devConfig).allowed, true);
    assert.strictEqual(matchOrigin('http://[::1]:8080', devConfig).allowed, true);
    assert.strictEqual(matchOrigin('https://localhost:8443', devConfig).allowed, true);
  });

  await t.test('should block localhost in production mode by default', () => {
    const prodConfig = { ...baseConfig, environment: 'production', allowAllInDev: true };
    
    // In production, even if allowAllInDev is true, it should strictly check the lists
    assert.strictEqual(matchOrigin('http://localhost:3000', prodConfig).allowed, false);
  });

  await t.test('should strictly block "null" origin unless explicitly allowed', () => {
    const devConfig = { ...baseConfig, origins: ['https://app.company.com'] };
    
    // By default, null is blocked
    const resBlocked = matchOrigin('null', devConfig);
    assert.strictEqual(resBlocked.allowed, false);
    assert.match(resBlocked.reason, /Null origin is blocked/);

    // If null is explicitly in the origins list, allow it
    const allowedConfig = { ...baseConfig, origins: ['https://app.company.com', 'null'] };
    const resAllowed = matchOrigin('null', allowedConfig);
    assert.strictEqual(resAllowed.allowed, true);
    assert.strictEqual(resAllowed.origin, 'null');
  });

  await t.test('should match exact origins listed in configuration', () => {
    const config = { ...baseConfig, origins: ['https://app.company.com', 'https://staging.company.com'] };
    
    assert.strictEqual(matchOrigin('https://app.company.com', config).allowed, true);
    assert.strictEqual(matchOrigin('https://staging.company.com', config).allowed, true);
    assert.strictEqual(matchOrigin('https://other.company.com', config).allowed, false);
  });

  await t.test('should evaluate devOrigins only in development and productionOrigins only in production', () => {
    const devConfig = { 
      ...baseConfig, 
      environment: 'development',
      origins: ['https://app.company.com'],
      devOrigins: ['https://dev.company.com'],
      productionOrigins: ['https://prod.company.com']
    };

    const prodConfig = { ...devConfig, environment: 'production' };

    // Development matches main + dev, but not prod
    assert.strictEqual(matchOrigin('https://dev.company.com', devConfig).allowed, true);
    assert.strictEqual(matchOrigin('https://prod.company.com', devConfig).allowed, false);

    // Production matches main + prod, but not dev
    assert.strictEqual(matchOrigin('https://prod.company.com', prodConfig).allowed, true);
    assert.strictEqual(matchOrigin('https://dev.company.com', prodConfig).allowed, false);
  });

  await t.test('should match wildcard origins using wildcardMatcher', () => {
    const config = { ...baseConfig, origins: ['https://*.company.com'] };
    
    assert.strictEqual(matchOrigin('https://sub.company.com', config).allowed, true);
    assert.strictEqual(matchOrigin('https://attacker.com', config).allowed, false);
  });

  await t.test('should block wildcard origin "*" combined with credentials', () => {
    const config = { ...baseConfig, origins: ['*'], credentials: true };
    const res = matchOrigin('https://client.company.com', config);
    
    assert.strictEqual(res.allowed, false);
    assert.match(res.reason, /credentials:true|credentials.*blocked/i);
  });
});
