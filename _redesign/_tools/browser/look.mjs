/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Looks at worlds in a real browser and says what is wrong, one JSON line for each fault: { world, kind, where, what }.
//
//   node look.mjs '{"names": ["cola"], "sites": {"now": "http://…", "many": "http://…"}, "quick": false, "atOnce": 2}'
//
// `worlds check` starts this. sites: the site with today's words, and with other words and lists (lib/variants.py).
import process from 'node:process';
import { join } from 'node:path';
import {
  browser,
  calm,
  GONE,
  held,
  hidden,
  opened,
  ready,
  screens,
  SIZES,
  stops,
  UP,
  visit,
} from './open.mjs';
import { read } from './text.mjs';
import { apps, buttons, keyboard, names, swipes, taps } from './hands.mjs';
import { menu } from './menu.mjs';
import { opening, between } from './phone.mjs';
import { count, over } from './counts.mjs';

const job = JSON.parse(process.argv[2]);
const { now, many, few, none } = job.sites;
const say = (o) => console.log(JSON.stringify(o));
const LAYOUT = ['cut off', 'overlap', 'sideways'];
process.on('SIGTERM', () => process.exit(143)); // stopped means stopped, not a dead browser to start again

// Only a few pictures are drawn at each stop, so something may still be on its way. What is wrong has to be wrong a second time, later on.
async function sure(page, u, look) {
  const first = await look();
  if (!first.length) return first;
  await page
    .evaluate(async (u) => {
      const y = scrollY;
      await window.photograph?.(u, 40);
      if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' });
    }, u)
    .catch(() => {});
  await calm(page, 700);
  const plain = ([kind, what]) => kind + what.replace(/[\d.]+/g, '');
  const again = new Set((await look()).map(plain));
  return first.filter((f) => again.has(plain(f)));
}

