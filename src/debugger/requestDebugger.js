/**
 * Structured per-request logger.
 * Prints beautiful, detailed diagnostic boxes in the terminal if debug:true is active.
 */

const logger = require('../utils/logger');
const { getSuggestion } = require('./suggestionEngine');

/**
 * Logs a structured diagnostics summary for a CORS request to console.
 *
 * @param {Object} req         - Incoming Express request
 * @param {Object} res         - Express response
 * @param {Object} matchResult - { allowed: boolean, origin: string|null, reason: string|null }
 * @param {Object} config      - Active configuration
 */
function logRequestDiagnostics(req, res, matchResult, config) {
  if (!config.debug) return;

  const origin = req.headers.origin || 'No Origin';
  const method = req.method;
  const path = req.path || req.url || '/';
  const c = logger.colors;

  // Pad to fixed width so box borders line up
  const W = 52;
  const pad = (str) => String(str).slice(0, W).padEnd(W);

  if (matchResult.allowed) {
    console.log(
      `\n┌── ${c.bold}${c.green}CORS REQUEST ALLOWED${c.reset} ──────────────────────────────────────┐\n` +
      `│  ${c.bold}Origin:${c.reset}  ${pad(origin)} │\n` +
      `│  ${c.bold}Method:${c.reset}  ${pad(method)} │\n` +
      `│  ${c.bold}Path:${c.reset}    ${pad(path)} │\n` +
      `│  ${c.bold}Reason:${c.reset}  ${pad(matchResult.reason || 'Allowed')} │\n` +
      `└──────────────────────────────────────────────────────────────────┘`
    );
  } else {
    const diagnostic = getSuggestion(req.headers.origin, req, config);

    const suggestionLines = diagnostic.suggestion
      .split('\n')
      .map(line => `│    ${line}`)
      .join('\n');

    console.error(
      `\n┌── ${c.bold}${c.red}CORS REQUEST BLOCKED${c.reset} ──────────────────────────────────────┐\n` +
      `│  ${c.bold}Origin:${c.reset}  ${c.red}${pad(origin)}${c.reset} │\n` +
      `│  ${c.bold}Method:${c.reset}  ${pad(method)} │\n` +
      `│  ${c.bold}Path:${c.reset}    ${pad(path)} │\n` +
      `│  ${c.bold}Reason:${c.reset}  ${c.yellow}${pad(diagnostic.reason)}${c.reset} │\n` +
      `├── ${c.bold}${c.cyan}SUGGESTED FIX${c.reset} ─────────────────────────────────────────────┤\n` +
      `${c.cyan}${suggestionLines}${c.reset}\n` +
      `└──────────────────────────────────────────────────────────────────┘`
    );
  }
}

module.exports = { logRequestDiagnostics };