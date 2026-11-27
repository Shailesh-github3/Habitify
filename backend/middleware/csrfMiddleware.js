const crypto = require('crypto');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Ensure a readable csrfToken cookie exists for double-submit CSRF protection.
 */
function ensureCsrfCookie(req, res) {
  if (req.cookies?.csrfToken) {
    return req.cookies.csrfToken;
  }

  const token = crypto.randomBytes(32).toString('hex');
  res.cookie('csrfToken', token, {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  return token;
}

/**
 * Verify X-CSRF-Token header matches csrfToken cookie on state-changing requests
 * when an authenticated session cookie is present.
 */
function verifyCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Only enforce double-submit token when an auth cookie is present
  if (!req.cookies?.token) {
    return next();
  }

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ message: 'Invalid or missing CSRF token' });
  }

  next();
}

module.exports = { ensureCsrfCookie, verifyCsrf };
