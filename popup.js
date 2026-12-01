let tab = null, origin = '', currentUrl = '', stack = 'generic', lastSummary = null, discovered = null;
const $ = (id) => document.getElementById(id);
const strategyEl = $('strategy');
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sget = (k) => chrome.storage.local.get(k);
const jobKey = () => 'job:' + strategyEl.value + ':' + currentUrl;
const fsKey = () => 'fs:' + origin;
const cls = (n) => (n == null ? '' : n >= 90 ? 'good' : n >= 50 ? 'warn' : 'bad');

// ---- runs in the page (activeTab + scripting): same-origin links, sitemap, stack ----
async function pageProbe() {
  const o = location.origin, out = new Map();
  const add = (u, w) => {
    try {
      const x = new URL(u, location.href);
      if (x.origin !== o || /\.(pdf|jpe?g|png|gif|svg|webp|zip|xml|mp4|css|js)$/i.test(x.pathname)) return;
      x.hash = ''; x.search = '';
      const k = x.href.replace(/\/$/, '') || o;
      const depth = x.pathname.split('/').filter(Boolean).length;
      out.set(k, (out.get(k) || 0) + w - depth * 0.3);
    } catch { /* bad url */ }
  };
  add(location.href, 10); add(o + '/', 8);
  document.querySelectorAll('a[href]').forEach((a) => add(a.href, a.closest('nav,header') ? 3 : a.closest('footer') ? 1 : 0.5));
  const locs = async (u) => { try { const t = await (await fetch(u, { credentials: 'omit' })).text(); return [...t.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]); } catch { return []; } };
  let sm = await locs(o + '/sitemap.xml');
  if (sm.length && sm.every((u) => /\.xml(\?|$)/i.test(u))) {
    const child = sm.find((u) => /page|post|product/i.test(u)) || sm[0];
    sm = await locs(child);
  }
  sm.slice(0, 200).forEach((u) => add(u, 1));
  const h = document.documentElement.innerHTML.slice(0, 300000);
  const g = (document.querySelector('meta[name=generator]') || {}).content || '';
  const stack = (window.Shopify || /cdn\.shopify\.com/.test(h)) ? 'shopify'
    : (window.__NEXT_DATA__ || document.getElementById('__next') || /\/_next\/static\//.test(h)) ? 'nextjs'
    : (/WordPress/i.test(g) || /wp-content|wp-includes/.test(h)) ? 'wordpress' : 'generic';
  return { urls: [...out.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]), stack };
}

async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  $('version').textContent = 'v' + chrome.runtime.getManifest().version;
  $('price').textContent = CFG.PRICE;
  const u = (tab && tab.url) || '';
  if (!/^https?:\/\//i.test(u)) { $('url').textContent = 'Open a regular web page (http/https) to analyze it.'; $('analyze').disabled = true; return; }
  currentUrl = u; origin = new URL(u).origin;
  $('url').textContent = u;
  $('offerHost').textContent = new URL(u).hostname.replace(/^www\./, '');
  const saved = await sget(['strategy', 'psiKey']);
  if (saved.strategy) strategyEl.value = saved.strategy;
  if (saved.psiKey) $('psiKey').value = saved.psiKey;
  strategyEl.addEventListener('change', () => { chrome.storage.local.set({ strategy: strategyEl.value }); loadJob(); });
  chrome.storage.onChanged.addListener((ch) => {
    if (ch[jobKey()]) showJob(ch[jobKey()].newValue);
    if (ch[fsKey()]) renderOffer(ch[fsKey()].newValue);
  });
  loadJob();
  $('offer').classList.remove('hidden');
  renderOffer((await sget(fsKey()))[fsKey()]);
}

