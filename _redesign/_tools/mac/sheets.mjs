/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pictures of worlds, one sheet for each world and size, to look at afterwards.
//
//   node sheets.mjs '{"how": "real", "names": ["cola"], "out": "/…/real", "sites": [{"says": "now", "url": "http://…"}]}'
//
// real: comes in through the front page, waits like a person (the first picture is what it sees meanwhile) and turns the wheel.
// held: every stop, held still, so that two versions can be laid side by side; one row for each site. What goes wrong on the way is
// said on a line that starts with ✗.
//
// shots: single pictures at full size, asked for by name: {"how": "shots", "asks": {"cola": ["desktop 1", "small phone 3"]}, "url": …, "out": …}
// "pace desktop" or "pace phone" there is no picture: it goes down the page at an even speed and says how long the frames took.
// "way down" is a sheet as in `real`.
import process from 'node:process';
import { writeFileSync } from 'node:fs';
import { browser, held, ready, SIZES, stops, UP, visit } from '../browser/open.mjs';

const job = JSON.parse(process.argv[2]);
const VIEWS = 7, // pictures on the way down a page, after the one of the page while it still loads
  COLUMNS = { desktop: 4, phone: 8 },
  WIDE = { desktop: 480, phone: 240 };

const b = await browser();
const shot = async (page) =>
  'data:image/jpeg;base64,' +
  (await page.screenshot({ type: 'jpeg', quality: 72, timeout: 60000 })).toString('base64');
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

const ways = {
  async held(page, tell) {
    const all = [];
    if (!(await ready(page))) tell('it did not start within two minutes');
    await stops(page, async (u) => {
      all.push(await shot(page));
      return u > 10;
    });
    return all;
  },
  async real(page, tell) {
    const all = [],
      up = () => page.evaluate((s) => new RegExp(s).test(document.documentElement.className), UP.source);
    const from = Date.now();
    all.push(await shot(page));
    while (!(await up().catch(() => false)) && Date.now() - from < 45000) await wait(100);
    const took = Date.now() - from;
    if (took >= 45000) tell('no picture after 45 seconds');
    page.on('load', () => tell('the page started over on the way down'));
    await page.evaluate(() =>
      addEventListener('webglcontextlost', () => console.error('the graphics card was taken away'), true),
    );
    await wait(2500);
    all.push(await shot(page));
    const { width, height } = page.viewportSize();
    await page.mouse.move(width * 0.62, height * 0.55);
    const long = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 1; i < VIEWS; i++) {
      const to = (long * i) / (VIEWS - 1);
      for (let turn = 0; turn < 90; turn++) {
        const y = await page.evaluate(() => scrollY);
        if (y >= to - 4) break;
        // a phone has no wheel, and its page is moved in the same small steps
        const by = Math.min(180, to - y);
        if (SIZES[page.size].phone)
          await page.evaluate((by) => scrollBy({ top: by, behavior: 'instant' }), by);
        else await page.mouse.wheel(0, by);
        await wait(24);
      }
      await wait(1300);
      all.push(await shot(page));
    }
    const left = await page.evaluate(() => {
      const e = document.querySelector('.name-first');
      return !!e && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
    });
    if (left && took < 45000) tell('the name that waits for the scene is still there');
    console.log(`  ${page.world}: first picture after ${(took / 1000).toFixed(1)} s, page ${long} px long`);
    return all;
  },
};

// lays the pictures of all sites out, each site in rows of its own
async function sheet(rows, size, to) {
  const page = await b.newPage({ viewport: { width: COLUMNS[size] * (WIDE[size] + 4), height: 200 } });
  const row = ({ says, all }) =>
    `<p>${says}</p><div>${all.map((a) => `<img src="${a}" width="${WIDE[size]}">`).join('')}</div>`;
  await page.setContent(
    `<style>body{margin:0;background:#777}p{margin:2px;color:#fff;font:14px system-ui}div{display:flex;flex-wrap:wrap;gap:4px}img{display:block}</style>${rows.map(row).join('')}`,
  );
  await page.evaluate(() => Promise.allSettled([...document.images].map((i) => i.decode())));
  writeFileSync(to, await page.screenshot({ type: 'jpeg', quality: 78, fullPage: true, timeout: 60000 }));
  await page.close();
}

