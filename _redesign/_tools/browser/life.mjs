/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// node _redesign/_tools/browser/life.mjs. Exercise the shipped script,
// including the period before it arrives. Intercept every request locally.
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { browser } from './open.mjs';

const file = (path) => readFile(new URL('../../../' + path, import.meta.url), 'utf8');
const [home, css, script, print] = await Promise.all(
  ['index.html', 'assets/site/site.css', 'assets/site/life.js', '_includes/life-opening.html'].map(file),
);
const fixture =
  '<!doctype html><meta name="viewport" content="width=device-width"><style>' +
  css +
  '</style>' +
  home
    .slice(home.indexOf('<body>'))
    .replace('{% include life-opening.html %}', print)
    .replace(/\{%[^%]*%\}/g, '')
    .replace(/\{\{[^}]*\}\}/g, 'Blog');
const url = 'https://workshop.invalid/';
const b = await browser();
const errors = [];
const check = async (page) =>
  page.evaluate(() => {
    const c = document.querySelector('canvas');
    const button = document.querySelector('[data-life-toggle]');
    const heading = document.querySelector('h1').getBoundingClientRect();
    return {
      y: heading.y,
      live: document.body.classList.contains('has-life'),
      cover: !!document.querySelector('.life-opening')?.getBoundingClientRect().width,
      low: c.hasAttribute('data-low-power'),
      pixels: c.width * c.height,
      button: button.getBoundingClientRect().width ? button.innerText : '',
      ...window.lifeTest,
    };
  });
try {
  for (const mode of ['plain', 'no-context', 'failed', 'slow', 'full']) {
    const page = await b.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      hasTouch: true,
      javaScriptEnabled: mode !== 'plain',
      reducedMotion: 'reduce',
    });
    page.on('pageerror', (error) => errors.push(error.message));
    let requests = 0;
    let release;
    const arrived = new Promise((resolve) => {
      release = resolve;
    });
    await page.route('**/*', async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') return route.fulfill({ contentType: 'text/html', body: fixture });
      if (path === '/assets/site/life.js') {
        requests++;
        if (mode === 'failed') return route.abort();
        if (mode === 'slow') await arrived;
        return route.fulfill({ contentType: 'text/javascript', body: script });
      }
      return route.abort();
    });
    await page.addInitScript((mode) => {
      Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 });
      const stats = (window.lifeTest = { draws: 0, uploads: 0, bytes: 0 });
      if (mode === 'no-context') {
        HTMLCanvasElement.prototype.getContext = () => null;
        return;
      }
      const proto = window.WebGL2RenderingContext?.prototype;
      if (!proto) return;
      const draw = proto.drawElementsInstanced;
      proto.drawElementsInstanced = function (...args) {
        stats.draws++;
        return draw.apply(this, args);
      };
      const upload = proto.bufferSubData;
      proto.bufferSubData = function (...args) {
        stats.uploads++;
        stats.bytes += args[4] || args[2].byteLength;
        return upload.apply(this, args);
      };
    }, mode);
    await page.goto(url + (mode === 'full' ? '?quality=full' : ''), { waitUntil: 'domcontentloaded' });
    const waiting = await check(page);
    if (mode === 'slow' && waiting.live) {
      assert(waiting.cover && !waiting.button, 'keep an illustrated opening until the first frame');
    }
    release();
    if (mode === 'failed') await page.waitForFunction(() => !document.body.classList.contains('has-life'));
    if (mode === 'plain' || mode === 'no-context' || mode === 'failed' || !waiting.live) {
      const flat = await check(page);
      assert(!flat.live && !flat.cover && !flat.button);
      assert(flat.y < 200, 'no empty top band');
      if (mode !== 'failed') assert.equal(requests, 0);
      console.log(mode, 'plain page');
      await page.close();
      continue;
    }
    await page.waitForSelector('[data-life-toggle]:visible');
    const ready = await check(page);
    assert.equal(requests, 1);
    assert.equal(ready.y, waiting.y);
    assert(!ready.cover && ready.draws > 0);
    assert.equal(ready.button, 'Play life');
    assert.equal(ready.low, mode !== 'full');
    assert(ready.pixels <= (ready.low ? 700000 : 2800000));
    await page.touchscreen.tap(195, 195);
    // Mobile WebKit may dispatch the click after the touch sequence.
    await page.waitForFunction((n) => window.lifeTest.draws > n, ready.draws, { timeout: 10000 });
    const planted = await check(page);
    assert(planted.draws > ready.draws);
    const cost = planted.bytes - ready.bytes;
    assert(cost > 0 && cost <= 40 * 40 * 3, 'upload only the newest layer');
    const extension = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      if (gl.getError() !== gl.NO_ERROR) throw Error('Life draw failed');
      const ext = gl.getExtension('WEBGL_lose_context');
      if (!ext) return false;
      window.restoreLife = () => ext.restoreContext();
      ext.loseContext();
      return true;
    });
    if (extension) {
      await page.waitForFunction(() => !document.body.classList.contains('has-life'));
      const lost = await check(page);
      assert(!lost.button && !lost.cover && lost.y < 200);
      await page.setViewportSize({ width: 420, height: 745 });
      await page.evaluate(() => window.restoreLife());
      await page.waitForSelector('[data-life-toggle]:visible');
      const restored = await check(page);
      assert.equal(restored.button, 'Play life');
      assert(restored.draws > planted.draws);
    }
    const button = page.locator('[data-life-toggle]');
    await button.tap();
    await page.waitForFunction(() => document.querySelector('button').innerText === 'Pause life');
    const running = await check(page);
    assert.equal(running.button, 'Pause life');
    await page.waitForFunction((n) => window.lifeTest.draws > n, running.draws);
    // On a phone the picture scrolls away. It should sleep even if
    // the tab stays visible, then resume when the reader returns.
    const show = (visible) =>
      page.evaluate(
        (want) =>
          new Promise((resolve) => {
            const target = document.querySelector('canvas');
            const observer = new IntersectionObserver(([entry]) => {
              if (entry.isIntersecting !== want) return;
              observer.disconnect();
              requestAnimationFrame(() => resolve());
            });
            observer.observe(target);
            document.querySelector('main').style.minHeight = '300vh';
            scrollTo({ top: want ? 0 : innerHeight * 2, behavior: 'instant' });
          }),
        visible,
      );
    await show(false);
    const away = await check(page);
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    assert.equal((await check(page)).draws, away.draws);
    await show(true);
    await page.waitForFunction((n) => window.lifeTest.draws > n, away.draws);
    await button.tap();
    await page.waitForFunction(() => document.querySelector('button').innerText === 'Play life');
    const frozen = await check(page);
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    assert.equal((await check(page)).draws, frozen.draws);
    console.log(mode, 'first frame, tap, pause and play', extension ? 'and graphics recovery' : '');
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
