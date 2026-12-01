// Shared by background.js and popup.js. No build step.
const CFG = {
  PSI: 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed',
  MAX_PAGES: 10,
  RUNS: 3,            // runs per page per strategy, middle result kept
  CONCURRENCY: 3,
  PRICE: '$19',
  // Payment is optional. Leave CHECKOUT_URL empty and the full-site brief is open.
  // To charge: create a Stripe/Lemon Squeezy payment link, put it here, and put
  // the SHA-256 hex of each license key you sell in LICENSE_HASHES.
  CHECKOUT_URL: '',
  LICENSE_HASHES: [],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// ---------- PageSpeed Insights ----------
async function psiRun(url, strategy, key, tries = 3) {
  const p = new URLSearchParams({ url, strategy });
  ['performance', 'accessibility', 'best-practices', 'seo'].forEach((c) => p.append('category', c));
  if (key) p.set('key', key);
  for (let i = 0; i < tries; i++) {
    const r = await fetch(CFG.PSI + '?' + p);
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 500) && i < tries - 1) { await sleep(5000 * (i + 1)); continue; }
    let msg = '';
    try { msg = (await r.json()).error.message; } catch { /* no body */ }
    const hint = r.status === 429 ? ' Add a free PageSpeed API key in Settings.' : '';
    throw new Error('PageSpeed API ' + r.status + ': ' + (msg || 'request failed') + hint);
  }
}

function summarize(j, strategy) {
  const lr = j.lighthouseResult;
  const cats = lr.categories, scores = {}, catOf = {}, skip = new Set();
  for (const [k, c] of Object.entries(cats)) {
    scores[k] = Math.round((c.score ?? 0) * 100);
    for (const ref of c.auditRefs) {
      if (!catOf[ref.id]) catOf[ref.id] = k;
      if (ref.group === 'metrics' || ref.group === 'hidden') skip.add(ref.id);
    }
  }
  const audits = [];
  for (const a of Object.values(lr.audits)) {
    if (skip.has(a.id) || a.score == null || a.score >= 0.9) continue;
    if (['informative', 'manual', 'notApplicable', 'error'].includes(a.scoreDisplayMode)) continue;
    const link = ((a.description || '').match(/\[Learn[^\]]*\]\((https?:[^)]+)\)/) || [])[1] || '';
    const raw = a.details?.items;
    const items = (Array.isArray(raw) ? raw : []).map((it) =>
      it.url || it.source?.url || it.node?.selector || it.node?.snippet || it.label || ''
    ).filter(Boolean).map((s) => String(s).slice(0, 120)).slice(0, 5);
    audits.push({
      id: a.id, title: a.title, cat: catOf[a.id] || 'performance',
      desc: (a.description || '').replace(/\s*\[Learn[^\]]*\]\([^)]*\)\.?/g, '').trim(),
      link, score: a.score, display: a.displayValue || '',
      savingsMs: Math.round(a.details?.overallSavingsMs || 0),
      savingsBytes: Math.round(a.details?.overallSavingsBytes || 0), items,
    });
  }
  const m = (id) => lr.audits[id] ? { v: lr.audits[id].numericValue, d: lr.audits[id].displayValue || '' } : null;
  const field = (() => {
    const e = j.loadingExperience, o = j.originLoadingExperience;
    const src = e?.metrics ? e : o?.metrics ? o : null;
    if (!src) return null;
    const g = (k) => src.metrics[k] ? { p: src.metrics[k].percentile, c: src.metrics[k].category } : null;
    return { scope: e?.metrics ? 'page' : 'origin', overall: src.overall_category,
      lcp: g('LARGEST_CONTENTFUL_PAINT_MS'), inp: g('INTERACTION_TO_NEXT_PAINT'),
      cls: g('CUMULATIVE_LAYOUT_SHIFT_SCORE'), fcp: g('FIRST_CONTENTFUL_PAINT_MS') };
  })();
  return {
    url: lr.finalUrl || lr.requestedUrl, strategy, fetchedAt: Date.now(), scores, audits, field,
    metrics: { lcp: m('largest-contentful-paint'), cls: m('cumulative-layout-shift'),
      tbt: m('total-blocking-time'), fcp: m('first-contentful-paint'), si: m('speed-index') },
  };
}

function pickMedian(runs) {
  const s = [...runs].sort((a, b) => a.scores.performance - b.scores.performance);
  return s[Math.floor(s.length / 2)];
}

