/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Opens a browser and pages in it, and keeps what goes wrong while a page is open.
import process from 'node:process';
export const SIZES = {
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1280, height: 800 },
  big: { width: 1920, height: 1080 },
  phone: { width: 390, height: 844, phone: true },
  'wide phone': { width: 430, height: 932, phone: true },
  'landscape phone': { width: 844, height: 390, phone: true },
  tablet: { width: 768, height: 1024, phone: true },
  'landscape tablet': { width: 1024, height: 768, phone: true },
  'small phone': { width: 360, height: 640, phone: true },
  'low phone': { width: 375, height: 667, phone: true },
};

const GET = 'Get it with: cd _redesign/_tools && npm install && npx playwright install chromium';

export async function browser() {
  const { chromium } = await import('playwright').catch(() => {
    console.error('Playwright is missing. ' + GET);
    process.exit(3);
  });
  // Linux without a graphics card draws in software; a Mac uses its own card
  const soft = [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ];
  const args = process.platform === 'darwin' ? ['--use-angle=metal'] : soft;
  return chromium.launch({ args }).catch((e) => {
    console.error(
      /Executable doesn't exist/.test(e.message)
        ? 'The browser for the checks is missing. ' + GET
        : e.message,
    );
    process.exit(3);
  });
}

// what a page says that isn't about the page
const NOISE = /GPU stall|ReadPixels|GL Driver|swiftshader|software WebGL|ERR_ABORTED/i;

const BROKE = /\b[A-Z]\w*Error\b/;

// what Playwright says when the browser itself is gone, mostly because the computer has no memory left
export const GONE = /crashed|has been closed|Failed to find context|Target closed|Protocol error/i;

// Opens an address and hands the page to `use`. Whatever breaks on the way goes to `fault`.
export async function visit(
  b,
  url,
  { size = 'desktop', script = true, still = false, flat = false, dense = 1, holdScripts = 0, beforeScripts },
  fault,
  use,
) {
  const { phone, ...viewport } = SIZES[size];
  const context = await b.newContext({
    viewport,
    deviceScaleFactor: dense,
    isMobile: !!phone,
    hasTouch: !!phone,
    javaScriptEnabled: script,
    reducedMotion: still ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const home = new URL(url).origin;
  page.on('pageerror', (e) => fault('error', e.message.slice(0, 200)));
  page.on('console', (m) => {
    const text = m.text();
    if (NOISE.test(text)) return;
    if (['error', 'warning'].includes(m.type())) fault('console', text.slice(0, 200));
    // a world that breaks shows its words alone and says why, quietly. Without 3D that is right; here it is not
    else if (!flat && BROKE.test(text)) fault('start', text.split('\n')[0].slice(0, 200));
  });
  page.on('response', (r) => r.status() >= 400 && fault('missing file', new URL(r.url()).pathname));
  await context.route(
    (u) => u.origin !== home && /^http/.test(u.protocol),
    (route) => {
      fault('other sites', 'the page asks for ' + route.request().url().slice(0, 120));
      route.abort();
    },
  );
  if (flat) await context.addInitScript(without3d);
  let release;
  try {
    if (holdScripts) {
      // A slow renderer may take most of the delay to get to first paint.
      // Keep the scripts queued until the reader has seen the opening too.
      const delay = new Promise((resolve) => setTimeout(resolve, holdScripts));
      const checked = new Promise((resolve) => {
        release = resolve;
      });
      const gate = Promise.all([delay, checked]);
      await page.route(
        (u) => u.origin === home && /\.m?js$/.test(u.pathname),
        async (route) => {
          await gate;
          await route.continue();
        },
      );
    }
    await page.goto(url, { waitUntil: holdScripts ? 'commit' : 'load', timeout: 60000 });
    if (beforeScripts) await beforeScripts(page);
    release?.();
    return await use(page);
  } catch (e) {
    if (GONE.test(e.message)) throw e; // that's the browser, not the page: whoever called may try again
    fault('error', e.message.split('\n')[0].slice(0, 200));
  } finally {
    release?.();
    await context.close().catch(() => {});
  }
}

function without3d() {
  delete globalThis.WebGL2RenderingContext;
  delete globalThis.WebGLRenderingContext;
  for (const C of [HTMLCanvasElement, globalThis.OffscreenCanvas]) {
    const get = C.prototype.getContext;
    C.prototype.getContext = function (kind, ...more) {
      return /webgl|webgpu/.test(kind) ? null : get.call(this, kind, ...more);
    };
  }
}

// the class that a page gets once its picture is there; worlds have different words for it
export const UP = /\b(lit|live|ready|inked|painted|driving|filmed|deep)\b/;

// A world holds the page until it is ready (name-first.html). Waits for that, and says after how many ms it opened. null when
// it never did.
export const opened = (page, ms = 40000) =>
  page
    .waitForFunction(
      () =>
        !document.documentElement.matches('[data-loading], [data-starting]') &&
        document.getElementById('first-view')?.hidden !== false &&
        (performance.getEntriesByName('opened')[0]?.startTime ?? 1),
      null,
      { timeout: ms, polling: 100 },
    )
    .then(
      (h) => h.jsonValue(),
      () => null,
    );

// Runs in the page. A rule lost from a stylesheet can hide the whole scene while every word stays where it was (it did, in soap
// and kabuto). So: where a world has a scene, it can be seen. A world drawn with plain elements has no canvas, and that is fine.
export function hidden() {
  const shows = (e) => {
    const r = e.getBoundingClientRect();
    return (
      e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
      r.width * r.height > 0.04 * innerWidth * innerHeight
    );
  };
  const all = [...document.querySelectorAll('canvas')];
  const scene = all.filter((e) => e.classList.contains('world'));
  const kept = scene.length ? scene : all;
  if (!kept.length || kept.some(shows)) return null;
  const why = kept.find((e) => getComputedStyle(e).display === 'none');
  return 'the scene is there but cannot be seen' + (why ? ': its canvas has display: none' : '');
}

/* ---- going through a world ---- */
// With ?u= a world holds still at one stop, and says in the title when it is there.
export const held = (base, name, u = 0, warm = 2) => `${base}/remix/worlds/${name}/?u=${u}&warm=${warm}`;
export const ready = (page, ms = 120000) =>
  page
    .waitForFunction(() => / ready$/.test(document.title), null, { timeout: ms })
    .then(
      () => true,
      () => false,
    );

// Everything that fades or slides goes straight to where it ends. Waiting would not do: a heavy world draws a frame in seconds here,
// so a fade may not even have begun.
export const calm = async (page, ms = 300) => {
  await page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    for (let i = 0; i < 2; i++) {
      await frame();
      await frame();
      for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish();
    }
  });
};

