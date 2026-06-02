/**
 * Deep security auditor for node-smart-cors.
 * Performs runtime and startup evaluations of security risks.
 */

const logger = require('../utils/logger');

/**
 * Runs a security audit on a resolved configuration.
 * Warns developers about potential security issues without crashing the app.
 *
 * @param {Object} config
 */
function auditSecurity(config) {
  if (!config.securityChecks) return;

  const isProd = config.environment === 'production';
  const allOrigins = [...config.origins, ...(isProd ? config.productionOrigins : config.devOrigins)];

  // 1. Audit HTTP (Insecure) origins in production
  if (isProd) {
    const insecureOrigins = allOrigins.filter(origin => {
      if (origin === '*' || origin === 'null') return false;
      return origin.startsWith('http://') && !origin.includes('localhost') && !origin.includes('127.0.0.1');
    });

    if (insecureOrigins.length > 0) {
      logger.warn(
        `Production origins contain insecure HTTP protocols: [${insecureOrigins.join(', ')}]. ` +
        `This exposes your API to MITM (Man-in-the-Middle) session hijacking. ` +
        `Always use secure HTTPS in production.`
      );
    }
  }

  // 2. Audit wildcard subdomain broadness
  const tooBroadWildcards = allOrigins.filter(origin => {
    return (
      origin.includes('*') &&
      (origin.startsWith('https://*') || origin.startsWith('http://*')) &&
      origin.split('.').length < 3
    );
  });

  if (tooBroadWildcards.length > 0) {
    logger.warn(
      `Broad wildcards detected: [${tooBroadWildcards.join(', ')}]. ` +
      `Matching entire root domain levels (like *.app or *.com) is extremely dangerous ` +
      `and can allow arbitrary malicious origins to access your API.`
    );
  }

  // 3. Audit direct IP addresses in production
  if (isProd) {
    const ipPattern = /^(?:https?:\/\/)?(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?$/;
    const ipOrigins = allOrigins.filter(origin => ipPattern.test(origin));

    if (ipOrigins.length > 0) {
      logger.warn(
        `Production origins contain direct IP addresses: [${ipOrigins.join(', ')}]. ` +
        `This suggests raw infrastructure exposure. ` +
        `It is recommended to use official DNS domains secured by SSL certs.`
      );
    }
  }
}

module.exports = {
  auditSecurity
};