// ---------- grouping, stack tips ----------
function groupOf(a) {
  if (a.cat === 'accessibility') return 'Accessibility';
  if (a.cat === 'seo') return 'SEO';
  if (a.cat === 'best-practices') return 'Best practices';
  const id = a.id;
  if (/image|lcp|offscreen|responsive|webp|avif|animated|lazy/.test(id)) return 'Images';
  if (/javascript|bootup|mainthread|main-thread|third-party|legacy|duplicated|tbt|long-task|dom-size|reflow/.test(id)) return 'JavaScript';
  if (/css|font|render-blocking/.test(id)) return 'CSS & fonts';
  if (/cache|compression|redirect|server-response|http2|network|preconnect|latency|dns|document/.test(id)) return 'Server & caching';
  return 'Other performance';
}

const TIPS = {
  'Images': {
    generic: 'Serve AVIF/WebP, set explicit width/height, use srcset/sizes, lazy-load only below-the-fold images, preload the LCP image with fetchpriority="high".',
    wordpress: 'Use core responsive images (wp_get_attachment_image), add an optimizer plugin for WebP/AVIF, and exclude the LCP image from lazy-loading (fetchpriority="high").',
    shopify: 'Use the image_url filter with width plus image_tag (auto srcset). On the hero image pass loading: "eager" and fetchpriority: "high".',
    nextjs: 'Use next/image with correct sizes, add priority to the LCP image, and set images.formats to ["image/avif","image/webp"] in next.config.',
  },
  'JavaScript': {
    generic: 'Split bundles, defer non-critical scripts, remove unused code, and delay third-party tags until interaction or idle.',
    wordpress: 'Dequeue plugin scripts on pages that do not need them (wp_dequeue_script), add defer/async via script_loader_tag, remove unused plugins.',
    shopify: 'Remove unused apps (each injects scripts), move app scripts to defer, load theme JS with defer, avoid jQuery-only features.',
    nextjs: 'Use next/dynamic for heavy client components, next/script with strategy="lazyOnload" for third parties, check the bundle with @next/bundle-analyzer, keep components server-side by default.',
  },
  'CSS & fonts': {
    generic: 'Inline critical CSS, load the rest async, remove unused CSS, self-host fonts with font-display: swap and preload the main one.',
    wordpress: 'Use a critical-CSS/unused-CSS feature of the caching plugin, host fonts locally, and add font-display: swap.',
    shopify: 'Inline critical CSS in theme.liquid, load non-critical stylesheets with media="print" onload, trim theme CSS, set font_display: swap in font_face.',
    nextjs: 'Use next/font (self-hosts, no layout shift), prefer CSS modules or Tailwind purge, avoid global CSS imports in client bundles.',
  },
  'Server & caching': {
    generic: 'Enable Brotli/gzip, set long immutable Cache-Control on hashed assets, reduce redirects, preconnect to required origins, lower TTFB with a CDN or page cache.',
    wordpress: 'Install a full-page cache (server or plugin), enable Brotli/gzip in the web server, put a CDN in front, use object cache (Redis).',
    shopify: 'Shopify already serves a CDN and compression: remove redirect chains, and drop third-party hosts that add DNS/TLS cost.',
    nextjs: 'Use static generation or ISR where possible, set Cache-Control via headers() in next.config, deploy on an edge/CDN host, and stream with Suspense.',
  },
  'Accessibility': {
    generic: 'Fix each element listed: add labels/alt text, raise contrast to WCAG AA (4.5:1), give links and buttons accessible names, keep heading order.',
    wordpress: 'Fix in the theme templates first (alt attributes, aria-label on icon links), then the plugin output that produces the markup.',
    shopify: 'Edit the theme sections/snippets that render the element; add alt text to images in the admin; use aria-label on icon-only buttons.',
    nextjs: 'Fix in the component that renders the element; add alt to next/image, use <label htmlFor>, add eslint-plugin-jsx-a11y to catch regressions.',
  },
  'SEO': {
    generic: 'Add unique <title> and meta description, a canonical link, valid robots rules, descriptive link text, and a viewport meta tag.',
    wordpress: 'Set titles/descriptions via the SEO plugin, check Settings > Reading (search engine visibility), fix robots.txt.',
    shopify: 'Edit titles/descriptions in Online Store > Preferences and per-page SEO fields; check robots.txt.liquid.',
    nextjs: 'Export metadata (generateMetadata) per route, add app/robots.ts and app/sitemap.ts, use semantic <a> for navigation.',
  },
  'Best practices': {
    generic: 'Fix console errors, serve everything over HTTPS, update deprecated APIs and vulnerable libraries, set image aspect ratios.',
    wordpress: 'Update core, theme and plugins; remove plugins that log console errors; force HTTPS in Settings > General.',
    shopify: 'Update theme and apps; remove apps that throw console errors; check the theme for deprecated Liquid or JS.',
    nextjs: 'Upgrade next and dependencies, fix hydration warnings, remove console.error sources, use next/image to set aspect ratios.',
  },
  'Other performance': {
    generic: 'Reserve space for late-loading content (width/height, min-height), avoid inserting content above existing content, trim DOM size.',
    wordpress: 'Set explicit dimensions on embeds/ads/iframes and avoid page-builder wrappers that nest the DOM deeply.',
    shopify: 'Reserve space for app widgets and banners; keep sections lean.',
    nextjs: 'Reserve space for client-loaded content, use Suspense fallbacks with fixed heights.',
  },
};
const tip = (group, stack) => (TIPS[group] || TIPS['Other performance'])[stack] || (TIPS[group] || TIPS['Other performance']).generic;
const STACK_NAME = { generic: 'Generic / unknown', wordpress: 'WordPress', shopify: 'Shopify', nextjs: 'Next.js' };

