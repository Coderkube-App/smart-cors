/**
 * Stylized terminal logger helper with ANSI colors.
 * Zero external dependencies.
 */

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  white: '\x1b[37m'
};

const prefix = `${colors.bold}${colors.cyan}[node-smart-cors]${colors.reset}`;

function info(msg) {
  console.log(`${prefix} ${msg}`);
}

function success(msg) {
  console.log(`${prefix} ${colors.green}✔ ${msg}${colors.reset}`);
}

function warn(msg) {
  console.warn(`${prefix} ${colors.yellow}⚠ Warning: ${msg}${colors.reset}`);
}

function error(msg, details = null) {
  console.error(`${prefix} ${colors.red}✖ Error: ${msg}${colors.reset}`);
  if (details) {
    console.error(`${colors.dim}${details}${colors.reset}`);
  }
}

function debug(msg) {
  console.log(`${prefix} ${colors.gray}[DEBUG] ${msg}${colors.reset}`);
}

function highlight(str) {
  return `${colors.bold}${colors.magenta}${str}${colors.reset}`;
}

function code(str) {
  return `${colors.bold}${colors.white}${str}${colors.reset}`;
}

module.exports = {
  colors,
  info,
  success,
  warn,
  error,
  debug,
  highlight,
  code
};