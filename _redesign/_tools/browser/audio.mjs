/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Run with node _redesign/_tools/browser/audio.mjs. This plays a silent
// test score through Web Audio. Playwright serves the real modules in memory.
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { browser } from './open.mjs';

const origin = 'https://score.invalid/';
const files = new Map();
for (const name of ['along', 'page', 'button', 'sound', 'theory', 'voices']) {
  files.set(
    name + '.js',
    await readFile(new URL('../../_base/assets/site/sound/' + name + '.js', import.meta.url), 'utf8'),
  );
}
// Hold the module at its first await. The first two taps can now be
// separated by any number of frames without a race against the network.
files.set(
  'tune.js',
  [
    'window.imported = true;',
    'await window.waitForScore;',
    'export const plan = { room: { size: .05 }, places: { breeze: {what: "wind", gain: .01} }, music: { bpm: 140, play() { window.notes++ } },',
    '  effects: { tap() { window.hits++ } }, on: { "[data-hit]": "tap" } };',
  ].join('\n'),
);
files.set(
  'visible.js',
  await readFile(new URL('../../_base/assets/site/visible.js', import.meta.url), 'utf8'),
);
files.set('absent.js', 'throw new Error("score unavailable")');
const b = await browser();
try {
  const p = await b.newPage({ hasTouch: true });
  p.setDefaultTimeout(12000);
  const faults = [];
  p.on('pageerror', (e) => faults.push(e.message));
  await p.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    const name = u.pathname.slice(1);
    if (name) {
      assert.ok(files.has(name), name);
      return r.fulfill({ contentType: 'text/javascript', body: files.get(name) });
    }
    const direct = u.searchParams.has('direct');
    const own = !direct && u.searchParams.get('button') !== 'scene';
    const file = u.searchParams.has('absent') ? 'absent' : 'tune';
    const html = [
      '<!doctype html>',
      '<button id="toggle" ' +
        (own ? 'data-tune hidden' : 'data-sound') +
        ' aria-pressed="false">Sound on</button>',
      '<button data-hit>Tap</button>',
      direct
        ? '<script type="module">import {Sound} from "/sound.js";new Sound({room:{size:.05}});</script>'
        : '<script type="module" src="/along.js" data-music="/' + file + '.js"></script>',
      u.searchParams.has('effects')
        ? [
            '<script type="module">',
            'import {effectsButton} from "./button.js";',
            'const button = document.querySelector("#toggle");',
            'const file = new Promise(resolve=> window.readyEffects = resolve);',
            'window.made = 0; window.flips = []; window.scene = new AbortController();',
            'effectsButton(button,()=>file,()=>{ window.made++; return on=>window.flips.push(on); },true,window.scene.signal);',
            '</script>',
          ].join('\n')
        : own || direct
          ? ''
          : [
              '<script type="module">',
              'import {output,rhythm} from "./page.js";',
              'const button = document.querySelector("#toggle");',
              'const start = rhythm(17, () => window.beats++);',
              'button.onclick = () => {',
              ' const on = button.getAttribute("aria-pressed") !== "true";',
              ' button.setAttribute("aria-pressed", on); start(on);',
              ' if(on) output().resume();',
              '};</script>',
            ].join('\n'),
    ].join('\n');
    return r.fulfill({ contentType: 'text/html', body: html });
  });
  await p.addInitScript(() => {
    window.waitForScore = new Promise((resolve) => (window.startScore = resolve));
    window.imported = false;
    window.notes = window.beats = window.hits = 0;
    window.outputs = [];
    window.AudioContext = class extends AudioContext {
      constructor(opts) {
        super(opts);
        window.outputs.push(this);
      }
    };
    const clocks = new Set();
    const start = setInterval.bind(window);
    const clear = clearInterval.bind(window);
    window.setInterval = (...args) => {
      const id = start(...args);
      clocks.add(id);
      return id;
    };
    window.clearInterval = (id) => {
      clocks.delete(id);
      clear(id);
    };
    window.clocks = clocks;
    window.show = (visible) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: !visible });
      document.dispatchEvent(new Event('visibilitychange'));
    };
  });
  const tap = () => p.locator('#toggle').tap();
  const check = async (pressed, clocks) => {
    const state = clocks ? 'running' : 'suspended';
    await p.waitForFunction(
      ([n, state]) => window.outputs[0]?.state === state && window.clocks.size === n,
      [clocks, state],
    );
    assert.equal(await p.locator('#toggle').getAttribute('aria-pressed'), String(pressed));
    assert.equal(await p.evaluate(() => window.outputs.length), 1);
  };
  // On a busy phone an earlier resume can land after a successful suspend.
  const delayResume = async () => {
    await p.evaluate(() => {
      const ctx = window.outputs[0];
      const resume = ctx.resume.bind(ctx);
      const turn = new Promise((resolve) => (window.release = resolve));
      window.starting = [];
      ctx.resume = () => {
        const job = turn.then(resume);
        window.starting.push(job);
        return job;
      };
    });
  };
  const releaseResume = async () => {
    assert.ok(await p.evaluate(() => window.starting.length));
    await p.evaluate(() => {
      window.release();
      Promise.all(window.starting).then(() => (window.finished = true));
    });
    // The score arriving also requests a suspend. A browser can defer
    // resolving any queued resumes until the next gesture in that case.
    await p.waitForFunction(() => window.finished);
  };
  const freeze = async (clocks) => {
    await p.evaluate(() => window.show(false));
    await check(true, 0);
    const counts = () => p.evaluate(() => [window.notes, window.hits, window.beats]);
    const at = await counts();
    await p.locator('[data-hit]').tap();
    await p.waitForTimeout(180);
    assert.deepEqual(await counts(), at);
    await p.evaluate(() => window.show(true));
    await check(true, clocks);
  };
  await p.goto(origin);
  assert.deepEqual(await p.evaluate(() => [window.outputs.length, window.imported, window.clocks.size]), [
    0,
    false,
    0,
  ]);
  await tap();
  await p.waitForFunction(() => window.imported);
  await tap();
  await p.evaluate(() => window.startScore());
  await check(false, 0);
  await tap();
  await check(true, 1);
  await p.waitForFunction(() => window.notes > 0);
  await p.locator('[data-hit]').tap();
  assert.equal(await p.evaluate(() => window.hits), 1);
  await freeze(1);

  // A saved choice still waits for a gesture on the following page.
  for (const url of [origin, origin + '?direct']) {
    await p.goto(url);
    await p.locator('#toggle').evaluate((button) => (button.hidden = true));
    await p.locator('[data-hit]').click();
    await p.waitForTimeout(90);
    assert.equal(await p.evaluate(() => window.outputs.length), 0);
  }
  await p.goto(origin);
  assert.equal(await p.evaluate(() => window.outputs.length), 0);
  await p.locator('[data-hit]').click();
  await p.waitForFunction(() => window.imported);
  await p.evaluate(() => {
    window.show(false);
    window.startScore();
  });
  await check(true, 0);
  await p.evaluate(() => window.show(true));
  await check(true, 1);
  await p.evaluate(() => {
    for (let i = 0; i < 21; i++) document.querySelector('#toggle').click();
  });
  await check(false, 0);
  assert.equal(await p.evaluate(() => sessionStorage.getItem('sound')), 'off');
  await p.goto(origin + '?button=scene');
  await tap();
  await p.evaluate(() => window.startScore());
  await check(true, 2);
  await freeze(2);
  await tap();
  await check(false, 0);
  // The score and the effects may arrive in either order. A stale request
  // must not build a graph, start a second clock or undo a mute.
  await p.goto(origin + '?button=scene&effects');
  await tap();
  assert.equal(await p.locator('#toggle').textContent(), 'Sound off');
  await tap();
  await p.evaluate(() => {
    window.readyEffects();
    window.startScore();
  });
  await check(false, 0);
  assert.deepEqual(await p.evaluate(() => [window.made, window.flips]), [0, []]);
  // A context loss can hide the only mute control while either module
  // is arriving. Nothing should play now or when the page is visible again.
  for (const started of [false, true]) {
    await p.goto(origin + '?button=scene&effects');
    await tap();
    if (started) {
      await p.evaluate(() => {
        window.readyEffects();
        window.startScore();
      });
      await check(true, 1);
      await p.waitForFunction(() => window.made === 1);
    } else {
      await p.evaluate(() => {
        window.show(false);
        window.readyEffects();
      });
    }
    await p.evaluate(() => {
      window.scene.abort();
      window.show(true);
      window.startScore();
      document.querySelector('#toggle').click();
    });
    await p.waitForFunction(() => window.outputs[0]?.state === 'closed' && !window.clocks.size);
    assert.equal(await p.locator('#toggle').getAttribute('aria-pressed'), 'false');
    assert.equal(await p.evaluate(() => window.outputs.length), 1);
    assert(await p.locator('#toggle').isHidden());
    assert.deepEqual(await p.evaluate(() => window.flips), started ? [true, false] : []);
  }
  // Muting while the requests are queued must also hold on a visible page.
  await p.goto(origin);
  await tap();
  await tap();
  await check(false, 0);
  await delayResume();
  await tap();
  await tap();
  await releaseResume();
  await check(false, 0);
  await p.goto(origin + '?button=scene&effects');
  await tap();
  await tap();
  await check(false, 0);
  await delayResume();
  await tap();
  await p.evaluate(() => {
    window.show(false);
    window.readyEffects();
  });
  await releaseResume();
  await check(true, 0);
  await p.evaluate(() => window.startScore());
  assert.equal(await p.evaluate(() => window.made), 0);
  await p.evaluate(() => window.show(true));
  await check(true, 1);
  await tap();
  await check(false, 0);
  await tap();
  await check(true, 1);
  await tap();
  await check(false, 0);
  assert.deepEqual(await p.evaluate(() => [window.made, window.flips]), [1, [true, false, true, false]]);
  await p.goto(origin + '?direct');
  await tap();
  await p.waitForFunction(() => window.outputs[0]?.state === 'running');
  assert.equal(await p.evaluate(() => window.clocks.size), 0);
  await tap();
  await check(false, 0);
  await p.goto(origin + '?absent');
  await tap();
  await p.waitForFunction(() => document.querySelector('#toggle').getAttribute('aria-pressed') === 'false');
  await check(false, 0);
  assert.deepEqual(faults, []);
  console.log(
    'Audio passed delayed score and effects, interruption, recall, visibility, lost scenes, shared output and missing music.',
  );
} finally {
  await b.close();
}
