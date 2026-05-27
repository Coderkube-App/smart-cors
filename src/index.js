const { smartCors } = require('./middleware/corsMiddleware');
const { matchOrigin } = require('./matchers/originMatcher');
const { wildcardMatch } = require('./matchers/wildcardMatcher');
const { validateConfig } = require('./validators/configValidator');
const { auditSecurity } = require('./validators/securityValidator');
const { getSuggestion } = require('./debugger/suggestionEngine');

module.exports = {
  smartCors,
  matchOrigin,
  wildcardMatch,
  validateConfig,
  auditSecurity,
  getSuggestion
};