// A round is one visit. Each gets: name, fault(kind, what, where), the browser, and an empty page for pictures.
const rounds = {
  // Look between the stops on the ordinary, running page. ?u= freezes some worlds at one stop.
  async phone({ name, fault, b }) {
    await visit(
      b,
      `${now}/remix/worlds/${name}/`,
      { size: 'phone', holdScripts: 4000, beforeScripts: (page) => opening(page, job.copy, fault) },
      fault,
      async (page) => {
        await page.waitForLoadState('load', { timeout: 60000 });
        await page.waitForFunction((s) => new RegExp(s).test(document.documentElement.className), UP.source, {
          timeout: 60000,
        });
        const at = await opened(page);
        if (at === null) fault('loader', 'the page never opened, so nobody could scroll it');
        else say({ world: name, opened: Math.round(at) });
        await between(page, job.copy, fault);
      },
    );
  },
  async touch({ name, fault, b }) {
    await visit(b, held(now, name), { size: 'phone' }, fault, async (page) => {
      if (!(await ready(page))) return fault('start', 'the world did not start within two minutes');
      const session = await page.context().newCDPSession(page);
      await stops(page, async (u) => {
        const where = `phone, stop ${u + 1}`;
        for (const message of await page.evaluate(menu)) fault('menu', message, where);
        for (const what of await page.evaluate(taps)) fault('taps', what, where);
        const blocked = await swipes(page, session);
        if (blocked.length) fault('swipe', `cannot scroll from ${blocked.join(', ')}`, where);
      });
      // A palette can take over the whole surface after a tap. A swipe must still work then.
      const tools = page.locator('button[role="radio"]:visible');
      for (const tool of await tools.all()) {
        await tool.evaluate((e) => e.click());
        const blocked = await swipes(page, session);
        if (blocked.length) {
          fault(
            'swipe',
            'cannot scroll after choosing “' + (await tool.getAttribute('aria-label')) + '”',
            'phone',
          );
          break;
        }
      }
    });
  },
  // every stop, with today's words, at one size
  async stops({ name, fault, b, desk }, size, only) {
    await visit(b, held(now, name), { size }, fault, async (page) => {
      if (!(await ready(page))) fault('start', 'the world did not start within two minutes');
      if (!only) await names(page, fault);
      if (!only) {
        await calm(page, 500);
        const lost = await page.evaluate(hidden);
        if (lost) fault('scene', lost, size);
      }
      await stops(page, async (u) => {
        // on the small screens the words are longer than the window: what a button in the corner covers there can be scrolled clear of it
        const passing = / phone/.test(size);
        const save = process.env.WORLDS_SHOTS;
        const path = !only && save ? join(save, name + '-' + size + '-' + u + '.png') : undefined;
        // The full phone run checks the row on its touch visit.
        if (!only && (size === 'desktop' || job.quick || (job.rounds && !job.rounds.includes('touch')))) {
          for (const message of await page.evaluate(menu)) fault('menu', message, size + ', stop ' + (u + 1));
        }
        if (size === 'phone' && job.quick) {
          for (const what of await page.evaluate(taps)) fault('taps', what, 'phone, stop ' + (u + 1));
        }
        for (const [kind, what] of await sure(page, u, () =>
          read(page, { desk: only ? null : desk, only, passing, path }),
        ))
          fault(kind, what, `${size}, stop ${u + 1}`);
      });
    });
  },
  // twelve posts, six talks, six apps and other words
  async lists({ name, fault, b }, size) {
    await visit(b, held(many, name), { size }, fault, async (page) => {
      if (!(await ready(page))) fault('start', 'with long lists the world did not start within two minutes');
      await stops(page, async (u) => {
        // a phone's bar at the foot covers what is still on its way up
        for (const [kind, what] of await sure(page, u, () =>
          read(page, { only: LAYOUT, passing: size === 'phone' }),
        ))
          fault(kind, what, `long lists, ${size}, stop ${u + 1}`);
      });
    });
  },
  // the page as plain words: no script, no 3D, or somebody who asked for less movement
  async plain({ name, fault, b, desk }, what, how) {
    await visit(b, `${now}/remix/worlds/${name}/`, how, fault, async (page) => {
      await page.waitForTimeout(1500);
      await screens(page, async (i) => {
        for (const [kind, line] of await read(page, { desk, passing: i > 0 || 'foot' }))
          fault(kind, line, `${what}, screen ${i + 1}`);
      });
      // a world that runs without a graphics card all the same has its words at their stops
      const up = await page.evaluate(
        (s) => new RegExp(s).test(document.documentElement.className),
        UP.source,
      );
      if (up) return;
      // .live: a part that can only be used with the script, so it is right to leave it out here
      const hidden = await page.evaluate(() => {
        const shows = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
        // a link to another part of this page may say "play it again", and there is nothing to play here
        const all = [
          ...document.querySelectorAll('main h1, main h2, main h3, main a[href]:not([href^="#"])'),
        ];
        // on a phone the menu may leave out what stands further down as well
        const seen = new Set(all.filter(shows).map((e) => e.textContent.trim()));
        return all
          .filter((e) => !e.closest('.app, .vh, .live') && !shows(e) && !seen.has(e.textContent.trim()))
          .map((e) => e.textContent.trim().slice(0, 40));
      });
      if (hidden.length)
        fault('without', `${what}, these can't be seen: ${[...new Set(hidden)].slice(0, 5).join(', ')}`);
    });
  },
  async still({ name, fault, b }) {
    await visit(b, held(now, name), { still: true }, fault, async (page) => {
      if (!(await ready(page)))
        fault('start', 'with less movement the world did not start within two minutes');
    });
  },
  async keyboard({ name, fault, b }) {
    await visit(b, `${now}/remix/worlds/${name}/`, {}, fault, async (page) => {
      await page
        .waitForFunction(() => document.documentElement.className.match(/\b(lit|ready|flat|still)\b/), null, {
          timeout: 60000,
        })
        .catch(() => {});
      await opened(page);
      await page.waitForTimeout(800);
      await keyboard(page, fault);
    });
  },
  // every button, and the apps in turn, with one set of words
  async hands({ name, fault, b }, words, site) {
    await visit(
      b,
      held(site, name, 0, 4),
      {},
      (kind, what) => fault(kind, what, words),
      async (page) => {
        if (!(await ready(page))) return fault('start', 'the world did not start within two minutes', words);
        // the apps first: a button can leave the page somewhere else
        if (words !== 'without apps') await apps(page, (kind, what) => fault(kind, what, words));
        await buttons(page, (kind, what) => fault(kind, what, words));
      },
    );
  },
  // what it asks of a weak phone, for a world that says it runs on one
  async counts({ name, fault, b }) {
    const c = await count(b, `${now}/remix/worlds/${name}/`, job.limits);
    for (const what of over(c, job.limits, job.still.includes(name))) fault('light', what, 'a weak phone');
  },
  // the blog, a post and the page for a wrong address, in this world's clothes
  async inside({ name, fault, b, desk }, size) {
    for (const [what, path] of [
      ['blog', '/remix/blog/'],
      ['post', job.post],
      ['wrong address', '/remix/404.html'],
    ]) {
      const quiet = (kind, line) =>
        what !== 'post' || !/other sites|console|missing file/.test(kind)
          ? fault(kind, line, `${what}, ${size}`)
          : 0;
      await visit(b, `${many}${path}?look=${name}`, { size }, quiet, async (page) => {
        await page.waitForTimeout(1200);
        await screens(
          page,
          async (i) => {
            for (const [kind, line] of await read(page, { desk, passing: i > 0 || 'foot' }))
              quiet(kind, line);
          },
          2,
        );
      });
    }
  },
};

