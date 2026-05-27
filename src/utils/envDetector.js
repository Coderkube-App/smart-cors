/**
 * Detects active runtime environment settings.
 * Handles auto-detection via environment variables (e.g. NODE_ENV).
 */

function detectEnvironment(configEnv = 'auto') {
  if (configEnv && configEnv !== 'auto') {
    return configEnv;
  }

  const nodeEnv = (process.env.NODE_ENV || 'development').toLowerCase();

  if (nodeEnv === 'production' || nodeEnv === 'prod') {
    return 'production';
  }

  return 'development';
}

function detectHostingEnv() {
  if (process.env.VERCEL === '1' || process.env.VERCEL_ENV) {
    return 'vercel';
  }
  if (process.env.NETLIFY === 'true' || process.env.NETLIFY_IMAGES_CDN_DOMAIN) {
    return 'netlify';
  }
  if (process.env.HEROKU_APP_ID || process.env.HEROKU_DYNO_ID) {
    return 'heroku';
  }
  return 'unknown';
}

module.exports = {
  detectEnvironment,
  detectHostingEnv
};