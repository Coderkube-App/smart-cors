/**
 * Schema and validation logic for node-smart-cors configuration on startup.
 */

const logger = require('../utils/logger');
const { detectEnvironment } = require('../utils/envDetector');

const DEFAULT_CONFIG = {
  environment: 'auto',
  origins: [],
  devOrigins: [],
  productionOrigins: [],
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD'],
  headers: [],
  exposedHeaders: [],
  maxAge: 86400,
  autoPreflight: true,
  allowAllInDev: true,
  debug: false,
  suggestFixes: true,
  securityChecks: true,
  analytics: false,
  analyticsFile: null
};

/**
 * Validates, corrects, and merges user config with default settings.
 * Throws on critical incompatibilities to prevent broken servers.
 *
 * @param {Object} userConfig
 * @returns {Object} Fully resolved and sanitized configuration object
 */
function validateConfig(userConfig = {}) {
  const config = { ...DEFAULT_CONFIG, ...userConfig };

  // 1. Resolve environment first
  config.environment = detectEnvironment(config.environment);
  const isProd = config.environment === 'production';

  // 2. Standardize array fields
  const arrayFields = ['origins', 'devOrigins', 'productionOrigins', 'methods', 'headers', 'exposedHeaders'];
  for (const field of arrayFields) {
    if (config[field] === undefined || config[field] === null) {
      config[field] = [];
    } else if (typeof config[field] === 'string') {
      logger.warn(`Config field '${field}' was provided as a string. Auto-converting to array.`);
      config[field] = [config[field]];
    } else if (!Array.isArray(config[field])) {
      throw new Error(`[node-smart-cors] Config Error: '${field}' must be an array of strings, got: ${typeof config[field]}`);
    }
  }

  // 3. Normalize HTTP methods to uppercase
  config.methods = config.methods.map(m => String(m).toUpperCase());

  // 4. Validate environment option
  if (!['development', 'production'].includes(config.environment)) {
    throw new Error(`[node-smart-cors] Config Error: 'environment' must be 'auto', 'development', or 'production'.`);
  }

  // 5. Critical check: credentials: true + origin: '*'
  const allAllowedOrigins = [...config.origins, ...config.devOrigins, ...config.productionOrigins];

  if (config.credentials && allAllowedOrigins.includes('*')) {
    const errorMsg = `Critical combination of "credentials: true" and wildcard origin "*" is always blocked by browsers.`;
    const suggestFix = `
Suggested Fix:
  Specify your exact frontend domain instead of "*", or turn credentials off.

  smartCors({
    origins: ['https://yourfrontend.com'],
    credentials: true
  })
`;
    logger.error(errorMsg, suggestFix);
    throw new Error(`[node-smart-cors] Config Error: ${errorMsg}`);
  }

  // 6. MaxAge type checking
  if (typeof config.maxAge !== 'number' || config.maxAge < 0) {
    logger.warn(`maxAge should be a positive number. Resetting to default of ${DEFAULT_CONFIG.maxAge} seconds.`);
    config.maxAge = DEFAULT_CONFIG.maxAge;
  }

  // 7. Warn if maxAge is suspiciously large (over 30 days)
  if (config.maxAge > 2592000) {
    logger.warn(
      `maxAge is set to ${config.maxAge} seconds (over 30 days). ` +
      `Extremely long preflight cache durations can prevent security config changes from taking effect promptly.`
    );
  }

  // 8. Warn if user added OPTIONS to methods (it's handled internally)
  if (config.methods.includes('OPTIONS')) {
    logger.warn(
      `You have 'OPTIONS' in your methods list. node-smart-cors handles OPTIONS preflight requests internally. ` +
      `You can safely remove 'OPTIONS' from your methods array.`
    );
  }

  // 9. Warn if localhost-like origins appear in production origins
  if (isProd) {
    const localhostInProd = [...config.origins, ...config.productionOrigins].filter(o =>
      o.includes('localhost') || o.includes('127.0.0.1') || o.includes('[::1]')
    );
    if (localhostInProd.length > 0) {
      logger.warn(
        `Production origins contain localhost addresses: [${localhostInProd.join(', ')}]. ` +
        `Move these to 'devOrigins' to avoid accidental exposure in production.`
      );
    }
  }

  // 10. Security Warnings (Non-throwing, highly visible alerts)
  if (config.securityChecks) {
    // Methods '*' in production
    if (isProd && config.methods.includes('*')) {
      logger.warn(
        `Allowed methods contain '*' in production mode. This is overly permissive. ` +
        `Explicitly list HTTP methods like ['GET', 'POST', 'PUT', 'DELETE'].`
      );
    }

    // Wildcard origins combined with credentials
    const hasWildcards = allAllowedOrigins.some(o => o.includes('*') && o !== '*');
    if (config.credentials && hasWildcards) {
      logger.warn(
        `You have credentials: true enabled along with a wildcard subdomain pattern (e.g. *.domain.com). ` +
        `Be aware that Access-Control-Allow-Origin must be set dynamically to the exact incoming origin in this case. ` +
        `Ensure your server's backend domain matches only trusted domains to prevent session leakage.`
      );
    }

    // No production origins defined in prod env
    if (isProd && config.origins.length === 0 && config.productionOrigins.length === 0) {
      logger.warn(
        `Running in PRODUCTION mode with no origins configured. All remote browser requests will be blocked. ` +
        `Please specify your production frontend domain in the 'origins' or 'productionOrigins' list.`
      );
    }
  }

  return config;
}

module.exports = {
  validateConfig,
  DEFAULT_CONFIG
};