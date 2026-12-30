/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* global drawWorld */
// Run with node _redesign/_tools/browser/level.mjs. How a page finds out how much a device can draw, with made-up clocks and
// made-up devices, and which worlds a weak phone is given. Nothing leaves this computer.
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { browser } from './open.mjs';
import { judge } from '../../_base/assets/site/stage/levels.js';

/* ---- the correction, with a made-up clock ---- */
// Draws at these gaps until something happens or the time is up. Gives back what happened, and when
function run(gaps, from = 'full', most = 12000) {
  const steps = [];
  let t = 0;
  const drawn = judge(from, (to) => steps.push([to, t]));
  drawn(0);
  for (let i = 0; t < most; i++) {
    const [gap, skip] = [gaps(i, t)].flat();
    t += gap;
    drawn(t, skip);
  }
  return steps;
}
const slow = run(() => 60);
assert.deepEqual(
  slow.map(([to]) => to),
  ['light', 'still'],
  'a slow page goes down twice',
);
assert.ok(slow[0][1] <= 2100, `light after ${slow[0][1]} ms`);
assert.ok(slow[1][1] <= 4200, `still after ${slow[1][1]} ms`);
assert.deepEqual(
  run((i) => (i === 40 ? 400 : 16.7)),
  [],
  'one long gap changes nothing',
);
assert.deepEqual(
  run((i) => (i % 60 === 40 ? 400 : 16.7)),
  [],
  'and one now and then neither',
);
assert.deepEqual(
  run(() => 16.7),
  [],
);
assert.deepEqual(
  run(() => 8.3),
  [],
);
assert.deepEqual(
  run(() => 33.4),
  [],
  'a browser that saves power is no slow machine',
);
assert.deepEqual(
  run((i) => (i < 10 ? 16.7 : 33.4)).map(([to]) => to),
  ['light'],
  'one that could do sixty and does thirty is',
);
assert.deepEqual(
  run(() => 33.4, 'light'),
  [],
  'light draws thirty a second by the clock',
);
assert.deepEqual(
  run(() => 350).map(([to]) => to),
  ['light', 'still'],
  'three pictures a second',
);
assert.deepEqual(
  run((i) => (i % 7 ? 16.7 : 90)),
  [],
  'most pictures in time',
);
// skipped ones: the card is still busy with the picture before
const busy = [];
const drawn = judge('full', (to) => busy.push(to));
for (let i = 0, t = 0; i < 125; i++) drawn((t += 16), i % 2 === 1);
assert.deepEqual(busy, ['light']);
// the worlds with only two levels are looked at with more patience
const calm = [];
const patient = judge('full', (to) => calm.push(to), { full: 50 });
for (let i = 0, t = 0; i < 200; i++) patient((t += 40));
assert.deepEqual(calm, []);

