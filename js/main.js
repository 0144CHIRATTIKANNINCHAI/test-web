/**
 * main.js — Shared utilities for CloudShield Platform
 * Real-time clock, system status, mobile nav toggle
 */

// ── Real-time Clock ──
function updateClock() {
  const el = document.getElementById('navClock');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

setInterval(updateClock, 1000);
updateClock();

// ── System Status Check ──
async function checkSystemStatus() {
  const dot = document.getElementById('statusDot');
  const text = document.getElementById('statusText');
  const badge = document.getElementById('systemStatus');

  try {
    const start = performance.now();
    const res = await fetch('/api/info');
    const latency = Math.round(performance.now() - start);

    if (res.ok) {
      if (dot) dot.classList.remove('offline');
      if (text) text.textContent = 'Online';
      if (badge) {
        badge.textContent = '● Online';
        badge.className = 'status-badge online';
      }

      // Update stats on landing page
      const statLatency = document.getElementById('statLatency');
      if (statLatency) statLatency.textContent = latency + 'ms';

      const statRequests = document.getElementById('statRequests');
      if (statRequests) {
        let count = parseInt(statRequests.dataset.count || '0') + 1;
        statRequests.dataset.count = count;
        statRequests.textContent = count.toLocaleString();
      }
    } else {
      throw new Error('Not OK');
    }
  } catch (e) {
    if (dot) dot.classList.add('offline');
    if (text) text.textContent = 'Offline';
    if (badge) {
      badge.textContent = '● Offline';
      badge.className = 'status-badge offline';
    }
  }
}

checkSystemStatus();
setInterval(checkSystemStatus, 30000);

// ── Mobile Nav Toggle ──
document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('active');
      toggle.textContent = links.classList.contains('active') ? '✕' : '☰';
    });
  }

  // Close mobile menu on link click
  if (links) {
    links.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('active');
        if (toggle) toggle.textContent = '☰';
      });
    });
  }

  // Scroll effect for navbar
  var navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 10) {
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
      } else {
        navbar.style.boxShadow = 'none';
      }
    });
  }
});
