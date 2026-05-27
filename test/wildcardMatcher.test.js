const test = require('node:test');
const assert = require('node:assert');
const { wildcardMatch } = require('../src/matchers/wildcardMatcher');

test('Wildcard Subdomain Matcher Tests', async (t) => {
  
  await t.test('should match simple wildcard subdomain without protocol', () => {
    assert.strictEqual(wildcardMatch('*.company.com', 'https://app.company.com'), true);
    assert.strictEqual(wildcardMatch('*.company.com', 'http://sub-dev.company.com'), true);
  });

  await t.test('should fail if subdomain level is different', () => {
    // *.company.com should not match nested subdomains like sub.sub.company.com (since * maps only to one level)
    assert.strictEqual(wildcardMatch('*.company.com', 'https://sub.sub.company.com'), false);
    // *.company.com should not match the parent domain
    assert.strictEqual(wildcardMatch('*.company.com', 'https://company.com'), false);
  });

  await t.test('should block phishing attempts matching root domain endings', () => {
    // An attacker tries to trick using evil.notcompany.com
    assert.strictEqual(wildcardMatch('*.company.com', 'https://evil.notcompany.com'), false);
    // An attacker tries to register client.company.com.attacker.com
    assert.strictEqual(wildcardMatch('*.company.com', 'https://client.company.com.attacker.com'), false);
  });

  await t.test('should match strictly with protocol if protocol is specified', () => {
    assert.strictEqual(wildcardMatch('https://*.company.com', 'https://app.company.com'), true);
    // Should fail if protocol is http instead of https
    assert.strictEqual(wildcardMatch('https://*.company.com', 'http://app.company.com'), false);
  });

  await t.test('should match strictly with ports if specified', () => {
    assert.strictEqual(wildcardMatch('*.company.com:3000', 'https://app.company.com:3000'), true);
    // Should fail if port is different
    assert.strictEqual(wildcardMatch('*.company.com:3000', 'https://app.company.com:5173'), false);
    // Should fail if request has port but pattern does not
    assert.strictEqual(wildcardMatch('https://*.company.com', 'https://app.company.com:3000'), false);
  });

  await t.test('should return false for malformed inputs', () => {
    assert.strictEqual(wildcardMatch(null, 'https://app.company.com'), false);
    assert.strictEqual(wildcardMatch('*.company.com', null), false);
    assert.strictEqual(wildcardMatch('*.company.com', 'invalid-origin-url'), false);
  });
});
