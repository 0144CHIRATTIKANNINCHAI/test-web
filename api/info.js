/**
 * /api/info — Returns visitor metadata
 * No rate limiting, no CSP headers (intentionally)
 */
module.exports = function (req, res) {
  var ip =
    req.headers['x-real-ip'] ||
    req.headers['x-forwarded-for'] ||
    req.headers['cf-connecting-ip'] ||
    req.connection.remoteAddress ||
    'Unknown';

  // If x-forwarded-for contains multiple IPs, take the first
  if (ip && ip.indexOf(',') > -1) {
    ip = ip.split(',')[0].trim();
  }

  var data = {
    ip: ip,
    userAgent: req.headers['user-agent'] || 'Unknown',
    method: req.method,
    url: req.url,
    timestamp: new Date().toISOString(),
    headers: req.headers
  };

  // No security headers set intentionally
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Content-Type', 'application/json');

  res.status(200).json(data);
};
