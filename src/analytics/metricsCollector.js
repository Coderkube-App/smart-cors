/**
 * In-memory analytics and telemetry collector.
 */

const fs = require('fs');
const path = require('path');

// Global in-memory telemetry structure
const state = {
  stats: { total: 0, allowed: 0, blocked: 0 },
  topOrigins: {},
  recentRequests: []
};

const MAX_RECENT_LOGS = 20;

/**
 * Record a request in telemetry.
 *
 * @param {Object} req         - Incoming request
 * @param {Object} matchResult - Match result
 * @param {Object} config      - Config
 */
function recordRequest(req, matchResult, config) {
  state.stats.total++;

  if (matchResult.allowed) {
    state.stats.allowed++;
  } else {
    state.stats.blocked++;
  }

  const origin = req.headers.origin || 'No Origin';

  // Track top origins
  state.topOrigins[origin] = (state.topOrigins[origin] || 0) + 1;

  // Track recent requests
  const logEntry = {
    timestamp: new Date().toISOString(),
    origin,
    method: req.method,
    path: req.path || req.url || '/',
    allowed: matchResult.allowed,
    reason: matchResult.reason || 'Allowed'
  };

  state.recentRequests.unshift(logEntry);
  if (state.recentRequests.length > MAX_RECENT_LOGS) {
    state.recentRequests.pop();
  }

  // Write to IPC file if analytics is enabled
  if (config.analytics) {
    syncToFile(config);
  }
}

/**
 * Synchronizes in-memory metrics to the filesystem so the CLI monitor can read it.
 * Throttled to at most once every 100 ms to avoid hammering the disk.
 */
let lastWriteTime = 0;

function syncToFile(config) {
  const now = Date.now();
  if (now - lastWriteTime < 100) return;
  lastWriteTime = now;

  const filePath = config.analyticsFile
    ? path.resolve(config.analyticsFile)
    : path.join(process.cwd(), '.node-smart-cors-analytics.json');

  try {
    const data = JSON.stringify(
      {
        lastUpdated: now,
        environment: config.environment,
        stats: state.stats,
        topOrigins: state.topOrigins,
        recentRequests: state.recentRequests
      },
      null,
      2
    );

    fs.writeFileSync(filePath, data, 'utf-8');
  } catch (e) {
    // Fail silently — analytics must never break the request pipeline
  }
}

/**
 * Removes the analytics IPC file on process termination.
 *
 * @param {Object} config
 */
function cleanupFile(config) {
  const filePath = config.analyticsFile
    ? path.resolve(config.analyticsFile)
    : path.join(process.cwd(), '.node-smart-cors-analytics.json');

  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    // Ignore cleanup errors
  }
}

module.exports = { state, recordRequest, cleanupFile };