// how smoothly it runs on the way down, with as many pixels as a good screen has
async function pace(name, size) {
  const phone = SIZES[size].phone;
  await visit(
    b,
    `${job.url}/remix/?look=${name}`,
    { size, dense: phone ? 3 : 2 },
    (kind, what) => console.log(`✗ ${name}, pace ${size}: ${kind}: ${what}`),
    async (page) => {
      await page.waitForFunction((s) => new RegExp(s).test(document.documentElement.className), UP.source, {
        timeout: 45000,
      });
      await wait(3000);
      const { width, height } = page.viewportSize();
      if (!phone) await page.mouse.move(width * 0.62, height * 0.55);
      const { took, canvas } = await page.evaluate(async (speed) => {
        const long = document.documentElement.scrollHeight - innerHeight,
          took = [];
        let before = await new Promise(requestAnimationFrame);
        for (let y = 0; y < long; ) {
          const now = await new Promise(requestAnimationFrame);
          took.push([now - before, y / long]);
          y += (speed * Math.min(100, now - before)) / 1000;
          scrollTo({ top: y, behavior: 'instant' });
          before = now;
        }
        const e = document.querySelector('canvas');
        return { took, canvas: e && [e.width, e.height, e.getContext('webgl2') ? '3D' : 'flat'].join(' ') };
      }, 700);
      const say = (part) => {
        const all = part.map((t) => t[0]).sort((a, b) => a - b),
          at = (k) => all[Math.floor((all.length - 1) * k)].toFixed(1),
          rate = (1000 * all.length) / all.reduce((a, b) => a + b, 0);
        return `${rate.toFixed(0)} a second, half within ${at(0.5)} ms, 95 of 100 within ${at(0.95)}, longest ${at(1)}`;
      };
      console.log(`${name}, pace ${size}: ${took.length} frames, ${say(took)}. Canvas at the end: ${canvas}`);
      for (let i = 0; i < 8; i++) {
        const part = took.filter(([, k]) => Math.min(7, Math.floor(k * 8)) === i);
        if (part.length) console.log(`  part ${i + 1} of 8: ${say(part)}`);
      }
    },
  ).catch((e) => console.log(`✗ ${name}, pace ${size}: ${e.message.split('\n')[0]}`));
}

// one stop of one world, as large as it is
async function shots(name, asks) {
  for (const ask of asks) {
    if (ask.startsWith('pace ')) {
      await pace(name, ask.slice(5));
      continue;
    }
    if (ask === 'way down') {
      await world(name, 'real', [{ says: 'now', url: job.url }]);
      continue;
    }
    const [, size, u] = /^(.+) (\d+)$/.exec(ask);
    await visit(
      b,
      held(job.url, name, +u - 1, 60),
      { size },
      () => {},
      async (page) => {
        if (!(await ready(page))) return console.log(`✗ ${name}, ${ask}: it did not start`);
        await wait(700);
        const to = `${job.out}/${name}_${ask.replaceAll(' ', '_')}.jpg`;
        await page.screenshot({ path: to, type: 'jpeg', quality: 82, timeout: 60000 });
        console.log(`${name}, ${ask}`);
      },
    ).catch((e) => console.log(`✗ ${name}, ${ask}: ${e.message.split('\n')[0]}`));
  }
}
// Several at the same time: it's pictures, not speed. Two versions of a world are drawn alone, so that nothing else tells them apart.
const both = (use) => Promise.all(['desktop', 'phone'].map(use));
async function world(name, how = job.how, sites = job.sites) {
  await both(async (size) => {
    const rows = [];
    for (const { says, url } of sites) {
      console.log(`${name}, ${size}, ${says}`);
      const seen = new Set(),
        tell = (what) =>
          seen.has(what) || (seen.add(what), console.log(`✗ ${name}, ${size}, ${says}: ${what}`));
      const at = how === 'held' ? held(url, name, 0, 60) : `${url}/remix/?look=${name}`;
      const all = await visit(
        b,
        at,
        { size },
        (kind, what) => tell(`${kind}: ${what}`),
        (page) => {
          page.size = size;
          page.world = `${name}, ${size}`;
          return ways[how](page, tell);
        },
      ).catch((e) => (tell(e.message.split('\n')[0]), []));
      rows.push({ says, all: all ?? [] });
    }
    await sheet(rows, size, `${job.out}/${name}_${size}.jpg`).catch((e) =>
      console.log(`✗ ${name}: ${e.message.split('\n')[0]}`),
    );
  });
}
if (job.how === 'shots') {
  for (const [name, asks] of Object.entries(job.asks)) await shots(name, asks);
  await b.close();
  process.exit();
}
const left = [...job.names];
const worker = async () => {
  for (let name; (name = left.shift()); ) await world(name);
};
await Promise.all(Array.from({ length: job.how === 'real' ? 3 : 1 }, worker));
await b.close();
