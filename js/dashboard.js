/**
 * dashboard.js — Request metadata display
 * Fetches /api/info and renders connection details, headers
 */

var autoRefreshInterval = null;
var rawJsonData = null;

// ── Fetch and Render Dashboard Data ──
async function refreshData() {
  var btnRefresh = document.getElementById('btnRefresh');
  if (btnRefresh) {
    btnRefresh.textContent = '↻ Loading...';
    btnRefresh.disabled = true;
  }

  try {
    var res = await fetch('/api/info');
    var data = await res.json();
    rawJsonData = data;

    renderConnectionCards(data);
    renderUserAgent(data);
    renderConnectionDetails(data);
    renderHeaders(data);
    renderRawJson(data);
  } catch (e) {
    document.getElementById('rawJsonPanel').innerHTML =
      '<span style="color: var(--danger);">✕ Failed to fetch data: ' + e.message + '</span>';
  } finally {
    if (btnRefresh) {
      btnRefresh.textContent = '↻ Refresh';
      btnRefresh.disabled = false;
    }
  }
}

// ── Render Connection Cards ──
function renderConnectionCards(data) {
  var ipEl = document.getElementById('dashIp');
  var platformEl = document.getElementById('dashPlatform');
  var protocolEl = document.getElementById('dashProtocol');
  var timestampEl = document.getElementById('dashTimestamp');

  if (ipEl) ipEl.textContent = data.ip || 'Unknown';
  if (platformEl) {
    var ua = data.userAgent || '';
    var platform = 'Unknown';
    if (ua.indexOf('Windows') > -1) platform = 'Windows';
    else if (ua.indexOf('Mac') > -1) platform = 'macOS';
    else if (ua.indexOf('Linux') > -1) platform = 'Linux';
    else if (ua.indexOf('Android') > -1) platform = 'Android';
    else if (ua.indexOf('iPhone') > -1) platform = 'iOS';
    platformEl.textContent = platform;
  }
  if (protocolEl) {
    var proto = (data.headers && data.headers['x-forwarded-proto']) || 'HTTP';
    protocolEl.textContent = proto.toUpperCase();
  }
  if (timestampEl) {
    timestampEl.textContent = new Date().toLocaleTimeString('en-US', { hour12: false });
  }
}

// ── Render User Agent ──
function renderUserAgent(data) {
  var el = document.getElementById('dashUserAgent');
  if (!el) return;
  el.textContent = data.userAgent || 'Unknown';
}

// ── Render Connection Details ──
function renderConnectionDetails(data) {
  var ipEl = document.getElementById('connIp');
  var hostEl = document.getElementById('connHost');
  var protoEl = document.getElementById('connProtocol');
  var methodEl = document.getElementById('connMethod');

  if (ipEl) ipEl.textContent = data.ip || 'Unknown';
  if (hostEl) hostEl.textContent = (data.headers && data.headers['host']) || 'Unknown';
  if (protoEl) protoEl.textContent = ((data.headers && data.headers['x-forwarded-proto']) || 'http').toUpperCase();
  if (methodEl) methodEl.textContent = data.method || 'GET';
}

// ── Render Headers Table ──
function renderHeaders(data) {
  var tbody = document.getElementById('headersBody');
  var countEl = document.getElementById('headerCount');
  var headers = data.headers || {};
  var keys = Object.keys(headers);

  if (countEl) countEl.textContent = keys.length + ' headers';

  if (!tbody) return;

  if (keys.length === 0) {
    tbody.innerHTML = '<tr><td colspan="2" style="text-align:center; color:var(--text-muted); padding:2rem;">No headers found</td></tr>';
    return;
  }

  var html = '';
  keys.sort();
  for (var i = 0; i < keys.length; i++) {
    html +=
      '<tr>' +
      '<td class="header-name">' + escapeHtml(keys[i]) + '</td>' +
      '<td>' + escapeHtml(String(headers[keys[i]])) + '</td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
}

// ── Render Raw JSON ──
function renderRawJson(data) {
  var el = document.getElementById('rawJsonPanel');
  if (!el) return;
  el.textContent = JSON.stringify(data, null, 2);
}

// ── Copy Raw JSON ──
function copyRawJson() {
  if (!rawJsonData) return;
  var text = JSON.stringify(rawJsonData, null, 2);

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(function () {
      showCopyFeedback();
    });
  } else {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showCopyFeedback();
  }
}

function showCopyFeedback() {
  var btn = document.querySelector('[onclick="copyRawJson()"]');
  if (!btn) return;
  var original = btn.textContent;
  btn.textContent = '✓ Copied!';
  btn.style.borderColor = 'var(--success)';
  btn.style.color = 'var(--success)';
  setTimeout(function () {
    btn.textContent = original;
    btn.style.borderColor = '';
    btn.style.color = '';
  }, 1500);
}

// ── Auto-Refresh Toggle ──
function toggleAutoRefresh() {
  var btn = document.getElementById('btnAutoRefresh');

  if (autoRefreshInterval) {
    clearInterval(autoRefreshInterval);
    autoRefreshInterval = null;
    if (btn) {
      btn.textContent = 'Auto: Off';
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-secondary');
    }
  } else {
    autoRefreshInterval = setInterval(refreshData, 5000);
    if (btn) {
      btn.textContent = 'Auto: On (5s)';
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
    }
  }
}

// ── Utility ──
function escapeHtml(str) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ── Initialize ──
document.addEventListener('DOMContentLoaded', function () {
  refreshData();
});