// Calls `at(stop)` at every stop of a world that is held still, until it says true.
export async function stops(page, at) {
  let before = -1;
  for (let u = 0; u < 26; u++) {
    if (u ? !(await go(page, u, before)) : await calm(page, 500)) return u;
    before = await page.evaluate(() => scrollY);
    if (await at(u)) return u;
  }
  return 26;
}

async function go(page, u, before) {
  // asked for a stop after its last one, a world may break. Then there is no such part of the page either
  const moved = await page
    .evaluate((u) => window.photograph && Promise.resolve(window.photograph(u, 4)).then(() => true), u)
    .catch((e) => e);
  await calm(page, 500);
  if (moved === true && (await page.evaluate(() => scrollY)) > before) return true;
  // a page that can't scroll at all: a stop is something that has been opened
  const long = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  if (moved === true && long < 1.05) return u < 10;
  // this one doesn't scroll the page by itself: go to that part of it
  const there = await page.evaluate((u) => {
    const named = [...document.querySelectorAll('.stop')];
    const part = (
      named.length > 2 ? named : [...document.querySelectorAll('main > *, main > div > section')]
    )[u];
    if (!part) return false;
    const r = part.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + Math.max(0, r.height - innerHeight) / 2, behavior: 'instant' });
    return true;
  }, u);
  if (there && moved instanceof Error) throw moved;
  if (there) await calm(page, 700);
  if (!there || (await page.evaluate(() => scrollY)) > before) return there;
  // or it has its words in a frame that stays where it is, and the scroll says nothing
  return moved === true && long > 1.5;
}

// Goes down an ordinary page, one screen at a time.
export async function screens(page, at, most = 12) {
  for (let i = 0; i < most; i++) {
    const more = await page.evaluate((i) => {
      scrollTo({ top: i * innerHeight * 0.9, behavior: 'instant' });
      return (i + 1) * innerHeight * 0.9 < document.documentElement.scrollHeight - innerHeight * 0.1;
    }, i);
    await page.waitForTimeout(250);
    await at(i);
    if (!more) return;
  }
}
