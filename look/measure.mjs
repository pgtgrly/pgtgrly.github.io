/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a world still does after its first picture: at rest, and on the way down.
import fs from 'node:fs';
import { real } from './real.mjs';
function hook() {
  const S = (window.__m = { prog: [], tex: [], ctx: [], long: [], cls: [], frames: [], err: [], buf: [], late: [] }), S0 = {}, now = () => Math.round(performance.now());
  addEventListener('error', (e) => S.err.push(String(e.message).slice(0, 160)));
  new PerformanceObserver((l) => { for (const e of l.getEntries()) S.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
  const seen = new WeakSet();
  for (const C of [HTMLCanvasElement, window.OffscreenCanvas]) {
    const get = C.prototype.getContext;
    C.prototype.getContext = function (kind, ...more) {
      const c = get.call(this, kind, ...more);
      if (!c || seen.has(c)) return c; seen.add(c);
      S.ctx.push([now(), kind, this.width * this.height, performance.getEntriesByName('opened').length ? (new Error().stack ?? '').split('\n').slice(2, 6).map((l) => l.replace(/^.*?([\w.]+) \(?.*\/([\w.-]+:\d+):\d+\)?$/, '$1 $2').trim().slice(0, 60)).join(' < ') : '']);
      if (/webgl/.test(kind)) {
        const wrap = (n, f) => { const old = c[n]; c[n] = function (...a) { f(a); return old.apply(c, a); }; };
        const text = new WeakMap(), of = new WeakMap(), src = c.shaderSource, att = c.attachShader;
        c.shaderSource = function (sh, t) { text.set(sh, t); return src.call(c, sh, t); };
        c.attachShader = function (p, sh) { of.set(p, (of.get(p) ?? '') + '\n' + (text.get(sh) ?? '')); return att.call(c, p, sh); };
        wrap('linkProgram', (a) => { const t = of.get(a[0]) ?? '', at = now(); S.prog.push(at);
          const name = (t.match(/#define SHADER_(?:NAME|TYPE) .*/g) ?? []).map((x) => x.slice(15)), uses = [...new Set(t.match(/#define (?:USE|DOUBLE|FLAT|NUM)\w+/g) ?? [])].map((x) => x.slice(8)), lights = [...new Set(t.match(/(?:spot|point|directional|hemisphere)Lights?\w*\[ ?\d+ ?\]/g) ?? [])];
          const by = (new Error().stack ?? '').split('\n').filter((l) => !/three|measure|kit\/warm|linking/.test(l)).slice(1, 6).map((l) => l.replace(/^.*?([\w.]+) \(?.*\/([\w.-]+:\d+):\d+\)?$/, '$1 $2').trim().slice(0, 60));
          const k = (name[0] ?? '') + uses.join(), lines = t.split('\n').map((l) => l.trim()).filter(Boolean), known = ((S0[k] ??= [])); let diff = '';
          if (known.length && performance.getEntriesByName('opened').length) {
            let best = null; for (const q of known) { const set = new Set(q), a = lines.filter((l) => !set.has(l)); if (!best || a.length < best.length) best = a; }
            diff = best.slice(0, 5).map((l) => l.slice(0, 110)).join(' ;; ') || 'the very same text';
          }
          known.push(lines);
          S.late.push([at, name[0] ?? t.slice(0, 80), uses.join(' ').slice(0, 260), lights.join(' ').slice(0, 160), by.join(' < '), diff]); });
        wrap('bufferData', (a) => { const n = a[1]?.byteLength ?? (typeof a[1] === 'number' ? a[1] : 0); if (n > 20000) S.buf.push([now(), n, performance.getEntriesByName('opened').length && S.buf.length < 400 ? (new Error().stack ?? '').split('\n').filter((l) => !/three/.test(l)).slice(1, 5).map((l) => l.replace(/^.*?([\w.]+) \(?.*\/([\w.-]+:\d+):\d+\)?$/, '$1 $2').trim().slice(0, 60)).join(' < ') : '']); });
        for (const n of ['texImage2D', 'texSubImage2D']) wrap(n, (a) => { const f = a.at(-1); if (f && typeof f === 'object') S.tex.push([now(), f.byteLength ?? (f.width ?? 0) * (f.height ?? 0) * 4, performance.getEntriesByName('opened').length && S.tex.length < 900 ? (new Error().stack ?? '').split('\n').filter((l) => !/three/.test(l)).slice(1, 5).map((l) => l.replace(/^.*?([\w.]+) \(?.*\/([\w.-]+:\d+):\d+\)?$/, '$1 $2').trim().slice(0, 60)).join(' < ') : '']); });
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
  const page = await context.newPage(), said = [];
  page.on('console', (m) => said.length < 30 && said.push(m.type() + ' ' + m.text().slice(0, 300)));
  try {
    await page.addInitScript(hook);
    await real(page, job);
    await page.goto(`${site}/remix/worlds/${name}/${job.ask ?? ''}`, { waitUntil: 'commit' });
    await wait(700); await page.screenshot({ path: `${out}/${name}-0.jpg`, type: 'jpeg', quality: 70, timeout: 30000 }).catch(() => {});
    const up = await page.waitForFunction(() => /\b(lit|live|ready|inked|painted|driving|filmed|deep|drawn)\b/.test(document.documentElement.className) && !document.documentElement.matches('.developing') && performance.now(), null, { timeout: 60000, polling: 50 }).then((h) => h.jsonValue(), () => null);
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-loading'), null, { timeout: job.longest ? job.longest + 60000 : 90000, polling: 100 }).catch(() => {});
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
    fs.writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, said, up: up && Math.round(up), opened, rest, walk, ...S }));
  } finally { await context.close().catch(() => {}); }
}
