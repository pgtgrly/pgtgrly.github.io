/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How many pictures does a world draw that nobody sees, behind the loader and while it is still at work?
import fs from 'node:fs';
import { real } from './real.mjs';
function patch() {
  const T = (window.__f = { busy: 0, calm: 0, draws: [0, 0], programs: 0, waits: [] });
  let drew = 0;
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue;
    const P = C.prototype, bind = P.bindFramebuffer, fb = new WeakMap(), link = P.linkProgram;
    P.bindFramebuffer = function (t, f) { if (t !== 36008) fb.set(this, f); return bind.call(this, t, f); };
    P.linkProgram = function (p) { T.programs++; return link.call(this, p); };
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) if (P[k]) { const o = P[k]; P[k] = function (...a) { if (!T.done) { T.draws[window.loading?.busy ? 0 : 1]++; if (!fb.get(this)) drew = 1; } return o.apply(this, a); }; }
  }
  let was = 0;
  const tick = () => {
    if (performance.getEntriesByName('opened').length) return void (T.done = 1);
    const b = !!window.loading?.busy; if (drew) T[b ? 'busy' : 'calm']++; drew = 0;
    if (b !== !!was) { T.waits.push(Math.round(performance.now())); was = b; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
export default async function ({ b, site, name, job, out }) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: job.dots ?? 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await page.addInitScript(patch);
    await real(page, job);
    await page.goto(`${site}/remix/worlds/${name}/`, { waitUntil: 'commit' });
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-loading') && performance.getEntriesByName('opened').length, null, { timeout: (job.longest ?? 20000) + 40000, polling: 200 }).catch(() => {});
    const t = await page.evaluate(() => ({ ...window.__f, opened: Math.round(performance.getEntriesByName('opened')[0]?.startTime ?? -1), cls: document.documentElement.className }));
    if (job.shot) { await new Promise((go) => setTimeout(go, 1500)); await page.screenshot({ path: `${out}/${name}.open.jpg`, type: 'jpeg', quality: 80, timeout: 60000 }).catch(() => {}); }
    fs.writeFileSync(`${out}/${name}.frames.json`, JSON.stringify({ name, ...t }));
    console.log('FRAMES ' + JSON.stringify({ name, ...t }));
  } finally { await context.close().catch(() => {}); }
}