/* ---- the first guess, and what is remembered ---- */
const base = (f) => readFile(new URL('../../' + f, import.meta.url), 'utf8');
const guess = (await base('_base/_includes/level.html')).match(/<script>[\s\S]*?<\/script>/)[0];
const forWorld = (made) => guess.replace(/\{\{[^}]*\}\}/, made); // made for the light level, or an older world with two
const levels = await base('_base/assets/site/stage/levels.js');
const draw = (await base('_live/draw.html')).replace(/\{%-? comment %\}[\s\S]*?\{% endcomment -?%\}/g, '');
const all = Array.from({ length: 20 }, (_, i) => 'w' + i);
const light = ['w3', 'w7', 'w11'];
const origin = 'https://workshop.invalid/';
const b = await browser();
try {
  const context = await b.newContext({ viewport: { width: 360, height: 820 } });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/levels.js') return route.fulfill({ body: levels, contentType: 'text/javascript' });
    if (url.pathname !== '/') return route.fulfill({ status: 204 });
    const { memory, cores, save } = JSON.parse(url.searchParams.get('device') ?? '{}');
    return route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><script>Object.defineProperties(navigator, { deviceMemory: { value: ${memory} },
        hardwareConcurrency: { value: ${cores} }, connection: { value: { saveData: ${!!save} } } });
        ${draw.replace('/*LIGHT*/[]', JSON.stringify(light))}</script>${forWorld(url.searchParams.has('made'))}<body style="height:9000px">`,
    });
  });
  const page = await context.newPage();
  const open = async (device, query = '') => {
    await page.goto(origin + '?device=' + encodeURIComponent(JSON.stringify(device)) + query);
    return page.evaluate(() => document.documentElement.dataset.level);
  };
  const iphone = { cores: 4 },
    cheap = { cores: 8, memory: 2 },
    unsure = { cores: 8, memory: 4 }, // 4 or 6 GB: Chrome says 4 for both
    good = { cores: 8, memory: 8 };
  assert.equal(await open(iphone), 'full');
  assert.equal(await open(cheap), 'light');
  assert.equal(await open(unsure), 'full');
  assert.equal(await open(good), 'full');
  assert.equal(await open({ ...good, save: true }), 'light');
  assert.equal(await open(good, '&quality=low'), 'light');
  assert.equal(await open(cheap, '&quality=full'), 'full');
  assert.equal(await open(good, '&quality=still'), 'still');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await open(good), 'still');
  assert.equal(await open(good, '&quality=full'), 'full');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // a world that listens steps down, keeps its place and is light the next time as well
  assert.equal(await open(iphone), 'full');
  const said = await page.evaluate(async () => {
    const { level, watch } = await import('/levels.js');
    const heard = [];
    level.on((now, was) => heard.push([now, was]));
    const drawn = watch();
    for (let t = 0; t < 2200; t += 60) drawn(t);
    return {
      heard,
      now: level.now,
      page: document.documentElement.dataset.level,
      low: document.documentElement.hasAttribute('data-low-power'),
    };
  });
  assert.deepEqual(said, { heard: [['light', 'full']], now: 'light', page: 'light', low: true });
  assert.equal(await open(iphone, '&made'), 'light', 'remembered');
  assert.equal(await open(iphone), 'full', 'but not for a world whose light level is a poorer picture');
  assert.equal(await open(iphone, '&made&quality=full'), 'full', 'and the address comes first');
  await page.evaluate(() => {
    const kept = JSON.parse(localStorage.getItem('level'));
    localStorage.setItem('level', JSON.stringify({ ...kept, at: kept.at - 31 * 864e5 }));
  });
  assert.equal(await open(iphone, '&made'), 'full', 'for a month');
  await page.evaluate(() =>
    localStorage.setItem('level', JSON.stringify({ is: 'light', at: Date.now(), slow: [] })),
  );
  assert.equal(await open(iphone, '&made'), 'full', 'a note from the older, stricter rule is not believed');
  await page.evaluate(() => localStorage.clear());

  // a level that was asked for, and a picture that is held still, stay as they are
  for (const query of ['&quality=full', '&u=2'])
    assert.equal(
      await (async () => {
        await open(iphone, query);
        return page.evaluate(async () => {
          const { level, watch } = await import('/levels.js');
          const drawn = watch();
          for (let t = 0; t < 5000; t += 90) drawn(t);
          return level.now;
        });
      })(),
      'full',
    );

  // Worlds that only know two levels: three of the last five have to be really slow
  const visit = async (name, ms) => {
    await open(good);
    return page.evaluate(
      async ([name, ms]) => {
        document.documentElement.dataset.look = name;
        await import('/levels.js');
        const end = performance.now() + (ms > 50 ? 2600 : 3600);
        let y = 0;
        while (performance.now() < end) {
          const from = performance.now();
          scrollTo(0, (y += 20));
          while (performance.now() - from < ms); // as long as a picture takes
          await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        }
        return JSON.parse(localStorage.getItem('level'));
      },
      [name, ms],
    );
  };
  assert.deepEqual((await visit('ruins', 60)).worlds, [['ruins', true]]);
  assert.deepEqual(
    (await visit('ruins', 60)).worlds,
    [['ruins', true]],
    'the same world twice is still one world',
  );
  assert.deepEqual((await visit('koi', 4)).worlds.at(-1), ['koi', false], 'a quick one counts as well');
  assert.equal((await visit('torch', 60)).poor, false);
  assert.equal(await open(good), 'full', 'two slow ones say nothing yet');
  assert.equal((await visit('cola', 60)).poor, true);
  assert.equal(await open(good), 'light');
  await page.evaluate(() => localStorage.clear());

  /* ---- which world a weak phone gets ---- */
  const drawn100 = (device) =>
    open(device).then(() =>
      page.evaluate((all) => {
        const seen = [],
          got = [];
        for (let i = 0; i < 100; i++) {
          const n = drawWorld(all, seen, seen.at(-1));
          got.push(n);
          if (seen.includes(n)) seen.splice(seen.indexOf(n), 1);
          seen.push(n);
        }
        return got;
      }, all),
    );
  const weak = await drawn100(cheap);
  assert.deepEqual([...new Set(weak.slice(0, 3))].sort(), [...light].sort(), 'first the ones that run on it');
  assert.equal(new Set(weak.slice(0, 20)).size, 20, 'then the others');
  const firsts = { weak: 0, strong: 0 };
  assert.ok(light.includes((await drawn100(unsure))[0]), 'and so does one that may be weak');
  for (let i = 0; i < 60; i++) {
    await open(cheap);
    firsts.weak += light.includes(await page.evaluate((all) => drawWorld(all, [], null), all));
    await open(good);
    firsts.strong += light.includes(await page.evaluate((all) => drawWorld(all, [], null), all));
  }
  assert.equal(firsts.weak, 60);
  assert.ok(firsts.strong < 30, `a strong device gets any of them: ${firsts.strong} of 60`);
  console.log(
    'Passed the made-up clocks, twelve devices, what is remembered, and which world a weak phone gets.',
  );
} finally {
  await b.close();
}
