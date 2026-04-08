/* =============================================
   USER INTELLIGENCE DASHBOARD — APP LOGIC
   ============================================= */

const set = (id, val) => {
  const el = document.getElementById(id);
  if (el) el.textContent = val || 'N/A';
};
const setHTML = (id, html) => {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
};

/* ─── Boot ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  populateTraffic();
  populateDevice();
  populateSystem();
  updateFooterTime();
  setInterval(updateFooterTime, 1000);

  try {
    await populateGeo();
  } catch (e) {
    set('geo-ip', 'Unavailable');
    set('geo-country', 'Unavailable');
  }

  set('ua-string', navigator.userAgent);
  renderUAParsed(navigator.userAgent);

  document.getElementById('loading').style.display = 'none';
  document.getElementById('dashboard').style.display = 'grid';
});

/* ─── 1. Traffic Source ──────────────────── */
function populateTraffic() {
  const params = new URLSearchParams(window.location.search);
  const ref = document.referrer;

  const utmSource   = params.get('utm_source')   || '';
  const utmMedium   = params.get('utm_medium')   || '';
  const utmCampaign = params.get('utm_campaign') || '';
  const utmTerm     = params.get('utm_term')     || '';
  const utmContent  = params.get('utm_content')  || '';

  // Derive source & medium
  let source = utmSource;
  let medium = utmMedium;

  if (!source && ref) {
    try {
      const url = new URL(ref);
      const host = url.hostname.replace('www.', '');
      // Known social / search mappings
      const map = {
        'google.com': ['google', 'organic'],
        'bing.com':   ['bing',   'organic'],
        'yahoo.com':  ['yahoo',  'organic'],
        'duckduckgo.com': ['duckduckgo', 'organic'],
        'facebook.com': ['facebook', 'social'],
        'instagram.com': ['instagram', 'social'],
        'twitter.com': ['twitter', 'social'],
        'x.com': ['x', 'social'],
        'linkedin.com': ['linkedin', 'social'],
        'youtube.com': ['youtube', 'social'],
        't.co': ['twitter', 'social'],
        'reddit.com': ['reddit', 'social'],
        'whatsapp.com': ['whatsapp', 'social'],
        'pinterest.com': ['pinterest', 'social'],
        'tiktok.com': ['tiktok', 'social'],
        'snapchat.com': ['snapchat', 'social'],
      };
      const match = map[host];
      if (match) { source = match[0]; medium = medium || match[1]; }
      else        { source = host || 'referral';  medium = medium || 'referral'; }
    } catch {}
  }

  if (!source && !ref) { source = '(direct)'; medium = medium || '(none)'; }
  if (!medium)          medium = '(not set)';

  // Channel
  let channel = 'Direct';
  const m = medium.toLowerCase();
  const s = source.toLowerCase();
  if (m.includes('organic'))   channel = 'Organic Search';
  else if (m.includes('cpc') || m.includes('paid')) channel = 'Paid Search';
  else if (m.includes('email')) channel = 'Email';
  else if (m.includes('social') || ['facebook','instagram','twitter','x','linkedin','youtube','reddit','tiktok','pinterest','snapchat','whatsapp'].includes(s))
    channel = 'Social';
  else if (m.includes('referral') || (ref && source !== '(direct)')) channel = 'Referral';
  else if (m.includes('display') || m.includes('banner')) channel = 'Display';

  set('traffic-source',   source   || '—');
  set('traffic-medium',   medium   || '—');
  set('traffic-campaign', utmCampaign || '(not set)');
  set('traffic-referrer', ref || '(direct / none)');
  set('traffic-landing',  window.location.href);
  set('traffic-term',     utmTerm    || '(not set)');
  set('traffic-content',  utmContent || '(not set)');

  const el = document.getElementById('traffic-channel');
  if (el) el.innerHTML = `<span class="channel-tag">${channel}</span>`;
}

/* ─── 2. Device Information ─────────────── */
function populateDevice() {
  const ua = navigator.userAgent;

  // Parse device type
  const isMobile  = /Mobi|Android|iPhone|iPod|BlackBerry|Windows Phone/i.test(ua);
  const isTablet  = /iPad|Tablet|PlayBook|(Android(?!.*Mobi))/i.test(ua);
  const isTV      = /SmartTV|SMART-TV|Tizen|webOS/i.test(ua);
  const deviceType = isTV ? 'Smart TV' : isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop';

  // Emoji icon
  const iconMap = { 'Smart TV': '📺', 'Tablet': '📱', 'Mobile': '📱', 'Desktop': '🖥️' };
  const el = document.getElementById('device-icon-big');
  if (el) el.textContent = iconMap[deviceType];
  set('device-type-label', deviceType);
  set('device-type', deviceType);

  // Browser
  const browserInfo = parseBrowser(ua);
  set('device-browser',           browserInfo.name);
  set('device-browser-version',   browserInfo.version);

  // OS
  const osInfo = parseOS(ua);
  set('device-os',          osInfo.name);
  set('device-os-version',  osInfo.version);

  set('device-screen',  `${screen.width} × ${screen.height}`);
  set('device-viewport', `${window.innerWidth} × ${window.innerHeight}`);
  set('device-color',   `${screen.colorDepth}-bit`);
  set('device-pixel',   `${window.devicePixelRatio}x`);
  set('device-touch',   ('ontouchstart' in window || navigator.maxTouchPoints > 0) ? '✅ Yes' : '❌ No');
}

