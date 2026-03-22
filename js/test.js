/**
 * test.js — Payload testing console
 * INTENTIONALLY VULNERABLE: Uses innerHTML without sanitization
 */

var requestHistory = [];

// ── Send Search Payload ──
async function sendSearch() {
  var payload = document.getElementById('searchPayload').value;
  var responsePanel = document.getElementById('searchResponse');

  if (!payload.trim()) {
    responsePanel.innerHTML = '<span style="color: var(--warning);">⚠ Please enter a payload</span>';
    return;
  }

  responsePanel.innerHTML = '<span style="color: var(--text-muted);">Sending request...</span>';

  try {
    var res = await fetch('/api/search?q=' + encodeURIComponent(payload));
    var data = await res.json();

    // INTENTIONALLY VULNERABLE: Renders response using innerHTML without sanitization
    responsePanel.innerHTML =
      '<div style="margin-bottom: 8px; color: var(--success);">✓ Response received (Status: ' + res.status + ')</div>' +
      '<div style="padding: 12px; background: rgba(0,0,0,0.3); border-radius: 8px; margin-bottom: 8px;">' +
      '<strong>Query:</strong> ' + data.query + '</div>' +
      '<div style="padding: 12px; background: rgba(0,0,0,0.3); border-radius: 8px;">' +
      '<strong>Results:</strong> ' + data.results + '</div>';

    addHistory('GET', '/api/search?q=...', res.status, payload);
  } catch (e) {
    responsePanel.innerHTML = '<span style="color: var(--danger);">✕ Error: ' + e.message + '</span>';
    addHistory('GET', '/api/search?q=...', 'Error', payload);
  }
}

// ── Send Login Request ──
async function sendLogin() {
  var username = document.getElementById('loginUsername').value;
  var password = document.getElementById('loginPassword').value;
  var responsePanel = document.getElementById('loginResponse');

  if (!username && !password) {
    responsePanel.innerHTML = '<span style="color: var(--warning);">⚠ Please enter credentials</span>';
    return;
  }

  responsePanel.innerHTML = '<span style="color: var(--text-muted);">Sending request...</span>';

  try {
    var res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username, password: password })
    });
    var data = await res.json();

    // INTENTIONALLY VULNERABLE: Renders response using innerHTML
    responsePanel.innerHTML =
      '<div style="margin-bottom: 8px; color: var(--success);">✓ Response received (Status: ' + res.status + ')</div>' +
      '<pre style="padding: 12px; background: rgba(0,0,0,0.3); border-radius: 8px; white-space: pre-wrap; color: var(--text-secondary);">' +
      JSON.stringify(data, null, 2) + '</pre>';

    addHistory('POST', '/api/login', res.status, 'user: ' + username);
  } catch (e) {
    responsePanel.innerHTML = '<span style="color: var(--danger);">✕ Error: ' + e.message + '</span>';
    addHistory('POST', '/api/login', 'Error', 'user: ' + username);
  }
}

// ── Clear Functions ──
function clearSearch() {
  document.getElementById('searchPayload').value = '';
  document.getElementById('searchResponse').innerHTML =
    '<span style="color: var(--text-muted);">Response will appear here...</span>';
}

function clearLogin() {
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginResponse').innerHTML =
    '<span style="color: var(--text-muted);">Login response will appear here...</span>';
}

// ── Request History ──
function addHistory(method, endpoint, status, payload) {
  var now = new Date();
  var time = now.toLocaleTimeString('en-US', { hour12: false });

  requestHistory.unshift({
    time: time,
    method: method,
    endpoint: endpoint,
    status: status,
    payload: payload.length > 60 ? payload.substring(0, 60) + '...' : payload
  });

  // Keep last 20
  if (requestHistory.length > 20) requestHistory.pop();

  renderHistory();
}

function renderHistory() {
  var tbody = document.getElementById('historyBody');
  if (!tbody) return;

  if (requestHistory.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:2rem;">No requests yet</td></tr>';
    return;
  }

  var html = '';
  for (var i = 0; i < requestHistory.length; i++) {
    var entry = requestHistory[i];
    var statusColor = entry.status === 200 ? 'var(--success)' :
                      entry.status === 'Error' ? 'var(--danger)' : 'var(--warning)';
    html +=
      '<tr>' +
      '<td style="white-space:nowrap; color:var(--text-muted);">' + entry.time + '</td>' +
      '<td><span class="endpoint-method ' + (entry.method === 'GET' ? 'get' : 'post') + '">' + entry.method + '</span> ' + entry.endpoint + '</td>' +
      '<td style="color:' + statusColor + '; font-weight:600;">' + entry.status + '</td>' +
      '<td style="font-family:monospace; font-size:0.75rem; color:var(--text-muted);">' + escapeHtml(entry.payload) + '</td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
}

function clearHistory() {
  requestHistory = [];
  renderHistory();
}

// ── Quick Payload Buttons ──
document.addEventListener('DOMContentLoaded', function () {
  var buttons = document.querySelectorAll('.quick-payload');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var payload = this.getAttribute('data-payload');
      document.getElementById('searchPayload').value = payload;
      // Visual feedback
      this.style.borderColor = 'var(--accent)';
      this.style.color = 'var(--accent)';
      setTimeout(function () {
        btn.style.borderColor = '';
        btn.style.color = '';
      }, 800);
    });
  });
});

// ── Utility ──
function escapeHtml(str) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
