/**
 * /api/search — Reflects query parameter in response
 * INTENTIONALLY VULNERABLE: No input sanitization (XSS reflection)
 */
module.exports = function (req, res) {
  var query = req.query.q || '';

  // No security headers set intentionally
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Content-Type', 'application/json');

  // INTENTIONALLY VULNERABLE: Reflects input without sanitization
  var data = {
    query: query,
    results: 'Search results for: ' + query,
    count: Math.floor(Math.random() * 100) + 1,
    timestamp: new Date().toISOString()
  };

  res.status(200).json(data);
};
