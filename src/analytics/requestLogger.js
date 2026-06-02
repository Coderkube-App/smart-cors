/**
 * Persistent request logger for node-smart-cors.
 * Handles append-only log files for long-term request auditing.
 */

const fs = require('fs');

/**
 * Appends a structured log line to a specified file path.
 *
 * @param {string} filePath  - Absolute path to the log file
 * @param {Object} logEntry  - Request detail record
 */
function appendLogToFile(filePath, logEntry) {
  if (!filePath) return;

  try {
    const logLine =
      JSON.stringify({
        timestamp: logEntry.timestamp,
        origin: logEntry.origin,
        method: logEntry.method,
        path: logEntry.path,
        allowed: logEntry.allowed,
        reason: logEntry.reason
      }) + '\n';

    fs.appendFileSync(filePath, logLine, 'utf-8');
  } catch (e) {
    // Log the warning but do not throw — never disrupt the request pipeline
    console.error(`[node-smart-cors] Failed to write persistent analytics log: ${e.message}`);
  }
}

module.exports = { appendLogToFile };