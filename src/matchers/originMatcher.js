/**
 * Main origin evaluation module.
 * Matches incoming Origin headers against configured rules.
 */

const { wildcardMatch } = require('./wildcardMatcher');

/**
 * Checks if an origin hostname represents localhost.
 * @param {string} hostname
 * @returns {boolean}
 */
function isLocalhost(hostname) {
  const h = hostname.toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
}

/**
 * Matches the incoming request's origin against configured allowed origins.
 *
 * @param {string|undefined} origin - The Origin header from the incoming request
 * @param {Object} config - The resolved node-smart-cors configuration
 * @returns {{ allowed: boolean, origin: string|null, reason: string|null }}
 */
function matchOrigin(origin, config) {
  // No Origin header → same-origin or server-to-server request; pass through
  if (!origin) {
    return { allowed: true, origin: null, reason: 'No origin header' };
  }

  const isDev = config.environment === 'development';

  // ── 1. Dev localhost bypass ─────────────────────────────────────────────────
  if (isDev && config.allowAllInDev) {
    try {
      const u = new URL(origin);
      if (isLocalhost(u.hostname)) {
        return { allowed: true, origin, reason: 'Localhost allowed in development' };
      }
    } catch (e) {
      // Fallback string check for malformed URLs
      if (
        origin.includes('localhost') ||
        origin.includes('127.0.0.1') ||
        origin.includes('[::1]')
      ) {
        return { allowed: true, origin, reason: 'Localhost allowed in development (fallback match)' };
      }
    }
  }

  // ── 2. Null origin (file:// or sandboxed iframes) ───────────────────────────
  if (origin === 'null') {
    const isNullAllowed =
      config.origins.includes('null') ||
      (isDev && config.devOrigins.includes('null')) ||
      (!isDev && config.productionOrigins.includes('null'));

    if (isNullAllowed) {
      return { allowed: true, origin: 'null', reason: 'Null origin explicitly allowed' };
    }
    return {
      allowed: false,
      origin: null,
      reason: 'Null origin is blocked by default to prevent file:// security exploits'
    };
  }

  // ── 3. Collect active origins for current environment ───────────────────────
  let activeOrigins = [...(config.origins || [])];
  if (isDev) {
    activeOrigins = activeOrigins.concat(config.devOrigins || []);
  } else {
    activeOrigins = activeOrigins.concat(config.productionOrigins || []);
  }

  if (activeOrigins.length === 0) {
    return {
      allowed: false,
      origin: null,
      reason: isDev
        ? 'No origins configured. In development, localhost is auto-allowed, but this origin is remote.'
        : 'No origins configured in production mode'
    };
  }

  // ── 4. Global wildcard '*' ──────────────────────────────────────────────────
  if (activeOrigins.includes('*')) {
    if (config.credentials) {
      return {
        allowed: false,
        origin: null,
        reason: "Wildcard origin '*' cannot be used with credentials:true — browsers block this combination."
      };
    }
    return { allowed: true, origin: '*', reason: "Global wildcard '*' allowed" };
  }

  // ── 5. Exact and wildcard subdomain matching ─────────────────────────────────
  const lowerOrigin = origin.toLowerCase();

  for (const pattern of activeOrigins) {
    const lowerPattern = pattern.toLowerCase();

    // Exact match
    if (lowerPattern === lowerOrigin) {
      return { allowed: true, origin, reason: 'Exact origin match' };
    }

    // Wildcard subdomain match
    if (pattern.includes('*')) {
      if (wildcardMatch(pattern, origin)) {
        return { allowed: true, origin, reason: `Subdomain wildcard match: ${pattern}` };
      }
    }
  }

  // ── 6. Blocked ──────────────────────────────────────────────────────────────
  return { allowed: false, origin: null, reason: 'Origin not in allowed list' };
}

module.exports = { matchOrigin }; 