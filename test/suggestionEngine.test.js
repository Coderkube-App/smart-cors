const test = require('node:test');
const assert = require('node:assert');
const { getSuggestion } = require('../src/debugger/suggestionEngine');

test('Suggestion Engine Diagnostic Tests', async (t) => {

  const baseConfig = {
    environment: 'development',
    allowAllInDev: true,
    origins: ['https://company.com'],
    devOrigins: [],
    productionOrigins: [],
    credentials: false
  };

  await t.test('should suggest wildcard subdomain for Vercel preview URLs', () => {
    const origin = 'https://preview-abc123.vercel.app';
    const req = { method: 'GET', headers: { origin } };
    const res = getSuggestion(origin, req, baseConfig);

    assert.match(res.reason, /Vercel preview/i);
    assert.match(res.suggestion, /origins: \['\*\.vercel\.app'\]/i);
  });

  await t.test('should suggest wildcard subdomain for Netlify preview URLs', () => {
    const origin = 'https://deploy-preview-42.netlify.app';
    const req = { method: 'GET', headers: { origin } };
    const res = getSuggestion(origin, req, baseConfig);

    assert.match(res.reason, /Netlify deployment/i);
    assert.match(res.suggestion, /origins: \['\*\.netlify\.app'\]/i);
  });

  await t.test('should suggest enable devMode or configure devOrigins for localhost in production mode', () => {
    const origin = 'http://localhost:3000';
    const req = { method: 'GET', headers: { origin } };
    
    // In production environment
    const prodConfig = { ...baseConfig, environment: 'production' };
    const res = getSuggestion(origin, req, prodConfig);

    assert.match(res.reason, /localhost origin.*blocked.*PRODUCTION mode/i);
    assert.match(res.suggestion, /export NODE_ENV=development/i);
  });

  await t.test('should suggest enabling auto-localhost if allowAllInDev is false', () => {
    const origin = 'http://localhost:5173';
    const req = { method: 'GET', headers: { origin } };
    const config = { ...baseConfig, allowAllInDev: false };
    const res = getSuggestion(origin, req, config);

    assert.match(res.reason, /localhost.*blocked.*allowAllInDev/i);
    assert.match(res.suggestion, /allowAllInDev: true/i);
  });

  await t.test('should suggest wildcard domain if parent domain is allowed but subdomain is blocked', () => {
    const origin = 'https://app.company.com';
    const req = { method: 'GET', headers: { origin } };
    const config = { ...baseConfig, origins: ['https://company.com'] };
    const res = getSuggestion(origin, req, config);

    assert.match(res.reason, /subdomain.*app\.company\.com.*blocked.*parent domain.*company\.com/i);
    assert.match(res.suggestion, /origins: \['\*\.company\.com'\]/i);
  });

  await t.test('should explain preflight JSON triggers on json POST requests', () => {
    const origin = 'https://unknown.com';
    const req = { 
      method: 'POST', 
      headers: { 
        origin, 
        'content-type': 'application/json' 
      } 
    };
    const res = getSuggestion(origin, req, baseConfig);

    assert.match(res.reason, /POST JSON request/i);
    assert.match(res.suggestion, /POST requests with Content-Type: application\/json trigger an automatic browser OPTIONS preflight/i);
  });
});