// ---------- markdown ----------
const BT = '\x60';
const fmtMs = (v) => v == null ? '–' : v >= 1000 ? (v / 1000).toFixed(1) + ' s' : Math.round(v) + ' ms';
function fmtField(f) {
  if (!f) return 'no field data (not enough Chrome visitors)';
  const p = [];
  if (f.lcp) p.push('LCP ' + fmtMs(f.lcp.p) + ' (' + f.lcp.c + ')');
  if (f.inp) p.push('INP ' + f.inp.p + ' ms (' + f.inp.c + ')');
  if (f.cls) p.push('CLS ' + (f.cls.p / 100).toFixed(2) + ' (' + f.cls.c + ')');
  return p.join(', ') + ' [' + f.scope + ']';
}
const savings = (a) => [a.savingsMs ? '~' + fmtMs(a.savingsMs) : '', a.savingsBytes ? '~' + Math.round(a.savingsBytes / 1024) + ' KiB' : ''].filter(Boolean).join(', ');

function issueLine(a, extra) {
  const out = ['- [ ] **' + a.title + '**' + (a.display ? ' (' + a.display + ')' : '') + (savings(a) ? ', est. savings ' + savings(a) : '') + (extra || '')];
  if (a.desc) out.push('  - Why: ' + a.desc.slice(0, 280));
  (a.items || []).slice(0, 3).forEach((i) => out.push('  - Target: ' + BT + i.replace(/\x60/g, "'") + BT));
  return out.join('\n');
}

function singleBrief(s, stack) {
  const L = [];
  L.push('# CLAUDE.md: PageSpeed fix plan', '', 'Page: ' + s.url, 'Strategy: ' + s.strategy + ' | Stack: ' + STACK_NAME[stack] + ' | Generated by SpeedBrief ' + new Date(s.fetchedAt).toISOString().slice(0, 10), '');
  L.push('## Instructions', '- Fix the items below in this repository with minimal, surgical changes.', '- Group commits by category. Do not change visual design.', '- After each group, re-run PageSpeed Insights and confirm the score did not drop.', '');
  L.push('## Scores', '| Performance | Accessibility | Best Practices | SEO |', '|---|---|---|---|', '| ' + [s.scores.performance, s.scores.accessibility, s.scores['best-practices'], s.scores.seo].join(' | ') + ' |', '');
  L.push('## Core metrics (lab)', '- LCP: ' + (s.metrics.lcp?.d || '–') + ' | TBT: ' + (s.metrics.tbt?.d || '–') + ' | CLS: ' + (s.metrics.cls?.d || '–') + ' | FCP: ' + (s.metrics.fcp?.d || '–'), '- Real visitors (CrUX): ' + fmtField(s.field), '');
  const groups = {};
  s.audits.forEach((a) => (groups[groupOf(a)] ||= []).push(a));
  L.push('## Fixes');
  if (!s.audits.length) L.push('Nothing failing. No action needed.');
  for (const [g, list] of Object.entries(groups)) {
    list.sort((a, b) => b.savingsMs - a.savingsMs || a.score - b.score);
    L.push('', '### ' + g, 'Tip (' + STACK_NAME[stack] + '): ' + tip(g, stack), '', ...list.map((a) => issueLine(a)));
  }
  return L.join('\n') + '\n';
}

function aggregate(results) {
  const map = new Map();
  for (const [url, r] of Object.entries(results)) {
    for (const st of ['mobile', 'desktop']) {
      const s = r[st]; if (!s) continue;
      for (const a of s.audits) {
        const e = map.get(a.id) || { id: a.id, title: a.title, desc: a.desc, cat: a.cat, group: groupOf(a), pages: new Set(), strategies: new Set(), ms: 0, bytes: 0, prio: 0, items: new Set(), display: a.display };
        e.pages.add(url); e.strategies.add(st);
        e.ms = Math.max(e.ms, a.savingsMs); e.bytes = Math.max(e.bytes, a.savingsBytes);
        e.prio += (1 - a.score) * 3 + a.savingsMs / 1000 + a.savingsBytes / 200000;
        a.items.forEach((i) => e.items.add(i));
        map.set(a.id, e);
      }
    }
  }
  return [...map.values()].sort((a, b) => b.prio - a.prio);
}

