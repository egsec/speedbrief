importScripts('lib.js');

// Audits run here, not in the popup: a popup dies when it loses focus and an
// audit takes 10-30 s. Progress lands in chrome.storage.local; the popup follows it.
let busy = 0, timer = null;
function keepAlive(on) {
  busy += on ? 1 : -1;
  if (busy > 0 && !timer) timer = setInterval(() => chrome.runtime.getPlatformInfo(() => {}), 20000);
  if (busy <= 0) { clearInterval(timer); timer = null; busy = 0; }
}
const getKey = async () => (await chrome.storage.local.get('psiKey')).psiKey || '';
const STALE = 30 * 60 * 1000;

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

// one page, one strategy, 1 run (free brief)
async function runSingle(url, strategy) {
  const key = 'job:' + strategy + ':' + url;
  await chrome.storage.local.set({ [key]: { status: 'running', at: Date.now() } });
  keepAlive(true);
  try {
    const s = summarize(await psiRun(url, strategy, await getKey()), strategy);
    await chrome.storage.local.set({ [key]: { status: 'done', at: Date.now(), summary: s } });
  } catch (e) {
    await chrome.storage.local.set({ [key]: { status: 'error', at: Date.now(), error: String(e.message || e) } });
  } finally { keepAlive(false); }
}

// many pages, both strategies, CFG.RUNS runs each, median kept
async function runFull({ origin, urls, stack, retest }) {
  const k = 'fs:' + origin;
  const prev = (await chrome.storage.local.get(k))[k];
  if (prev?.status === 'running' && Date.now() - prev.at < STALE) return;
  urls = urls.slice(0, CFG.MAX_PAGES);
  const job = {
    status: 'running', origin, urls, stack, at: Date.now(), total: urls.length * 2 * CFG.RUNS, done: 0,
    results: {}, errors: [], before: retest ? (prev?.before || prev?.results || null) : null,
  };
  urls.forEach((u) => (job.results[u] = {}));
  const save = () => { job.at = Date.now(); return chrome.storage.local.set({ [k]: job }); };
  await save();
  keepAlive(true);
  try {
    const key = await getKey();
    const tasks = urls.flatMap((u) => ['mobile', 'desktop'].map((s) => [u, s]));
    await pool(tasks, CFG.CONCURRENCY, async ([u, s]) => {
      const runs = []; let err;
      for (let i = 0; i < CFG.RUNS; i++) {
        try { runs.push(summarize(await psiRun(u, s, key), s)); } catch (e) { err = e; }
        job.done++; await save();
      }
      if (runs.length) job.results[u][s] = pickMedian(runs);
      else job.errors.push(u + ' (' + s + '): ' + (err?.message || 'failed'));
      await save();
    });
    const ok = Object.values(job.results).some((r) => r.mobile || r.desktop);
    job.status = ok ? 'done' : 'error';
    if (!ok) job.error = job.errors[0] || 'No page could be audited.';
    job.finishedAt = Date.now();
    await save();
  } catch (e) {
    job.status = 'error'; job.error = String(e.message || e); await save();
  } finally { keepAlive(false); }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'audit' && /^https?:\/\//i.test(msg.url)) runSingle(msg.url, msg.strategy === 'desktop' ? 'desktop' : 'mobile');
  else if (msg?.type === 'fullsite' && /^https?:\/\//i.test(msg.origin)) runFull(msg);
});

// drop old single-page jobs
chrome.runtime.onStartup.addListener(async () => {
  const all = await chrome.storage.local.get(null);
  const stale = Object.keys(all).filter((k) => k.startsWith('job:') && Date.now() - (all[k].at || 0) > STALE);
  if (stale.length) chrome.storage.local.remove(stale);
});
