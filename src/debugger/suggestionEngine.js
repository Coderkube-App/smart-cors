/**
 * Suggestion engine for node-smart-cors.
 * Formulates helpful diagnostic hints and copy-pasteable config fixes for blocked requests.
 */

/**
 * Analyzes a blocked request and provides a clear reason and correction suggestion.
 *
 * @param {string} origin  - Incoming Origin header
 * @param {Object} req     - Incoming request object
 * @param {Object} config  - Active configuration
 * @returns {{ reason: string, suggestion: string }}
 */
function getSuggestion(origin, req, config) {
  const isDev = config.environment === 'development';
  const isProd = !isDev;

  // ── Case 1: credentials + wildcard '*' ──────────────────────────────────────
  if (config.credentials && config.origins.includes('*')) {
    return {
      reason: `Credentials are enabled (credentials: true), but the wildcard origin "*" was configured.`,
      suggestion: `Browsers strictly block requests with credentials if Access-Control-Allow-Origin is "*".
Replace the wildcard with your explicit frontend URL:
  smartCors({
    origins: ['${origin || 'https://your-app.com'}'],
    credentials: true
  })`
    };
  }

  // ── Case 2: No origin header ─────────────────────────────────────────────────
  if (!origin) {
    return {
      reason: 'No Origin header was sent by the browser.',
      suggestion:
        'CORS only applies to browser requests. Command-line tools (curl, Postman) do not enforce CORS — ' +
        'the browser enforces it client-side based on the headers your server returns.'
    };
  }

  // ── Parse origin URL ─────────────────────────────────────────────────────────
  let originHost = '';
  let originProto = '';
  let originPort = '';

  try {
    const u = new URL(origin);
    originHost = u.hostname;
    originProto = u.protocol;
    originPort = u.port;
  } catch (e) {
    return {
      reason: 'Incoming Origin header contains an invalid URL format.',
      suggestion: `Verify the Origin header the client is sending. Received: "${origin}"`
    };
  }

  // ── Case 3: Vercel preview deploys ──────────────────────────────────────────
  if (originHost.endsWith('.vercel.app')) {
    return {
      reason: `A Vercel preview deployment URL was blocked: ${origin}`,
      suggestion: `Add a subdomain wildcard to allow all Vercel preview URLs automatically:
  smartCors({
    origins: ['*.vercel.app']
  })`
    };
  }

  // ── Case 4: Netlify preview deploys ─────────────────────────────────────────
  if (originHost.endsWith('.netlify.app') || originHost.endsWith('.netlify.com')) {
    return {
      reason: `A Netlify deployment URL was blocked: ${origin}`,
      suggestion: `Add a subdomain wildcard to allow all Netlify preview URLs automatically:
  smartCors({
    origins: ['*.netlify.app']
  })`
    };
  }

  // ── Case 5: Localhost blocked in production ──────────────────────────────────
  const isLocal =
    originHost === 'localhost' || originHost === '127.0.0.1' || originHost === '[::1]';

  if (isLocal) {
    if (isProd) {
      return {
        reason: `Localhost origin (${origin}) was blocked because the server is running in PRODUCTION mode.`,
        suggestion: `If this is a local development session, set your environment variable:
  export NODE_ENV=development

Or configure devOrigins explicitly (these are never included in production):
  smartCors({
    devOrigins: ['${origin}']
  })`
      };
    }

    if (!config.allowAllInDev) {
      return {
        reason: `Localhost origin (${origin}) was blocked because allowAllInDev is set to false.`,
        suggestion: `Enable auto-localhost to bypass all local ports in development:
  smartCors({
    allowAllInDev: true
  })`
      };
    }

    return {
      reason: `Localhost origin (${origin}) was unexpectedly blocked.`,
      suggestion: `Ensure it is listed in devOrigins:
  smartCors({
    devOrigins: ['${origin}']
  })`
    };
  }

  // ── Case 6: Subdomain blocked but parent domain is allowed ──────────────────
  const originParts = originHost.split('.');
  if (originParts.length >= 3) {
    const parentDomain = originParts.slice(-2).join('.');
    const activeOrigins = [
      ...config.origins,
      ...(isDev ? config.devOrigins : config.productionOrigins)
    ];

    const parentAllowed = activeOrigins.some(allowed => {
      try {
        if (allowed === '*' || allowed === 'null') return false;
        const host = allowed.includes('://') ? new URL(allowed).hostname : allowed;
        return host === parentDomain;
      } catch (e) {
        return false;
      }
    });

    if (parentAllowed) {
      return {
        reason: `Subdomain "${originHost}" is blocked, but its parent domain "${parentDomain}" is allowed.`,
        suggestion: `Use a wildcard pattern to allow all subdomains of "${parentDomain}":
  smartCors({
    origins: ['*.${parentDomain}']
  })`
      };
    }
  }

  // ── Case 7: Wrong protocol (http vs https) ───────────────────────────────────
  const activeOrigins = [
    ...config.origins,
    ...(isDev ? config.devOrigins : config.productionOrigins)
  ];

  const sameHostDifferentProto = activeOrigins.find(allowed => {
    try {
      if (!allowed.includes('://')) return false;
      const u = new URL(allowed);
      return u.hostname === originHost && u.protocol !== originProto;
    } catch (e) {
      return false;
    }
  });

  if (sameHostDifferentProto) {
    const expectedProto = new URL(sameHostDifferentProto).protocol;
    return {
      reason: `Origin "${origin}" was blocked due to a protocol mismatch. ` +
        `Your config allows ${expectedProto}//${originHost} but the request came over ${originProto}`,
      suggestion: `Update your origins list to use the correct protocol:
  smartCors({
    origins: ['${origin}']
  })
Or if you want both protocols:
  smartCors({
    origins: ['http://${originHost}', 'https://${originHost}']
  })`
    };
  }

  // ── Case 8: Wrong port ───────────────────────────────────────────────────────
  const sameHostDifferentPort = activeOrigins.find(allowed => {
    try {
      if (!allowed.includes('://')) return false;
      const u = new URL(allowed);
      return u.hostname === originHost && u.protocol === originProto && u.port !== originPort;
    } catch (e) {
      return false;
    }
  });

  if (sameHostDifferentPort) {
    return {
      reason: `Origin "${origin}" was blocked due to a port mismatch. ` +
        `The same host is allowed on a different port.`,
      suggestion: `Add the correct port to your origins list:
  smartCors({
    origins: ['${origin}']
  })`
    };
  }

  // ── Default: unknown remote origin ──────────────────────────────────────────
  // INTENTIONALLY does not suggest adding the origin automatically — it could be
  // an attacker domain. The developer must make a conscious decision.
  return {
    reason: `The origin "${origin}" is not in the allowed CORS list.`,
    suggestion: `Review whether this origin should have access to your API.
If it is a trusted domain, add it explicitly:
  smartCors({
    origins: ['${origin}']
  })
If this looks like an unexpected or malicious origin, no action is needed — it is already blocked.`
  };
}

module.exports = { getSuggestion };