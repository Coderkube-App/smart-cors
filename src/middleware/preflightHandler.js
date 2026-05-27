/**
 * Handles CORS Preflight (OPTIONS) requests automatically.
 */

/**
 * Auto-handles OPTIONS requests and injects CORS response headers.
 * Terminates preflight requests immediately with 204 (allowed) or 403 (blocked).
 *
 * BUG FIX: Previously, blocked preflight requests were silently returned as 204 with
 * no CORS headers. This caused confusing browser errors. Now blocked preflights
 * return 403 Forbidden so the failure reason is explicit.
 *
 * @param {Object} req         - Express request
 * @param {Object} res         - Express response
 * @param {Object} matchResult - The result of matchOrigin
 * @param {Object} config      - Fully resolved config
 * @returns {boolean} True if preflight was handled and response was terminated
 */
function handlePreflight(req, res, matchResult, config) {
  if (req.method !== 'OPTIONS') return false;

  const origin = req.headers.origin;
  if (!origin) return false;

  // ── Allowed preflight ───────────────────────────────────────────────────────
  if (matchResult.allowed && matchResult.origin) {
    res.setHeader('Access-Control-Allow-Origin', matchResult.origin);

    if (config.credentials) {
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }

    if (config.maxAge) {
      res.setHeader('Access-Control-Max-Age', String(config.maxAge));
    }

    // Allowed Methods
    const requestMethod = req.headers['access-control-request-method'];
    if (requestMethod) {
      const upperReqMethod = requestMethod.toUpperCase();
      if (config.methods.includes('*')) {
        res.setHeader('Access-Control-Allow-Methods', requestMethod);
      } else if (config.methods.includes(upperReqMethod)) {
        res.setHeader('Access-Control-Allow-Methods', config.methods.join(', '));
      }
      // If method is not in the list, still respond 204 — browsers enforce this
    } else {
      res.setHeader('Access-Control-Allow-Methods', config.methods.join(', '));
    }

    // Allowed Headers
    const requestHeaders = req.headers['access-control-request-headers'];
    if (requestHeaders) {
      if (config.headers.length > 0) {
        res.setHeader('Access-Control-Allow-Headers', config.headers.join(', '));
      } else {
        // Reflect back requested headers when none explicitly configured
        res.setHeader('Access-Control-Allow-Headers', requestHeaders);
      }
    } else if (config.headers.length > 0) {
      res.setHeader('Access-Control-Allow-Headers', config.headers.join(', '));
    }

    if (config.exposedHeaders && config.exposedHeaders.length > 0) {
      res.setHeader('Access-Control-Expose-Headers', config.exposedHeaders.join(', '));
    }

    res.setHeader('Vary', 'Origin');
    res.statusCode = 204;
    res.setHeader('Content-Length', '0');
    res.end();
    return true;
  }

  // ── Blocked preflight ───────────────────────────────────────────────────────
  // Return 403 so the browser gets a clear, debuggable failure instead of a
  // mysterious "CORS blocked" error caused by missing headers on a 204.
  res.setHeader('Vary', 'Origin');
  res.statusCode = 403;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    error: 'CORS Forbidden',
    message: `Origin "${origin}" is not allowed by the server CORS policy.`
  }));
  return true;
}

module.exports = { handlePreflight };