/**
 * Core CORS middleware module.
 */

const { matchOrigin } = require('../matchers/originMatcher');
const { handlePreflight } = require('../middleware/preflightHandler');
const { validateConfig } = require('../validators/configValidator');
const { auditSecurity } = require('../validators/securityValidator');
const { logRequestDiagnostics } = require('../debugger/requestDebugger');
const { recordRequest, cleanupFile } = require('../analytics/metricsCollector');
const { appendLogToFile } = require('../analytics/requestLogger');

/**
 * Factory function to create node-smart-cors middleware.
 *
 * @param {Object} userConfig - Configuration overrides
 * @returns {Function} Express-compatible middleware (req, res, next)
 */
function smartCors(userConfig = {}) {
  // ── 1. Validate and resolve config at startup ──────────────────────────────
  const config = validateConfig(userConfig);

  // ── 2. Static security audit at startup ───────────────────────────────────
  auditSecurity(config);

  // ── 3. Analytics IPC file cleanup on process exit ─────────────────────────
  if (config.analytics) {
    const handleExit = () => {
      cleanupFile(config);
      process.exit();
    };
    process.once('SIGINT', handleExit);
    process.once('SIGTERM', handleExit);
    process.once('exit', () => cleanupFile(config));
  }

  // ── 4. Return the middleware function ──────────────────────────────────────
  return function corsMiddleware(req, res, next) {
    const origin = req.headers.origin;

    // Evaluate whether the origin is allowed
    const matchResult = matchOrigin(origin, config);

    // Always set Vary: Origin when the Origin header is present so that CDNs
    // and proxies do not serve a cached response with the wrong CORS headers.
    if (origin) {
      res.setHeader('Vary', 'Origin');
    }

    // ── Allowed: inject CORS headers immediately ─────────────────────────────
    // Setting headers here (before calling next) guarantees they survive even
    // if a downstream middleware throws 401, 403, or 500. Without this, the
    // browser sees a CORS error instead of the real HTTP error code.
    if (matchResult.allowed && matchResult.origin) {
      res.setHeader('Access-Control-Allow-Origin', matchResult.origin);

      if (config.credentials) {
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }

      if (config.exposedHeaders && config.exposedHeaders.length > 0) {
        res.setHeader('Access-Control-Expose-Headers', config.exposedHeaders.join(', '));
      }
    }

    // ── Debug diagnostics ────────────────────────────────────────────────────
    if (config.debug) {
      logRequestDiagnostics(req, res, matchResult, config);
    }

    // ── Telemetry ────────────────────────────────────────────────────────────
    recordRequest(req, matchResult, config);

    // Persist blocked requests to optional log file
    if (config.analytics && config.analyticsFile && !matchResult.allowed) {
      appendLogToFile(config.analyticsFile + '.log', {
        timestamp: new Date().toISOString(),
        origin: origin || 'No Origin',
        method: req.method,
        path: req.path || req.url || '/',
        allowed: false,
        reason: matchResult.reason || 'Blocked'
      });
    }

    // ── Preflight (OPTIONS) ──────────────────────────────────────────────────
    if (config.autoPreflight && req.method === 'OPTIONS') {
      const handled = handlePreflight(req, res, matchResult, config);
      if (handled) return;
    }

    // ── BUG FIX: Block non-browser-enforceable requests at the server ────────
    //
    // CORS header omission alone only stops browsers. Non-browser clients
    // (curl, Postman, server-to-server) receive the full response even when
    // no CORS headers are set. Returning 403 here ensures that any cross-origin
    // request from a disallowed origin is explicitly rejected at the server
    // level, regardless of the client type.
    //
    // We only apply this to requests that carry an Origin header, because
    // same-origin and no-origin requests legitimately have no Origin header
    // and must always pass through.
    if (origin && !matchResult.allowed) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        error: 'CORS Forbidden',
        message: `Origin "${origin}" is not allowed by the server CORS policy.`
      }));
      return;
    }

    // ── Pass control downstream ──────────────────────────────────────────────
    next();
  };
}

module.exports = { smartCors };