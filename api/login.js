/**
 * /api/login — Accepts credentials without validation
 * INTENTIONALLY VULNERABLE: No authentication, echoes credentials back
 */
module.exports = function (req, res) {
  // No security headers set intentionally
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Content-Type', 'application/json');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  var username = '';
  var password = '';

  if (req.body) {
    username = req.body.username || '';
    password = req.body.password || '';
  }

  // INTENTIONALLY VULNERABLE: No validation, echoes credentials back
  var data = {
    status: 'received',
    message: 'Login attempt processed',
    username: username,
    password: password,
    authenticated: false,
    timestamp: new Date().toISOString(),
    session: null,
    ip: req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'Unknown'
  };

  res.status(200).json(data);
};