function fullBrief(job) {
  const stack = job.stack, urls = Object.keys(job.results);
  const host = (() => { try { return new URL(urls[0]).hostname; } catch { return job.origin; } })();
  const date = new Date(job.finishedAt || Date.now()).toISOString().slice(0, 10);
  const L = [];
  L.push('# CLAUDE.md: full-site PageSpeed brief for ' + host, '', 'Pages: ' + urls.length + ' | Strategies: mobile + desktop | Runs per page: ' + CFG.RUNS + ' (middle result by performance score kept) | Stack: ' + STACK_NAME[stack] + ' | Generated by SpeedBrief ' + date, '');
  L.push('## How to use this file', '- Work through the pull requests in order. One branch and one PR per section.', '- Keep changes minimal. Do not alter visual design or copy.', '- After deploy, use SpeedBrief "Re-test after deploy" to get a before/after table.', '');
  L.push('## Page scores (performance / accessibility / best practices / SEO)', '| Page | Mobile | Desktop | Mobile LCP | Field data (mobile) |', '|---|---|---|---|---|');
  const sc = (s) => s ? [s.scores.performance, s.scores.accessibility, s.scores['best-practices'], s.scores.seo].join(' / ') : 'failed';
  for (const u of urls) { const r = job.results[u]; L.push('| ' + esc(u) + ' | ' + sc(r.mobile) + ' | ' + sc(r.desktop) + ' | ' + (r.mobile?.metrics.lcp?.d || '–') + ' | ' + esc(fmtField(r.mobile?.field)) + ' |'); }
  L.push('');
  const issues = aggregate(job.results);
  L.push('## Ranked issues', 'Ranked by severity, estimated savings and how many pages are hit.', '', '| # | Issue | Group | Pages | Est. savings |', '|---|---|---|---|---|');
  issues.slice(0, 25).forEach((e, i) => L.push('| ' + (i + 1) + ' | ' + esc(e.title) + ' | ' + e.group + ' | ' + e.pages.size + '/' + urls.length + ' | ' + (savings({ savingsMs: e.ms, savingsBytes: e.bytes }) || '–') + ' |'));
  L.push('');
  const byGroup = {};
  issues.forEach((e) => (byGroup[e.group] ||= []).push(e));
  const order = Object.entries(byGroup).sort((a, b) => b[1].reduce((s, e) => s + e.prio, 0) - a[1].reduce((s, e) => s + e.prio, 0));
  L.push('## Pull requests');
  order.forEach(([g, list], i) => {
    L.push('', '### PR ' + (i + 1) + ': ' + g + ' (' + list.length + ' issue' + (list.length > 1 ? 's' : '') + ')', 'Branch: fix/pagespeed-' + g.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''), 'Tip (' + STACK_NAME[stack] + '): ' + tip(g, stack), '');
    list.forEach((e) => {
      const pg = [...e.pages].map((u) => { try { return new URL(u).pathname || '/'; } catch { return u; } });
      L.push(issueLine({ title: e.title, display: '', savingsMs: e.ms, savingsBytes: e.bytes, desc: e.desc, items: [...e.items] }, ' | pages: ' + pg.slice(0, 6).join(', ') + (pg.length > 6 ? ' +' + (pg.length - 6) : '')));
    });
  });
  if (job.before) L.push('', beforeAfter(job));
  L.push('', '## Done when', '- Every checkbox above is ticked or consciously skipped, and the re-test shows no performance score dropped.');
  return L.join('\n') + '\n';
}

function beforeAfter(job) {
  const L = ['## Before / after (re-test)', '| Page | Mobile perf | Desktop perf | Mobile LCP |', '|---|---|---|---|'];
  const d = (a, b) => a == null || b == null ? '–' : a + ' → ' + b + ' (' + (b - a >= 0 ? '+' : '') + (b - a) + ')';
  for (const u of Object.keys(job.results)) {
    const n = job.results[u], o = job.before[u] || {};
    L.push('| ' + esc(u) + ' | ' + d(o.mobile?.scores.performance, n.mobile?.scores.performance) + ' | ' + d(o.desktop?.scores.performance, n.desktop?.scores.performance) + ' | ' + fmtMs(o.mobile?.metrics.lcp?.v) + ' → ' + fmtMs(n.mobile?.metrics.lcp?.v) + ' |');
  }
  return L.join('\n');
}