// ---------- free brief ----------
async function loadJob() { showJob((await sget(jobKey()))[jobKey()]); }
function showJob(job) {
  $('results').classList.add('hidden'); $('status').innerHTML = ''; $('analyze').disabled = false;
  if (!job) return;
  if (job.status === 'running' && Date.now() - job.at < 180000) {
    $('analyze').disabled = true;
    $('status').innerHTML = '<div class="loader"><div class="spinner"></div>Running Lighthouse… 10-30 s. You can close this popup.</div>';
  } else if (job.status === 'done') { lastSummary = job.summary; renderScores(job.summary); }
  else $('status').innerHTML = '<div class="err">' + escHtml(job.status === 'running' ? 'The audit was interrupted. Try again.' : job.error) + '</div>';
}
function renderScores(s) {
  const rows = [['performance', 'Perf'], ['accessibility', 'A11y'], ['best-practices', 'Best'], ['seo', 'SEO']];
  $('scores').innerHTML = rows.map(([k, l]) => '<div class="score"><div class="num ' + cls(s.scores[k]) + '">' + s.scores[k] + '</div><div class="lbl">' + l + '</div></div>').join('');
  $('stats').innerHTML = '<span><b>' + s.audits.length + '</b> failing</span><span>' + s.strategy + '</span><span>' + escHtml(fmtField(s.field)) + '</span>';
  $('results').classList.remove('hidden');
}
$('analyze').addEventListener('click', () => {
  showJob({ status: 'running', at: Date.now() });
  chrome.runtime.sendMessage({ type: 'audit', url: currentUrl, strategy: strategyEl.value });
});
async function detectStack() {
  if (discovered) return discovered;
  try {
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, world: 'MAIN', func: pageProbe });
    discovered = r.result;
  } catch { discovered = { urls: [currentUrl], stack: 'generic' }; }
  stack = discovered.stack;
  return discovered;
}
const briefMd = async () => singleBrief(lastSummary, (await detectStack()).stack);
function saveFile(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('download').addEventListener('click', async () => saveFile('CLAUDE.md', await briefMd()));
$('copy').addEventListener('click', async () => {
  const b = $('copy'), t = b.textContent;
  try { await navigator.clipboard.writeText(await briefMd()); b.textContent = 'Copied!'; setTimeout(() => (b.textContent = t), 1500); }
  catch { $('status').innerHTML = '<div class="err">Could not copy. Use Download.</div>'; }
});
$('askClaude').addEventListener('click', async () => {
  const intro = 'I ran PageSpeed Insights on ' + lastSummary.url + ' (' + lastSummary.strategy + '). Fix the failing audits below in this repository with minimal, surgical changes; group commits by category.\n\n';
  chrome.tabs.update({ url: 'claude://code/new?q=' + encodeURIComponent((intro + await briefMd()).slice(0, 6000)) });
});
$('viewLh').addEventListener('click', () => chrome.tabs.create({ url: 'https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(lastSummary.url) + '&form_factor=' + (lastSummary.strategy === 'desktop' ? 'desktop' : 'mobile') }));
$('saveKey').addEventListener('click', async () => { await chrome.storage.local.set({ psiKey: $('psiKey').value.trim() }); $('saveKey').textContent = 'Saved'; setTimeout(() => ($('saveKey').textContent = 'Save'), 1200); });

// ---------- full-site brief ----------
async function unlocked() {
  if (!CFG.CHECKOUT_URL) return true;
  const { license } = await sget('license');
  return !!license && CFG.LICENSE_HASHES.includes(await sha256(license));
}

async function renderOffer(job) {
  const box = $('offerAction');
  if (job && job.status === 'running' && Date.now() - job.at < 180000) {
    const pct = Math.round((job.done / job.total) * 100);
    box.innerHTML = '<div class="loader"><div class="spinner"></div>Auditing ' + job.urls.length + ' pages × 2 strategies × ' + CFG.RUNS + ' runs… ' + pct + '%</div><div class="bar"><i style="width:' + pct + '%"></i></div><div class="small">Takes several minutes. You can close this popup.</div>';
    return;
  }
  if (job && job.status === 'done') {
    const failed = (job.errors || []).length;
    box.innerHTML = '<div class="stats"><span><b>' + Object.keys(job.results).length + '</b> pages</span><span>' + escHtml(STACK_NAME[job.stack]) + '</span>' + (job.before ? '<span>re-tested</span>' : '') + (failed ? '<span class="bad">' + failed + ' runs failed</span>' : '') + '</div>' +
      '<div class="actions"><button class="primary" id="fsDownload">Download full-site CLAUDE.md</button><button id="fsCopy">Copy</button><button id="fsRetest">Re-test after deploy (before/after)</button><button id="fsRedo">Choose pages again</button></div>';
    $('fsDownload').onclick = () => saveFile('CLAUDE.md', fullBrief(job));
    $('fsCopy').onclick = async () => { await navigator.clipboard.writeText(fullBrief(job)); $('fsCopy').textContent = 'Copied!'; };
    $('fsRetest').onclick = () => chrome.runtime.sendMessage({ type: 'fullsite', origin, urls: job.urls, stack: job.stack, retest: true });
    $('fsRedo').onclick = () => renderOffer(null);
    return;
  }
  const err = job && job.status === 'error' ? '<div class="err">' + escHtml(job.error || 'Audit failed') + '</div>' : '';
  if (!(await unlocked())) {
    box.innerHTML = err + '<button class="primary offer-cta" id="buy">Get the full-site brief · ' + CFG.PRICE + '</button>' +
      '<div class="row" style="margin-top:8px"><input id="lic" placeholder="License key" style="flex:1" /><button id="act">Activate</button></div><div class="small" id="licMsg">Already paid? Paste your license key.</div>';
    $('buy').onclick = () => chrome.tabs.create({ url: CFG.CHECKOUT_URL });
    $('act').onclick = async () => {
      const k = $('lic').value.trim();
      if (CFG.LICENSE_HASHES.includes(await sha256(k))) { await chrome.storage.local.set({ license: k }); renderOffer(job); }
      else $('licMsg').textContent = 'Invalid license key.';
    };
    return;
  }
  const d = await detectStack();
  box.innerHTML = err + '<div class="small">Pages to audit (one per line, max ' + CFG.MAX_PAGES + '):</div><textarea id="pages">' + escHtml(d.urls.slice(0, CFG.MAX_PAGES).join('\n')) + '</textarea>' +
    '<div class="row" style="margin-top:8px"><select id="stack">' + Object.entries(STACK_NAME).map(([k, v]) => '<option value="' + k + '"' + (k === d.stack ? ' selected' : '') + '>' + v + '</option>').join('') + '</select><button class="primary" id="runFull">Run full-site audit</button></div>';
  $('runFull').onclick = () => {
    const urls = [...new Set($('pages').value.split('\n').map((s) => s.trim()).filter((s) => { try { return new URL(s).origin === origin; } catch { return false; } }))].slice(0, CFG.MAX_PAGES);
    if (!urls.length) { $('offerAction').insertAdjacentHTML('afterbegin', '<div class="err">Add at least one URL on ' + escHtml(origin) + '</div>'); return; }
    chrome.runtime.sendMessage({ type: 'fullsite', origin, urls, stack: $('stack').value, retest: false });
  };
}

init();