function parseBrowser(ua) {
  const tests = [
    { name: 'Edge',    re: /Edg\/([\d.]+)/ },
    { name: 'Opera',   re: /OPR\/([\d.]+)/ },
    { name: 'Samsung', re: /SamsungBrowser\/([\d.]+)/ },
    { name: 'UC Browser', re: /UCBrowser\/([\d.]+)/ },
    { name: 'Chrome',  re: /Chrome\/([\d.]+)/ },
    { name: 'Firefox', re: /Firefox\/([\d.]+)/ },
    { name: 'Safari',  re: /Version\/([\d.]+).*Safari/ },
    { name: 'IE',      re: /MSIE ([\d.]+)|Trident\/.*rv:([\d.]+)/ },
  ];
  for (const t of tests) {
    const m = ua.match(t.re);
    if (m) return { name: t.name, version: m[1] || m[2] || '' };
  }
  return { name: 'Unknown', version: '' };
}

function parseOS(ua) {
  const tests = [
    { name: 'Windows 11',      re: /Windows NT 10.0.*Win64/ },
    { name: 'Windows 10',      re: /Windows NT 10.0/ },
    { name: 'Windows 8.1',     re: /Windows NT 6.3/ },
    { name: 'Windows 8',       re: /Windows NT 6.2/ },
    { name: 'Windows 7',       re: /Windows NT 6.1/ },
    { name: 'Android',         re: /Android ([\d.]+)/ },
    { name: 'iOS',             re: /iPhone OS ([\d_]+)/ },
    { name: 'iPadOS',          re: /iPad.*OS ([\d_]+)/ },
    { name: 'macOS',           re: /Mac OS X ([\d_.]+)/ },
    { name: 'Linux',           re: /Linux/ },
    { name: 'Chrome OS',       re: /CrOS/ },
  ];
  for (const t of tests) {
    const m = ua.match(t.re);
    if (m) {
      const v = m[1] ? m[1].replace(/_/g, '.') : '';
      return { name: t.name, version: v };
    }
  }
  return { name: 'Unknown', version: '' };
}

