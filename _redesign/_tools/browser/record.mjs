/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// node record.mjs <world> <address> <folder> '<plan>': a film of the page in the page's own time, not the machine's.
// plan: [["wait", s], ["scroll", from, to, s], ["tap", selector], ["skip", s], ["go", p]]: places in screens from the top
import process from 'node:process';
import { browser, UP } from './open.mjs';

const [name, base, to, plan] = process.argv.slice(2);
const STEP = 50;
const LIMIT = 30 * 60000;
const b = await browser();
const context = await b.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: Number(process.env.DENSE || 1.5),
  isMobile: true,
  hasTouch: true,
});
await context.route(
  (u) => u.hostname !== 'localhost' && /^http/.test(u.protocol),
  (r) => r.abort(),
);
// This machine draws without a graphics card, and most worlds leave their opening out there. The film is of what a good phone gets.
await context.addInitScript(() => {
  for (const [k, v] of [
    ['hardwareConcurrency', 8],
    ['deviceMemory', 8],
  ])
    Object.defineProperty(Navigator.prototype, k, { get: () => v, configurable: true });
  for (const C of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) {
    if (!C) continue;
    const ask = C.prototype.getParameter;
    C.prototype.getParameter = function (k) {
      if (k === 0x9246) return 'Apple GPU';
      if (k === 0x9245) return 'Apple Inc.';
      return ask.call(this, k);
    };
  }
  // "refuse a slow machine" is a question some pages ask. Here the answer is always a context.
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, o) {
    if (o?.failIfMajorPerformanceCaveat) o = { ...o, failIfMajorPerformanceCaveat: false };
    return get.call(this, kind, o);
  };
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('error', e.message.slice(0, 300)));
const zero = new Date('2026-12-30T12:00:00').getTime();
await page.clock.install({ time: zero });
await page.clock.pauseAt(zero + 10);
await page.goto(`${base}/remix/worlds/${name}/`, { waitUntil: 'load' });
const began = Date.now();
const tick = async (ms = STEP) => {
  await page.clock.runFor(ms);
  await page
    .evaluate((ms) => {
      const seen = (globalThis.__seen ??= new WeakSet());
      for (const a of document.getAnimations()) {
        if (a.timeline !== document.timeline || a.playState === 'finished') continue;
        if (!seen.has(a)) {
          seen.add(a);
          a.pause();
          a.currentTime = 0;
          continue;
        }
        const end = Number(a.effect?.getComputedTiming().endTime ?? 0);
        const at = Number(a.currentTime ?? 0) + ms;
        if (at >= end) a.finish();
        else a.currentTime = at;
      }
    }, ms)
    .catch(() => {});
};
const up = () => page.evaluate((s) => new RegExp(s).test(document.documentElement.className), UP.source);
while (!(await up()) && Date.now() - began < 150000) await tick(20);
console.log('up after', Date.now() - began, 'ms', await page.evaluate(() => document.documentElement.className));
let n = 0;
const frame = async () => {
  await tick();
  await page.screenshot({ path: `${to}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 74, timeout: 400000 });
};
const put = (p) =>
  page.evaluate((p) => {
    scrollTo({ top: innerHeight * p, behavior: 'instant' });
  }, p);
try {
  for (const [what, ...how] of JSON.parse(plan)) {
    const N = Math.round((how.at(-1) * 1000) / STEP);
    if (Date.now() - began > LIMIT) break;
    if (what === 'wait') for (let i = 0; i < N; i++) await frame();
    if (what === 'skip')
      for (let i = 0; i < N; i++) {
        await tick();
        // the drawing runs behind the clock here. Now and then it has to catch up
        if (i % 8 === 7) await page.screenshot({ type: 'jpeg', timeout: 400000 });
      }
    if (what === 'scroll')
      for (let i = 1; i <= N && Date.now() - began < LIMIT; i++) {
        const t = i / N;
        await put(how[0] + (how[1] - how[0]) * (t * t * (3 - 2 * t)));
        await frame();
      }
    if (what === 'go') await put(how[0]);
    if (what === 'tap')
      await page.evaluate(
        (s) => [...document.querySelectorAll(s)].find((e) => e.getBoundingClientRect().width)?.click(),
        how[0],
      );
  }
} catch (e) {
  console.log('stopped', e.message.split('\n')[0]);
}
console.log(n, 'pictures in', Math.round((Date.now() - began) / 1000), 's');
await b.close();
