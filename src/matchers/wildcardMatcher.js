/**
 * Matches an origin domain against a wildcard pattern like *.domain.com.
 * Safely handles protocols and avoids dangerous broad matching.
 */

/**
 * Escapes regex special characters except for '*' which we treat as a wildcard placeholder.
 * NOTE: We intentionally do NOT escape '*' here — we handle it separately after escaping.
 */
function escapeRegex(str) {
  // Escape everything except '*'
  return str.replace(/[-\/\\^$+?.()|[\]{}]/g, '\\$&');
}

/**
 * Checks if a given origin matches a wildcard pattern.
 *
 * Supported patterns:
 *   - *.domain.com
 *   - https://*.domain.com
 *   - http://*.domain.com:5173
 *   - *.vercel.app
 *
 * Security guarantee: *.myapp.com will match sub.myapp.com but NEVER:
 *   - myapp.com (no subdomain)
 *   - evil.myapp.com.attacker.com (phishing suffix)
 *   - fakedmyapp.com (unrelated domain)
 *
 * @param {string} pattern - The wildcard pattern (e.g. '*.example.com')
 * @param {string} origin  - The incoming Origin header (e.g. 'https://app.example.com')
 * @returns {boolean}
 */
function wildcardMatch(pattern, origin) {
  if (!pattern || !origin) return false;

  // ── 1. Parse pattern ────────────────────────────────────────────────────────
  let patternProto = null;
  let patternHost = pattern;
  let patternPort = null;

  if (pattern.includes('://')) {
    try {
      // Temporarily replace '*' so URL constructor doesn't choke
      const safe = pattern.replace(/\*/g, 'wildcard-temp-sub');
      const u = new URL(safe);
      patternProto = u.protocol;                                     // e.g. 'https:'
      patternHost = u.hostname.replace('wildcard-temp-sub', '*');    // e.g. '*.example.com'
      patternPort = u.port || null;
    } catch (e) {
      // Fallback for malformed patterns
      const parts = pattern.split('://');
      patternProto = parts[0] + ':';
      const rest = parts[1] || '';
      const lastColon = rest.lastIndexOf(':');
      if (lastColon !== -1 && !rest.includes(']')) {
        // IPv6-safe: only treat last ':' as port separator if not inside brackets
        patternHost = rest.slice(0, lastColon);
        patternPort = rest.slice(lastColon + 1) || null;
      } else {
        patternHost = rest;
      }
    }
  } else {
    // No protocol — check for port suffix
    const colonIdx = pattern.lastIndexOf(':');
    if (colonIdx !== -1) {
      patternHost = pattern.slice(0, colonIdx);
      patternPort = pattern.slice(colonIdx + 1) || null;
    }
  }

  // ── 2. Parse origin ─────────────────────────────────────────────────────────
  let originProto, originHost, originPort;
  try {
    const u = new URL(origin);
    originProto = u.protocol;   // e.g. 'https:'
    originHost = u.hostname;   // e.g. 'api.example.com'
    originPort = u.port || null;
  } catch (e) {
    return false; // Malformed origin — reject
  }

  // ── 3. Protocol check ───────────────────────────────────────────────────────
  if (patternProto && patternProto.toLowerCase() !== originProto.toLowerCase()) {
    return false;
  }

  // ── 4. Port check ───────────────────────────────────────────────────────────
  const defaultPort = (originProto || '').toLowerCase() === 'https:' ? '443' : '80';
  const normPatternPort = patternPort === defaultPort ? null : patternPort;
  const normOriginPort = originPort === defaultPort ? null : originPort;

  if (normPatternPort !== normOriginPort) {
    return false;
  }

  // ── 5. Hostname check ───────────────────────────────────────────────────────
  // Security: wildcard must be at the very start and must be followed by a dot
  // and at least one label (e.g. 'domain') plus a TLD.
  // This ensures:
  //   - *.example.com   matches sub.example.com        ✔
  //   - *.example.com   does NOT match example.com     ✗  (no subdomain)
  //   - *.example.com   does NOT match evil.example.com.attacker.com  ✗  (anchored by $)
  if (!patternHost.startsWith('*.')) {
    // Non-wildcard host — plain case-insensitive compare
    return patternHost.toLowerCase() === originHost.toLowerCase();
  }

  // Build regex: escape the literal part after the '*', then anchor both sides
  const literalPart = patternHost.slice(1); // e.g. '.example.com'
  const escapedLiteral = escapeRegex(literalPart.toLowerCase());

  // Subdomain label: one or more chars from [a-z0-9-], no dots allowed
  // Full pattern: ^[a-z0-9-]+\.example\.com$
  const regexStr = '^[a-z0-9][a-z0-9\\-]*' + escapedLiteral + '$';
  const regex = new RegExp(regexStr, 'i');

  return regex.test(originHost);
}

module.exports = { wildcardMatch };