/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a short time only: which call keeps a weak phone busy while the ruins load?
import { browser } from '../_redesign/_tools/browser/open.mjs';
const [site, beside] = process.argv.slice(2);
const b = await browser();
const PHONE = { viewport: { width: 360, height: 820 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
if (beside === 'beside') {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await c.newPage();
  await p.goto(site + '/remix/worlds/ruins/?quality=full', { waitUntil: 'commit' });
}
for (let n = 0; n < 3; n++) {
  const c = await b.newContext(PHONE), page = await c.newPage(), cdp = await c.newCDPSession(page);
  await page.addInitScript(() => {
    const S = (window.S = { long: [], slow: [] });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => S.long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true });
    const wrap = (o, k, name) => {
      const f = o[k];
      o[k] = function (...a) {
        const t = performance.now(), r = f.apply(this, a), ms = performance.now() - t;
        if (ms > 15) S.slow.push([Math.round(t), name + (a.length > 5 && a[5]?.width ? ' ' + a[5].width + 'x' + a[5].height : ''), Math.round(ms)]);
        return r;
      };
    };
    for (const k of ['texImage2D', 'bufferData', 'linkProgram', 'getProgramParameter', 'getActiveUniform', 'getUniformLocation', 'drawElements', 'drawArrays', 'compileShader', 'getExtension', 'clear', 'texParameteri']) wrap(WebGLRenderingContext.prototype, k, k);
    wrap(HTMLCanvasElement.prototype, 'getContext', 'getContext');
    wrap(window, 'createImageBitmap', 'createImageBitmap');
    wrap(JSON, 'parse', 'JSON.parse');
    wrap(Array.prototype, 'sort', 'sort');
    wrap(Element.prototype, 'getBoundingClientRect', 'rect');
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.goto(site + '/remix/worlds/ruins/?quality=low', { waitUntil: 'commit' });
  await Promise.race([page.waitForFunction(() => window.loading && !window.loading.on && document.documentElement.classList.contains('lit'), null, { timeout: 60000 }), new Promise((r) => setTimeout(r, 25000))]).catch(() => {});
  await new Promise((r) => setTimeout(r, 3000));
  const s = await page.evaluate(() => ({ long: S.long, slow: S.slow, at: performance.getEntriesByName('opened').map((e) => Math.round(e.startTime)), lit: document.documentElement.className }));
  console.log('RUN', n, beside || 'alone', 'opened', s.at, 'long', JSON.stringify(s.long.sort((a, b) => b[1] - a[1]).slice(0, 8)));
  console.log('  slow', JSON.stringify(s.slow.sort((a, b) => b[2] - a[2]).slice(0, 14)));
  await c.close();
}
await b.close();
process.exit(0);
