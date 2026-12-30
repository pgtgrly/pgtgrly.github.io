/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a world still does after its first picture: at rest, and on the way down.
import fs from 'node:fs';
function hook() {
  const S = (window.__m = { prog: [], tex: [], ctx: [], long: [], cls: [], frames: [], err: [], buf: [] }), now = () => Math.round(performance.now());
  addEventListener('error', (e) => S.err.push(String(e.message).slice(0, 160)));
  new PerformanceObserver((l) => { for (const e of l.getEntries()) S.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
  const seen = new WeakSet();
  for (const C of [HTMLCanvasElement, window.OffscreenCanvas]) {
    const get = C.prototype.getContext;
    C.prototype.getContext = function (kind, ...more) {
      const c = get.call(this, kind, ...more);
      if (!c || seen.has(c)) return c; seen.add(c);
      S.ctx.push([now(), kind, this.width * this.height]);
      if (/webgl/.test(kind)) {
        const wrap = (n, f) => { const old = c[n]; c[n] = function (...a) { f(a); return old.apply(c, a); }; };
        wrap('linkProgram', () => S.prog.push(now()));
        wrap('bufferData', (a) => { const n = a[1]?.byteLength ?? (typeof a[1] === 'number' ? a[1] : 0); if (n > 20000) S.buf.push([now(), n]); });
        for (const n of ['texImage2D', 'texSubImage2D']) wrap(n, (a) => { const f = a.at(-1); if (f && typeof f === 'object') S.tex.push([now(), f.byteLength ?? (f.width ?? 0) * (f.height ?? 0) * 4]); });
      }
      return c;
    };
  }
  const W = window.Worker; if (W) window.Worker = class extends W { constructor(...a) { super(...a); S.ctx.push([now(), 'worker', 0]); } };
  const root = () => document.documentElement;
  new MutationObserver(() => { const c = root()?.className ?? ''; if (S.cls.at(-1)?.[1] !== c) S.cls.push([now(), c]); const v = document.getElementById('first-view'); if (v && !v.hidden && !S.shown) S.shown = now(); if (v && v.hidden && S.shown && !S.gone) S.gone = now(); }).observe(document, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'], childList: true });
  let last; const tick = (t) => { if (last !== undefined) S.frames.push([Math.round(t), Math.round(t - last)]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function ({ b, site, name, job, out }) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await page.addInitScript(hook);
    await page.goto(`${site}/remix/worlds/${name}/${job.ask ?? ''}`, { waitUntil: 'commit' });
    await wait(700); await page.screenshot({ path: `${out}/${name}-0.jpg`, type: 'jpeg', quality: 70, timeout: 30000 }).catch(() => {});
    const up = await page.waitForFunction(() => /\b(lit|live|ready|inked|painted|driving|filmed|deep|drawn)\b/.test(document.documentElement.className) && !document.documentElement.matches('.developing') && performance.now(), null, { timeout: 60000, polling: 50 }).then((h) => h.jsonValue(), () => null);
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-loading'), null, { timeout: 90000, polling: 100 }).catch(() => {});
    const opened = await page.evaluate(() => Math.round(performance.getEntriesByName('opened')[0]?.startTime ?? -1));
    await wait(5000);
    await page.screenshot({ path: `${out}/${name}-1.jpg`, type: 'jpeg', quality: 70, timeout: 30000 }).catch(() => {});
    const rest = await page.evaluate(() => Math.round(performance.now()));
    const walk = [];
    for (let i = 1; i <= 14; i++) {
      walk.push(await page.evaluate(async ([i, n]) => {
        const from = Math.round(performance.now()), end = document.documentElement.scrollHeight - innerHeight, y0 = scrollY, y1 = (end * i) / n;
        await new Promise((go) => { const t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / 450); scrollTo({ top: y0 + (y1 - y0) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(step) : go(); }; step(); });
        await new Promise((r) => setTimeout(r, 650));
        return [from, Math.round(performance.now())];
      }, [i, 14]));
    }
    const S = await page.evaluate(() => ({ ...__m, res: performance.getEntriesByType('resource').map((r) => [r.name.replace(location.origin, '').replace('/remix/', ''), Math.round(r.startTime), Math.round(r.responseEnd), r.encodedBodySize]), end: Math.round(performance.now()), tall: document.documentElement.scrollHeight / innerHeight }));
    fs.writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, up: up && Math.round(up), opened, rest, walk, ...S }));
  } finally { await context.close().catch(() => {}); }
}
