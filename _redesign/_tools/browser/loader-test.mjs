/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Does the page stay put until its world is ready, and does it always open? On a built site, with a browser:
//
//   node loader-test.mjs <address of the site> [world]
//
// The site is one that `worlds check` built: see `worlds help see` for an address.
import assert from 'node:assert/strict';
import process from 'node:process';
import { browser } from './open.mjs';

const [site, world = 'kabuto'] = process.argv.slice(2);
const at = (more = '') => `${site}/remix/worlds/${world}/${more}`;
const b = await browser();
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const locked = (page) => page.evaluate(() => document.documentElement.hasAttribute('data-loading'));
const open = (page, ms = 60000) =>
  page.waitForFunction(() => performance.getEntriesByName('opened').length, null, {
    timeout: ms,
    polling: 50,
  });
const y = (page) => page.evaluate(() => Math.round(scrollY));
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
let failed = 0;

async function tries(says, how, use) {
  const context = await b.newContext(how);
  const page = await context.newPage();
  try {
    await use(page);
    console.log('ok   ' + says);
  } catch (e) {
    failed++;
    console.log('FAIL ' + says + ': ' + e.message.split('\n').slice(0, 3).join(' '));
  } finally {
    await context.close();
  }
}
// holds the world's own scripts back until it is called
async function holding(page) {
  let go;
  const gate = new Promise((r) => (go = r));
  await page.route(/\/remix\/.*\.js$/, async (route) => {
    await gate;
    await route.continue().catch(() => {});
  });
  return go;
}
const swipe = async (page) => {
  const cdp = await page.context().newCDPSession(page);
  const finger = (type, y) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y, id: 1 }],
    });
  await finger('touchStart', 700); // far enough for a world that snaps from one screen to the next
  for (let i = 1; i <= 8; i++) {
    await finger('touchMove', 700 - i * 70);
    await wait(16);
  }
  await finger('touchEnd');
  await wait(300);
};

await tries(
  'a finger, a wheel and the keys do nothing before it is ready, and scroll after it',
  PHONE,
  async (page) => {
    const go = await holding(page);
    await page.goto(at(), { waitUntil: 'commit' });
    await wait(1500);
    assert.equal(await locked(page), true);
    await swipe(page);
    assert.equal(await y(page), 0, 'a finger moved it');
    await page.mouse.move(195, 420);
    await page.mouse.wheel(0, 500);
    await wait(300);
    assert.equal(await y(page), 0, 'a wheel moved it');
    await page.keyboard.press('PageDown');
    await page.keyboard.press('End');
    await wait(900);
    assert.equal(await y(page), 0, 'a key moved it');
    go();
    await open(page);
    await wait(300);
    await swipe(page);
    await wait(500);
    assert.ok((await y(page)) > 100, 'a finger cannot scroll it afterwards');
  },
);
await tries(
  'opening changes nothing in the width of the page',
  { viewport: { width: 1280, height: 800 } },
  async (page) => {
    const go = await holding(page);
    await page.goto(at(), { waitUntil: 'commit' });
    await wait(1200);
    const before = await page.evaluate(() => document.documentElement.clientWidth);
    go();
    await open(page);
    assert.equal(await page.evaluate(() => document.documentElement.clientWidth), before);
  },
);
await tries('the menu works while it waits', PHONE, async (page) => {
  await holding(page);
  await page.goto(at(), { waitUntil: 'commit' });
  await wait(1200);
  if (await page.locator('#first-view .first-links a').count()) {
    await page.locator('#first-view .first-links a').first().tap();
    await page.waitForURL(/\/blog\//, { waitUntil: 'commit' });
  }
});
await tries('a script that never comes: it can be skipped', PHONE, async (page) => {
  await holding(page);
  await page.goto(at(), { waitUntil: 'commit' });
  await page.locator('.first-note button').click({ timeout: 15000 });
  await open(page, 1000);
});
await tries('a script that never comes: it opens after the longest wait', PHONE, async (page) => {
  await holding(page);
  await page.goto(at(), { waitUntil: 'commit' });
  await open(page, 24000);
  assert.ok((await page.evaluate(() => performance.getEntriesByName('opened')[0].startTime)) > 15000);
});
await tries('a script that is missing opens it at once', PHONE, async (page) => {
  // whatever a world calls its scripts
  await page.route(/\/remix\/worlds\/.*\.js$/, (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto(at(), { waitUntil: 'commit' });
  await open(page, 9000);
});
await tries('without 3D nothing is locked', PHONE, async (page) => {
  await page.addInitScript(() => {
    delete window.WebGL2RenderingContext;
  });
  await page.goto(at(), { waitUntil: 'load' });
  assert.equal(await locked(page), false);
});
await tries('a card that gives no 3D opens it', PHONE, async (page) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...more) {
      return /webgl/.test(kind) ? null : get.call(this, kind, ...more);
    };
  });
  await page.goto(at(), { waitUntil: 'commit' });
  await open(page, 18000);
});
await tries('without scripts nothing is locked', { ...PHONE, javaScriptEnabled: false }, async (page) => {
  await page.goto(at(), { waitUntil: 'load' });
  assert.equal(await page.locator('#first-view').isVisible(), false);
});
await tries(
  'with less movement it waits as well, and opens',
  { ...PHONE, reducedMotion: 'reduce' },
  async (page) => {
    const go = await holding(page);
    await page.goto(at(), { waitUntil: 'commit' });
    await wait(1000);
    assert.equal(await locked(page), true);
    go();
    await open(page);
  },
);
await tries('a page that is held still is not locked', PHONE, async (page) => {
  await page.goto(at('?u=0'), { waitUntil: 'commit' });
  await wait(600);
  assert.equal(await locked(page), false);
});
await tries('a link to a place in the page arrives there', PHONE, async (page) => {
  await page.goto(at(), { waitUntil: 'commit' });
  await open(page);
  const id = await page.evaluate(() =>
    [...document.querySelectorAll('main [id]')]
      .map((e) => e.id)
      .filter((i) => document.getElementById(i).getBoundingClientRect().top > innerHeight * 1.5)
      .at(-1),
  );
  if (!id) return;
  await page.goto('about:blank');
  await page.goto(at('#' + id), { waitUntil: 'commit' });
  await open(page);
  await wait(800);
  assert.ok((await y(page)) > 300, 'it is still at the top, not at #' + id);
});
await tries('the way back finds the place again', PHONE, async (page) => {
  await page.goto(at(), { waitUntil: 'commit' });
  await open(page);
  await wait(400);
  await page.evaluate(() => scrollTo({ top: innerHeight * 3, behavior: 'instant' }));
  await wait(900);
  const was = await y(page);
  await page.goto(site + '/remix/plain/', { waitUntil: 'load' });
  await page.goBack({ waitUntil: 'commit' });
  await wait(400);
  await open(page);
  await wait(900);
  assert.ok(Math.abs((await y(page)) - was) < 500, `it was at ${was} and is at ${await y(page)}`);
});
await tries(
  'Tab reaches the menu, and the page opens for whoever goes on',
  { viewport: { width: 1280, height: 800 } },
  async (page) => {
    await holding(page);
    await page.goto(at(), { waitUntil: 'commit' });
    await wait(900);
    for (let i = 0; i < 16 && (await locked(page)); i++) await page.keyboard.press('Tab');
    assert.equal(await locked(page), false);
  },
);
await b.close();
process.exit(failed ? 1 : 0);