// the pages that belong to no world
async function shared(b, desk) {
  const start = Date.now();
  for (const [path, size] of ['/remix/plain/', '/remix/worlds/', '/remix/about/'].flatMap((p) => [
    [p, 'desktop'],
    [p, 'phone'],
  ])) {
    const fault = (kind, what) => say({ world: 'site', kind, where: `${path}, ${size}`, what });
    await visit(b, now + path, { size }, fault, async (page) => {
      await page.waitForTimeout(800);
      if (size === 'desktop') await names(page, fault);
      await screens(page, async (i) => {
        for (const [kind, what] of await read(page, { desk, passing: i > 0 || 'foot' })) fault(kind, what);
      });
    });
  }
  say({ world: 'site', done: true, seconds: Math.round((Date.now() - start) / 1000) });
}

function plan(quick, light) {
  const first = [
    ['stops', 'desktop'],
    ['stops', 'phone'],
  ];
  if (quick) return first;
  return [
    ...first,
    ['phone'],
    ['touch'],
    ...Object.keys(SIZES)
      .filter((s) => s !== 'desktop' && s !== 'phone')
      .map((s) => ['stops', s, LAYOUT]),
    ['lists', 'desktop'],
    ['lists', 'phone'],
    ['plain', 'without a script', { script: false }],
    ['plain', 'without a script on a phone', { script: false, size: 'phone' }],
    ['plain', 'without 3D', { flat: true }],
    ['still'],
    ['keyboard'],
    ['hands', 'today’s words', now],
    ['hands', 'other words', many],
    ['hands', 'one of everything', few],
    ['hands', 'without apps', none],
    ['inside', 'desktop'],
    ['inside', 'phone'],
    ...(light ? [['counts']] : []),
  ];
}

// One browser, and an empty page in it for looking at pictures. It is started again when it dies.
async function start() {
  const b = await browser();
  return { b, desk: await b.newPage() };
}

// closes a browser, but doesn't wait for one that no longer answers
const shut = (b) => Promise.race([b.close(), new Promise((r) => setTimeout(r, 8000))]).catch(() => {});

async function renew(with_) {
  await shut(with_.at.b);
  with_.at = await start();
}

// Runs one round. When the browser dies in the middle, once more in a new one.
async function round(with_, what, name, fault, how) {
  try {
    await rounds[what]({ name, fault, ...with_.at }, ...how);
  } catch (e) {
    if (!GONE.test(e.message)) throw e;
    await renew(with_);
    await rounds[what]({ name, fault, ...with_.at }, ...how);
  }
}

async function world(name, with_) {
  const seen = new Set();
  const began = Date.now();
  for (const [what, ...how] of plan(job.quick, job.light?.includes(name))) {
    if (job.rounds && !job.rounds.includes(what)) continue;
    const fault = (kind, says, where = [what, how[0]].filter((x) => typeof x === 'string').join(', ')) => {
      if (seen.has(kind + says)) return; // said once, at the first place it shows
      seen.add(kind + says);
      const warning = ['words', 'taps', 'swipe', 'first paint'].includes(kind);
      say({ world: name, kind, where, what: says, warning });
    };
    const t = Date.now();
    await round(with_, what, name, fault, how);
    if (job.slow)
      say({ world: name, took: `${what} ${how[0] ?? ''}`, s: Math.round((Date.now() - t) / 1000) });
    // every other round would wait those two minutes too
    if ([...seen].some((s) => s.startsWith('start') && s.includes('did not start'))) break;
  }
  say({ world: name, done: true, seconds: Math.round((Date.now() - began) / 1000) });
}

// Each worker has a browser of its own, so that one that dies takes nothing else with it.
const left = [...job.names];
async function worker(first) {
  const with_ = { at: await start() };
  if (first && job.shared) await shared(with_.at.b, with_.at.desk);
  for (let name; (name = left.shift());) {
    try {
      await world(name, with_);
    } catch (e) {
      say({ world: name, broke: e.message.split('\n')[0].slice(0, 160) });
      await renew(with_);
    }
  }
  await shut(with_.at.b);
}

await Promise.all(Array.from({ length: job.atOnce || 1 }, (_, i) => worker(!i)));
process.exit(); // whatever a dead browser left behind doesn't keep this open
