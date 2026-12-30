/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* global __count */
// Counts what a world asks of a weak phone, on a computer without a graphics card: work, not time. Around _wow/counters.js,
// which hooks a page before its first script. Canvases inside a worker are not seen.
//
//   node counts.mjs '{"site": "http://…", "names": ["koi"], "atOnce": 2, "limits": {…}}'
//
// `worlds count` starts this for any world, and `worlds check` uses `count` for the ones with `light: true`. One visit:
// a small phone at the light level, its processor slowed six times. Wait for the first picture, rest three seconds, scroll
// straight down in one and a half, rest three more, tap each stop. The limits are in budgets.json, under light.
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { browser, UP } from './open.mjs';

const COUNTERS = fileURLToPath(new URL('../../_wow/counters.js', import.meta.url));
const REST = 3000,
  SCROLL = 1500,
  LONGEST = 45000, // ms to wait for a first picture
  STUCK = 100000; // ms for a whole visit
const PHONE = { viewport: { width: 360, height: 820 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

// Runs in the page, right after the counters. Keeps every picture instead of the last one, and adds what they leave out:
// whether anything on the page changed, and pictures sent to the card without a WebGL call. A canvas asked for with
// willReadFrequently stays in ordinary memory, so each time it is drawn or used as a pattern it is sent again.
function more({ up, big }) {
  const S = window.__count;
  const pictures = (S.pictures = []);
  let shown = false,
    copies = 0,
    copyDots = 0,
    whole = 0;
  Object.defineProperty(S, 'last', {
    get: () => pictures.at(-1) ?? null,
    set(f) {
      if (!f) return;
      if (f.draws || f.ops || copies)
        pictures.push({ ...f, at: performance.now(), shown, copies, copyDots, whole });
      shown = false;
      copies = copyDots = whole = 0;
    },
  });
  // the counters hold on to every canvas; a world that drops one should be told so
  const held = [];
  const live = () => held.map((r) => r.deref()).filter(Boolean);
  S.held = {
    push: (c) => held.push(new WeakRef(c)),
    get length() {
      return live().length;
    },
    reduce: (f, from) => live().reduce(f, from),
  };
  const soft = new WeakMap(); // canvases and patterns in ordinary memory, and their dots
  const dots = (e) => (e.width ?? e.videoWidth ?? 0) * (e.height ?? e.videoHeight ?? 0);
  const sent = (n) => {
    copies++;
    copyDots += n;
  };
  const seen = new WeakSet();
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    const c = get.call(this, kind, options);
    if (!c || seen.has(c)) return c;
    seen.add(c);
    const mine = options?.willReadFrequently === true;
    if (mine) soft.set(this, 1);
    const over = (name, before) => {
      const old = c[name];
      if (typeof old === 'function')
        c[name] = function (...a) {
          before(a);
          return old.apply(c, a);
        };
    };
    const touch = () => (shown ||= this.isConnected);
    if (kind === '2d') {
      for (const name of ['fill', 'fillRect', 'fillText'])
        over(name, () => {
          touch();
          if (!mine && typeof c.fillStyle === 'object' && soft.has(c.fillStyle)) sent(soft.get(c.fillStyle));
        });
      for (const name of ['stroke', 'strokeRect', 'strokeText'])
        over(name, () => {
          touch();
          if (!mine && typeof c.strokeStyle === 'object' && soft.has(c.strokeStyle))
            sent(soft.get(c.strokeStyle));
        });
      over('clearRect', touch);
      over('putImageData', touch);
      over('drawImage', ([from]) => {
        touch();
        if (!mine && soft.has(from)) sent(dots(from));
      });
      const pattern = c.createPattern;
      c.createPattern = (from, how) => {
        const p = pattern.call(c, from, how);
        if (p && soft.has(from)) soft.set(p, dots(from));
        return p;
      };
    } else if (/webgl/.test(kind)) {
      for (const name of [
        'clear',
        'drawArrays',
        'drawElements',
        'drawArraysInstanced',
        'drawElementsInstanced',
      ])
        over(name, touch);
      for (const name of ['texImage2D', 'texSubImage2D'])
        over(name, (a) => {
          const from = a.at(-1);
          if (from && typeof from === 'object' && !ArrayBuffer.isView(from) && dots(from) >= big) whole++;
        });
    }
    return c;
  };

  // when the words and the world's own first picture are there
  const lit = new RegExp(up);
  const words = () => {
    const there = (e) => {
      const r = e.getBoundingClientRect();
      return (
        r.width > 8 &&
        r.height > 8 &&
        r.top < innerHeight &&
        r.bottom > 0 &&
        e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      );
    };
    const text = [...document.querySelectorAll('h1, h1 *, .name-first *')].some(there);
    const first = [...document.querySelectorAll('main p, header p, .front p')].some(there);
    return text && first && [...document.querySelectorAll('a[href*="/blog/"]')].some(there);
  };
  new PerformanceObserver((list) => {
    const first = list.getEntriesByName('first-contentful-paint')[0];
    if (!first) return;
    if (words()) S.words = first.startTime;
    else {
      const again = setInterval(() => {
        if (!words()) return;
        S.words = performance.now();
        clearInterval(again);
      }, 50);
    }
  }).observe({ type: 'paint', buffered: true });
  new MutationObserver((_, watching) => {
    if (!lit.test(document.documentElement?.className)) return;
    S.up = performance.now();
    S.upPrograms = S.programs;
    watching.disconnect();
  }).observe(document, { attributes: true, attributeFilter: ['class'], subtree: true });

  // straight down by the clock, as a thrown page goes
  S.scroll = (ms) =>
    new Promise((done) => {
      const from = performance.now(),
        end = document.documentElement.scrollHeight - innerHeight;
      const tick = () => {
        const x = Math.min(1, (performance.now() - from) / ms);
        scrollTo({ top: end * x, behavior: 'instant' });
        if (x < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
  // A tap on a book in the picture may well open it. Stay here: the numbers of the page behind it are no use.
  window.navigation?.addEventListener('navigate', (e) => {
    if (e.cancelable && !e.hashChange) e.preventDefault();
  });
  // somewhere to tap on each stop that is no link and no button
  S.stops = () => {
    const named = [...document.querySelectorAll('.stop')];
    const all = named.length > 2 ? named : [...document.querySelectorAll('main > *, main > div > section')];
    return all.filter((e) => e.offsetHeight > 80).slice(0, 8).length;
  };
  S.show = (i) => {
    const named = [...document.querySelectorAll('.stop')];
    const all = (
      named.length > 2 ? named : [...document.querySelectorAll('main > *, main > div > section')]
    ).filter((e) => e.offsetHeight > 80);
    all[i].scrollIntoView({ block: 'center', behavior: 'instant' });
    for (const y of [0.3, 0.2, 0.42, 0.55, 0.7, 0.85])
      for (const x of [0.5, 0.25, 0.8]) {
        const e = document.elementFromPoint(x * innerWidth, y * innerHeight);
        if (e && !e.closest('a, button, input, select, summary, dialog, label'))
          return [x * innerWidth, y * innerHeight];
      }
    return null;
  };
}

const middle = (a, q = 0.5) =>
  a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] : 0;

// One visit. Gives back the numbers, or { broken } when the page never came to its end.
export async function count(b, url, limits) {
  const context = await b.newContext(PHONE);
  let timer;
  try {
    const visit = go(context, url, limits);
    visit.catch(() => {});
    return await Promise.race([
      visit,
      new Promise((_, no) => (timer = setTimeout(() => no(new Error('the visit did not end')), STUCK))),
    ]);
  } catch (e) {
    return { broken: e.message.split('\n')[0].slice(0, 120) };
  } finally {
    clearTimeout(timer);
    await context.close().catch(() => {});
  }
}

async function go(context, url, limits) {
  const page = await context.newPage();
  await page.addInitScript({ path: COUNTERS });
  await page.addInitScript(more, { up: UP.source, big: limits.sheet * 1e6 });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: limits.slowed });
  await page.goto(url + (url.includes('?') ? '&' : '?') + 'quality=low', {
    waitUntil: 'commit',
    timeout: LONGEST,
  });
  const up = await page
    .waitForFunction(() => window.__count?.up, null, { timeout: LONGEST, polling: 100 })
    .then(
      () => true,
      () => false,
    );
  const now = () =>
    page.evaluate(() => ({ at: performance.now(), n: __count.pictures.length, programs: __count.programs }));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // nobody can scroll before the page opens
  await Promise.race([page.evaluate(() => window.loading?.opened), wait(25000)]);
  await wait(REST);
  const begin = await now();
  await page.evaluate((ms) => __count.scroll(ms), SCROLL);
  const bottom = await now();
  await wait(REST);
  const rested = await now();
  const read = async () => {
    await cdp.send('HeapProfiler.collectGarbage').catch(() => {});
    return page.evaluate(() => ({
      up: __count.up,
      words: __count.words,
      upPrograms: __count.upPrograms ?? 0,
      programs: __count.programs,
      long: __count.long,
      errors: __count.errors,
      pictures: __count.pictures,
      canvases: __count.canvases(),
    }));
  };
  const stops = await page.evaluate(() => __count.stops());
  for (let i = 0; i < stops; i++) {
    const at = await page.evaluate((i) => __count.show(i), i);
    await wait(350);
    if (at) await page.touchscreen.tap(...at);
    await wait(500);
  }
  const S = await read();
  // never pass off the numbers of another page as this one's
  if ((up && !S.up) || S.programs < begin.programs) throw new Error('it went to another page on the way');
  const during = (from, to) => S.pictures.filter((p) => p.shown && p.at > from && p.at <= to);
  // a standstill counts where it touches; the last one before the scroll belongs to the loading
  const longest = (from, to) =>
    Math.max(0, ...S.long.filter(([at, ms]) => at + ms > from && at < to).map(([, ms]) => ms));
  const rest = during(bottom.at + 400, rested.at);
  const scroll = during(begin.at, bottom.at + 400);
  const running = [...during(begin.at - 1500, begin.at), ...scroll, ...rest];
  return {
    up: up ? Math.round(S.up) : null,
    words: S.words == null ? null : Math.round(S.words),
    loading: longest(0, begin.at),
    scrolling: longest(begin.at, rested.at),
    tapping: longest(rested.at, Infinity),
    programs: S.programs,
    between: begin.programs - S.upPrograms, // linked after the first picture and before the first scroll
    late: S.programs - begin.programs, // linked once somebody scrolls
    ms: +middle(running.map((p) => p.ms)).toFixed(1),
    draws: middle(running.map((p) => p.draws)),
    triangles: Math.round(Math.max(0, ...running.map((p) => p.triangles))),
    dots: +(
      middle(
        running.map((p) => p.dots),
        0.95,
      ) / 1e6
    ).toFixed(2),
    sent: +(running.reduce((n, p) => n + p.whole, 0) / Math.max(1, running.length)).toFixed(2), // whole sheets for each picture
    copies: middle(running.map((p) => p.copies)),
    copied: +(middle(running.map((p) => p.copyDots)) / 1e6).toFixed(2), // million dots
    canvases: S.canvases[0],
    memory: +S.canvases[1].toFixed(2),
    rest: Math.round((rest.length * REST) / Math.max(1, rested.at - bottom.at - 400)),
    errors: S.errors,
  };
}

// What is over its limit, in plain words. `still`: the world says that nothing moves in it at rest.
export function over(c, limits, still = false) {
  if (c.broken) return ['the count did not get to the end: ' + c.broken];
  const out = [];
  const most = (value, limit, says) => value > limit && out.push(`${says} (at most ${limit})`);
  if (c.up == null)
    out.push(`the page never said that its picture was there (a class like lit), in ${LONGEST / 1000} s`);
  if (c.words == null) out.push('the name, the first line and the menu were never all there');
  else
    most(
      c.words / 1000,
      limits.words,
      `the name, the first line and the menu came after ${(c.words / 1000).toFixed(1)} s`,
    );
  most(c.loading, limits.loading, `stood still for ${c.loading} ms while loading`);
  most(c.scrolling, limits.scrolling, `stood still for ${c.scrolling} ms while scrolling`);
  most(c.tapping, limits.scrolling, `stood still for ${c.tapping} ms while going back up and tapping`);
  most(c.late, 0, `linked ${c.late} shader programs after the first scroll`);
  most(c.dots, limits.dots, `${c.dots} million dots in whole-screen passes for one picture`);
  most(c.sent, 0, `sent ${c.sent} whole sheets to the card for each picture`);
  most(
    c.copied,
    limits.copied,
    `copied ${c.copied} million dots of tiles for each picture: see willReadFrequently`,
  );
  most(c.memory, limits.memory, `${c.memory} million dots of canvas`);
  most(c.rest, still ? 0 : limits.rest, `drew ${c.rest} pictures in three seconds of rest`);
  for (const e of new Set(c.errors)) out.push('an error: ' + e);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const job = JSON.parse(process.argv[2]);
  process.on('SIGTERM', () => process.exit(143));
  const left = [...job.names];
  const say = (o) => console.log(JSON.stringify(o));
  await Promise.all(
    Array.from({ length: job.atOnce || 2 }, async () => {
      let b = await browser();
      for (let name; (name = left.shift());) {
        const c = await count(b, `${job.site}/remix/worlds/${name}/`, job.limits);
        say({ world: name, ...c, over: over(c, job.limits, job.still?.includes(name)) });
        if (!c.broken) continue;
        await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]).catch(() => {});
        b = await browser();
      }
      await b.close().catch(() => {});
    }),
  );
  process.exit();
}
