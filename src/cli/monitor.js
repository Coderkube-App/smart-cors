#!/usr/bin/env node

/**
 * node-smart-cors live terminal dashboard monitor.
 * npx node-smart-cors monitor
 */

const fs = require('fs');
const path = require('path');

// ── ANSI helpers ──────────────────────────────────────────────────────────────
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgBlue: '\x1b[44m',
  clear: '\x1b[2J\x1b[H'
};

// ── Locate state file ─────────────────────────────────────────────────────────
const args = process.argv.slice(2);
let stateFilePath = path.join(process.cwd(), '.node-smart-cors-analytics.json');

const fileArgIndex = args.indexOf('--file');
if (fileArgIndex !== -1 && args[fileArgIndex + 1]) {
  stateFilePath = path.resolve(args[fileArgIndex + 1]);
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function getProgressBar(percent, width = 15) {
  const filled = Math.round((percent / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

// ── Setup screen ──────────────────────────────────────────────────────────────
function renderSetupScreen() {
  process.stdout.write(c.clear);
  console.log(`${c.bold}${c.cyan}┌────────────────────────────────────────────────────────┐${c.reset}`);
  console.log(`${c.bold}${c.cyan}│           node-smart-cors Live CLI Monitor             │${c.reset}`);
  console.log(`${c.bold}${c.cyan}└────────────────────────────────────────────────────────┘${c.reset}`);
  console.log('');
  console.log(`  ${c.yellow}Status: Waiting for active server telemetry...${c.reset}`);
  console.log(`  ${c.dim}Looking for: ${stateFilePath}${c.reset}`);
  console.log('');
  console.log(`  ${c.bold}How to enable live analytics monitoring:${c.reset}`);
  console.log('');
  console.log(`  ${c.green}1.${c.reset} Add ${c.bold}analytics: true${c.reset} to your node-smart-cors config:`);
  console.log(`     ${c.gray}app.use(smartCors({ analytics: true }));${c.reset}`);
  console.log('');
  console.log(`  ${c.green}2.${c.reset} Start your Node.js server.`);
  console.log('');
  console.log(`  ${c.green}3.${c.reset} Send requests from your frontend. This screen will`);
  console.log(`     refresh automatically when telemetry arrives.`);
  console.log('');
  console.log(`  ${c.dim}Press Ctrl+C to exit.${c.reset}`);
}

// ── Main dashboard ────────────────────────────────────────────────────────────
function renderDashboard(data) {
  process.stdout.write(c.clear);

  const stats = data.stats || { total: 0, allowed: 0, blocked: 0 };
  const env = (data.environment || 'development').toUpperCase();
  const envColor = env === 'PRODUCTION' ? c.red : c.cyan;

  const total = stats.total || 0;
  const allowed = stats.allowed || 0;
  const blocked = stats.blocked || 0;
  const rate = total > 0 ? ((allowed / total) * 100).toFixed(1) : '100.0';
  const rateColor = parseFloat(rate) < 70 ? c.red : parseFloat(rate) < 90 ? c.yellow : c.green;

  const lastUpdatedStr = data.lastUpdated
    ? new Date(data.lastUpdated).toLocaleTimeString()
    : 'N/A';

  // ── Header ──────────────────────────────────────────────────────────────────
  console.log(
    `${c.bold}${c.cyan}node-smart-cors MONITOR${c.reset}` +
    ` | Env: ${envColor}${c.bold}${env}${c.reset}` +
    ` | Last Update: ${c.dim}${lastUpdatedStr}${c.reset}`
  );
  console.log(`${c.dim}${'─'.repeat(80)}${c.reset}`);

  // ── Stats row ────────────────────────────────────────────────────────────────
  console.log(
    `  ${c.bold}TOTAL:${c.reset} ${c.white}${String(total).padEnd(8)}${c.reset}` +
    `  ${c.bold}ALLOWED:${c.reset} ${c.green}${String(allowed).padEnd(8)}${c.reset}` +
    `  ${c.bold}BLOCKED:${c.reset} ${c.red}${String(blocked).padEnd(8)}${c.reset}` +
    `  ${c.bold}ALLOW RATE:${c.reset} ${rateColor}${rate}%${c.reset}`
  );
  console.log(`${c.dim}${'─'.repeat(80)}${c.reset}`);

  // ── Top origins ──────────────────────────────────────────────────────────────
  console.log(`${c.bold}${c.magenta}Top Client Origins:${c.reset}`);
  const topOrigins = Object.entries(data.topOrigins || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  if (topOrigins.length === 0) {
    console.log(`  ${c.dim}No origin history recorded yet.${c.reset}`);
  } else {
    topOrigins.forEach(([origin, count]) => {
      const pct = total > 0 ? (count / total) * 100 : 0;
      const bar = getProgressBar(pct, 12);
      console.log(
        `  ${origin.slice(0, 35).padEnd(35)} | ` +
        `${c.yellow}${String(count).padStart(4)} hits${c.reset} | ` +
        `${c.cyan}${bar}${c.reset} ${pct.toFixed(0)}%`
      );
    });
  }
  console.log(`${c.dim}${'─'.repeat(80)}${c.reset}`);

  // ── Recent request log ───────────────────────────────────────────────────────
  console.log(`${c.bold}${c.white}Live Request Log (Last 6):${c.reset}`);
  const logs = (data.recentRequests || []).slice(0, 6);

  if (logs.length === 0) {
    console.log(`  ${c.dim}No requests received yet.${c.reset}`);
  } else {
    console.log(
      `  ${c.bold}${'TIME'.padEnd(10)}${c.reset} | ` +
      `${c.bold}${'METHOD'.padEnd(7)}${c.reset} | ` +
      `${c.bold}${'STATUS'.padEnd(8)}${c.reset} | ` +
      `${c.bold}CLIENT ORIGIN & ROUTE${c.reset}`
    );

    logs.forEach(log => {
      const time = new Date(log.timestamp).toLocaleTimeString();
      const status = log.allowed
        ? `${c.green}ALLOWED${c.reset}`
        : `${c.red}BLOCKED${c.reset}`;
      const originStr = `${c.white}${log.origin}${c.reset} ${c.dim}➔ ${log.path}${c.reset}`;

      console.log(`  ${c.dim}${time}${c.reset} | ${log.method.padEnd(7)} | ${status.padEnd(17)} | ${originStr}`);

      if (!log.allowed) {
        console.log(`    ${c.yellow}↳ ${log.reason}${c.reset}`);
      }
    });
  }
  console.log(`${c.dim}${'─'.repeat(80)}${c.reset}`);

  // ── Diagnostic suggestion panel ──────────────────────────────────────────────
  const lastBlocked = (data.recentRequests || []).find(l => !l.allowed);

  if (lastBlocked) {
    console.log(`${c.bold}${c.yellow}⚡ Diagnostic Suggestion Engine:${c.reset}`);
    console.log(
      `  ${c.dim}Origin:${c.reset} ${c.red}${lastBlocked.origin}${c.reset}` +
      ` ${c.dim}blocked at ${new Date(lastBlocked.timestamp).toLocaleTimeString()}${c.reset}`
    );

    let fixCode = `origins: ['${lastBlocked.origin}']`;
    if (lastBlocked.origin.includes('vercel.app')) {
      fixCode = `origins: ['*.vercel.app']`;
    } else if (lastBlocked.origin.includes('netlify.app')) {
      fixCode = `origins: ['*.netlify.app']`;
    } else if (
      lastBlocked.origin.includes('localhost') ||
      lastBlocked.origin.includes('127.0.0.1')
    ) {
      fixCode = `devOrigins: ['${lastBlocked.origin}']  // or set NODE_ENV=development`;
    }

    console.log(`  ${c.bold}Suggested config patch:${c.reset}`);
    console.log(`    ${c.bold}${c.white}smartCors({${c.reset}`);
    console.log(`      ${c.bold}${c.green}${fixCode}${c.reset}`);
    console.log(`    ${c.bold}${c.white}})${c.reset}`);
  } else {
    console.log(`${c.bold}${c.green}✔ No CORS violations detected. All origins are passing.${c.reset}`);
  }

  console.log('');
  console.log(`${c.dim}Press Ctrl+C to stop monitoring.${c.reset}`);
}

// ── Poll loop ─────────────────────────────────────────────────────────────────
let fileFound = false;

function tick() {
  try {
    if (fs.existsSync(stateFilePath)) {
      const raw = fs.readFileSync(stateFilePath, 'utf-8');
      const data = JSON.parse(raw);
      renderDashboard(data);
      fileFound = true;
    } else {
      renderSetupScreen();
      fileFound = false;
    }
  } catch (e) {
    // JSON.parse can fail mid-write; silently skip this tick
    if (!fileFound) renderSetupScreen();
  }
}

tick();
const timer = setInterval(tick, 500);

process.on('SIGINT', () => {
  clearInterval(timer);
  console.log('\nStopping monitor. Goodbye!');
  process.exit(0);
});