/* ─── 3. Geographic Location (IP-based, multi-API fallback) ─── */
async function populateGeo() {
  const apis = [
    tryIpWhoIs,
    tryIpApi,
    tryIpInfo,
  ];

  let lastErr;
  for (const fn of apis) {
    try {
      const data = await fn();
      if (data) { applyGeoData(data); return; }
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('All geo APIs failed');
}

async function tryIpWhoIs() {
  const res  = await fetch('https://ipwho.is/');
  const d    = await res.json();
  if (!d || d.success === false) throw new Error('ipwho.is failed');
  return {
    ip: d.ip, country: d.country, country_code: d.country_code,
    region: d.region, city: d.city, postal: d.postal,
    lat: d.latitude, lon: d.longitude,
    timezone: d.timezone?.id, currency: d.currency?.code,
    isp: d.connection?.isp || d.org,
  };
}

async function tryIpApi() {
  const res = await fetch('https://ip-api.com/json/?fields=status,message,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org,query');
  const d   = await res.json();
  if (!d || d.status !== 'success') throw new Error('ip-api.com failed');
  return {
    ip: d.query, country: d.country, country_code: d.countryCode,
    region: d.regionName, city: d.city, postal: d.zip,
    lat: d.lat, lon: d.lon,
    timezone: d.timezone, currency: null,
    isp: d.isp || d.org,
  };
}

async function tryIpInfo() {
  const res = await fetch('https://ipinfo.io/json');
  const d   = await res.json();
  if (!d || !d.ip) throw new Error('ipinfo.io failed');
  const [lat, lon] = (d.loc || ',').split(',');
  return {
    ip: d.ip, country: d.country, country_code: d.country,
    region: d.region, city: d.city, postal: d.postal,
    lat: lat ? parseFloat(lat) : null, lon: lon ? parseFloat(lon) : null,
    timezone: d.timezone, currency: null,
    isp: d.org,
  };
}

function applyGeoData(d) {
  const flagEmoji = countryCodeToFlag(d.country_code || '');
  const flagEl = document.getElementById('geo-flag');
  if (flagEl) flagEl.textContent = flagEmoji || '🌍';

  set('geo-country-name', d.country || '—');
  set('geo-city-state',   [d.city, d.region].filter(Boolean).join(', ') || '—');
  set('geo-ip',       d.ip       || '—');
  set('geo-country',  d.country  || '—');
  set('geo-state',    d.region   || '—');
  set('geo-city',     d.city     || '—');
  set('geo-zip',      d.postal   || '—');
  set('geo-lat',      d.lat  != null ? String(d.lat)  : '—');
  set('geo-lon',      d.lon  != null ? String(d.lon)  : '—');
  set('geo-timezone', d.timezone || '—');
  set('geo-currency', d.currency || '—');
  set('geo-isp',      d.isp      || '—');
}

function countryCodeToFlag(code) {
  if (!code || code.length !== 2) return '🌍';
  return code.toUpperCase().replace(/./g, c =>
    String.fromCodePoint(127397 + c.charCodeAt(0))
  );
}

/* ─── 4. Network & System ───────────────── */
function populateSystem() {
  const nav = navigator;
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection || {};

  set('net-type',      conn.type         || conn.effectiveType || '—');
  set('net-speed',     conn.effectiveType ? conn.effectiveType.toUpperCase() : '—');
  set('net-downlink',  conn.downlink  != null ? `${conn.downlink} Mbps` : '—');
  set('net-rtt',       conn.rtt       != null ? `${conn.rtt} ms`        : '—');
  set('net-datasaver', conn.saveData  != null ? (conn.saveData ? '✅ On' : '❌ Off') : '—');
  set('net-online',    navigator.onLine ? '🟢 Online' : '🔴 Offline');

  set('sys-lang',     nav.language    || '—');
  set('sys-langs',    nav.languages ? nav.languages.join(', ') : '—');
  set('sys-cpu',      nav.hardwareConcurrency ? `${nav.hardwareConcurrency} cores` : '—');
  set('sys-memory',   nav.deviceMemory ? `${nav.deviceMemory} GB` : '—');
  set('sys-platform', nav.platform    || '—');
  set('sys-cookies',  nav.cookieEnabled ? '✅ Enabled' : '❌ Disabled');

  const dnt = nav.doNotTrack;
  set('sys-dnt', dnt === '1' || dnt === 'yes' ? '✅ Enabled' : dnt === '0' || dnt === 'no' ? '❌ Disabled' : '⚠️ Unspecified');

  const now = new Date();
  const offset = -now.getTimezoneOffset();
  const sign   = offset >= 0 ? '+' : '-';
  const h      = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
  const m      = String(Math.abs(offset) % 60).padStart(2, '0');
  set('sys-time',       now.toLocaleTimeString());
  set('sys-utcoffset',  `UTC${sign}${h}:${m}`);
}

/* ─── 5. User Agent Parsing ─────────────── */
function renderUAParsed(ua) {
  const browser = parseBrowser(ua);
  const os      = parseOS(ua);
  const isMobile = /Mobi|Android|iPhone|iPod/i.test(ua);
  const engine   = /Gecko/i.test(ua) && !/like Gecko/i.test(ua) ? 'Gecko'
                 : /AppleWebKit/i.test(ua) ? 'WebKit / Blink'
                 : /Trident/i.test(ua) ? 'Trident' : 'Unknown';

  const chips = [
    { label: 'Browser',  value: browser.name },
    { label: 'Version',  value: browser.version || 'Unknown' },
    { label: 'OS',       value: os.name },
    { label: 'OS Ver',   value: os.version || 'Unknown' },
    { label: 'Engine',   value: engine },
    { label: 'Mobile',   value: isMobile ? 'Yes' : 'No' },
    { label: 'Language', value: navigator.language },
    { label: 'Platform', value: navigator.platform || 'Unknown' },
  ];

  const html = chips.map(c => `
    <div class="ua-chip">
      <span class="ua-chip-label">${c.label}</span>
      <span class="ua-chip-value">${c.value}</span>
    </div>
  `).join('');

  setHTML('ua-parsed-grid', html);
}

/* ─── Copy UA ───────────────────────────── */
function copyUA() {
  const ua  = navigator.userAgent;
  const btn = document.getElementById('copy-ua-btn');
  navigator.clipboard.writeText(ua).then(() => {
    btn.classList.add('copied');
    btn.textContent = '✓ Copied!';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy`;
    }, 2500);
  }).catch(() => {
    btn.textContent = 'Failed';
    setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
  });
}

/* ─── Footer Clock ──────────────────────── */
function updateFooterTime() {
  const el = document.getElementById('footer-time');
  if (el) el.textContent = `Last updated: ${new Date().toLocaleString()}`;
}
