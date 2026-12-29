/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Exercise the real selector and its material helpers without starting a 3D renderer.
// Run with node _redesign/_tools/browser/selector.mjs. All requests stay in Playwright.
import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { browser } from './open.mjs';

const origin = 'https://studio.invalid/';
const b = await browser();
try {
  const p = await b.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const faults = [];
  p.on('pageerror', (e) => faults.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') faults.push(m.text());
  });
  const files = new Map();
  for (const file of [
    'apps.js',
    'words.js',
    'speller.js',
    'marks.js',
    'changes.js',
    'reader.js',
    'base.css',
  ]) {
    files.set(file, await readFile(new URL('../../_base/assets/site/' + file, import.meta.url), 'utf8'));
  }
  await p.route('**/*', async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name)
      return files.has(name)
        ? route.fulfill({
            contentType: name.endsWith('.css') ? 'text/css' : 'text/javascript',
            body: files.get(name),
          })
        : route.fulfill({ status: 204 });
    await route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><link rel="stylesheet" href="base.css"><body></body>',
    });
  });

  async function start(count, reload = false, gap = 0) {
    if (reload) await p.reload();
    else await p.goto(origin);
    return p.evaluate(
      async ([n, gap]) => {
        document.documentElement.dataset.look = 'example';
        document.documentElement.classList.add('js');
        const list = Array.from({ length: n }, (_, i) => ({ name: 'App ' + i, slug: 'app-' + i }));
        if (list[1]) Object.assign(list[1], { spell: ['IN', 'INK'], guest: 'bird' });
        const words = document.createElement('script');
        words.type = 'application/json';
        words.id = 'site-words';
        words.textContent = JSON.stringify({ studio: { apps: list } });
        document.body.append(words);
        const { moves } = await import('./changes.js');
        for (const move of n > 1 ? Object.keys(moves) : n ? ['slide'] : []) {
          const box = document.createElement('section');
          box.className = 'apps';
          box.dataset.apps = move;
          const row = document.createElement('div');
          row.className = 'apps-row';
          const nav = document.createElement('div');
          nav.className = 'apps-nav';
          box.append(row, nav);
          const button = (kind, i) => {
            const b = document.createElement('button');
            b.setAttribute('data-' + kind, i);
            if (kind === 'app') b.className = 'dot';
            b.textContent = i;
            nav.append(b);
          };
          button('step', -1);
          for (const [i, item] of list.entries()) {
            const card = document.createElement('div');
            card.className = 'app';
            card.innerHTML =
              '<h3>' + item.name + '</h3><p>A line for ' + i + '.</p><a href="#' + i + '">See ' + i + '</a>';
            row.append(card);
            button('app', i);
          }
          button('step', 1);
          if (gap) {
            if (!document.querySelector('.apps')) {
              box.style.marginTop = gap + 'px';
              box.style.marginBottom = gap + 'px';
            } else box.hidden = true;
          }
          document.body.append(box);
        }
        document.body.insertAdjacentHTML('beforeend', '<p data-featured>First</p><p data-speller>Spell</p>');
        window.actions = [];
        document.addEventListener('app-shown', (e) => window.actions.push(e.detail.slug));
        window.pick = (await import('./apps.js')).apps;
        window.consistent = () =>
          [...document.querySelectorAll('.apps')].every((box) => {
            const cards = [...box.querySelectorAll('.app')];
            const active = cards[window.pick.at];
            const dots = box.querySelectorAll('[data-app]');
            return (
              !box.querySelector('[data-going], [aria-busy], [aria-hidden]') &&
              cards.every(
                (el, i) =>
                  el.textContent === 'App ' + i + 'A line for ' + i + '.See ' + i &&
                  el.inert === (el !== active) &&
                  el.hasAttribute('data-on') === (el === active) &&
                  dots[i].hasAttribute('aria-current') === (el === active) &&
                  (getComputedStyle(el).visibility === 'visible') === (el === active),
              ) &&
              active.querySelector('a').hash === '#' + window.pick.at &&
              Number(getComputedStyle(active).opacity) === 1
            );
          });
        return document.querySelectorAll('.apps').length;
      },
      [count, gap],
    );
  }

  for (const n of [0, 1]) {
    await start(n);
    assert.equal(
      await p.evaluate(async () => {
        await window.pick.prev();
        await window.pick.next();
        const tray = await import('./speller.js');
        return (
          window.pick.at === 0 &&
          !document.querySelector('.one-by-one') &&
          !tray.game &&
          !tray.guest &&
          tray.after === '' &&
          tray.tiles.length === 0 &&
          getComputedStyle(document.querySelector('[data-speller]')).visibility === 'hidden'
        );
      }),
      true,
    );
  }
  const styles = await start(4);
  assert.ok(styles > 20);
  assert.equal(await p.evaluate(() => window.consistent()), true);
  // A card sliding over the lower edge must never swallow a second tap.
  assert.equal(
    await p.evaluate(() => {
      const arrow = document.querySelector('[data-step="1"]');
      const card = document.querySelector('.app[data-on]');
      const r = arrow.getBoundingClientRect();
      const x = r.x + r.width / 2;
      const y = r.y + r.height / 2;
      card.style.transform = 'translateY(' + (y - card.getBoundingClientRect().y - 2) + 'px)';
      const hit = arrow.contains(document.elementFromPoint(x, y));
      card.style.removeProperty('transform');
      return hit;
    }),
    true,
  );
  await p.locator('[data-step="-1"]').first().tap();
  await p.waitForFunction(() => window.pick.at === 3 && window.consistent());
  await p.locator('[data-step="1"]').first().press('Enter');
  await p.waitForFunction(() => window.pick.at === 0 && window.consistent());
  await p.locator('[data-app="2"]').first().press('Space');
  await p.waitForFunction(() => window.pick.at === 2 && window.consistent());

  // Interrupt a text effect while it is replacing individual letters. No stale
  // frame may write back into the live row after the next turn.
  const cycles = await p.evaluate(async () => {
    const { pick } = window;
    const pause = (ms) => new Promise((done) => setTimeout(done, ms));
    const visits = [];
    const off = pick.onFrame(({ app, was }) => visits.push([app.name, was.name]));
    await Promise.all([pick.next(), pick.next(), pick.next()]);
    await pause(50);
    off();
    const work = [pick.next()];
    await pause(140);
    for (let i = 0; i < 25; i++) work.push(i % 4 ? pick.next() : pick.prev());
    await Promise.all(work);
    await pause(500);
    return { visits, settled: window.consistent(), animations: document.getAnimations().length };
  });
  assert.deepEqual(cycles, { visits: [['App 1', 'App 2']], settled: true, animations: 0 });

  // Simulate a renderer failing to produce another frame mid-switch.
  // Even the letter-by-letter styles must restore the exact accessible name.
  assert.equal(
    await p.evaluate(async () => {
      const frame = window.requestAnimationFrame;
      const animate = Element.prototype.animate;
      let timer;
      try {
        window.requestAnimationFrame = () => 0;
        Element.prototype.animate = function (...args) {
          const animation = animate.apply(this, args);
          animation.pause();
          return animation;
        };
        await Promise.race([
          window.pick.next(),
          new Promise((resolve) => {
            timer = setTimeout(resolve, 2000);
          }),
        ]);
        return window.consistent() && !document.getAnimations().length;
      } finally {
        clearTimeout(timer);
        window.requestAnimationFrame = frame;
        Element.prototype.animate = animate;
      }
    }),
    true,
  );

  // A pending frame is cancelled on unsubscribe. Reduced motion updates in the input task.
  await p.emulateMedia({ reducedMotion: 'reduce' });
  // The browser may apply an emulated preference on its next refresh.
  await p.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  await p.evaluate(() => new Promise(requestAnimationFrame));
  assert.equal(
    await p.evaluate(async () => {
      const { pick } = window;
      let called = false;
      const off = pick.onFrame(() => (called = true));
      const next = pick.next();
      const immediate = window.consistent();
      off();
      await next;
      await new Promise(requestAnimationFrame);
      return !called && immediate && window.consistent();
    }),
    true,
  );

  // The physical tiles, mascot and actions belong to the word game even if
  // the featured app has no letters. Both actions follow their own card.
  assert.deepEqual(
    await p.evaluate(async () => {
      const tray = await import('./speller.js');
      const words = await import('./words.js');
      const shown = (key) =>
        getComputedStyle(document.querySelector('[data-' + key + ']')).visibility === 'visible';
      const states = [];
      for (const i of [0, 1, 2, 0]) {
        await window.pick.go(i);
        const early = document.documentElement.classList;
        early.remove('js');
        const plain = [shown('featured'), shown('speller')];
        early.add('js');
        const live = [shown('featured'), shown('speller')];
        if (plain.some((v, j) => v !== live[j])) throw Error('Wrong hint during startup for app ' + i);
        states.push(live);
      }
      return [
        words.tiles.length,
        tray.game === words.list[1],
        tray.guest,
        tray.before,
        tray.read(tray.mixed(0)),
        tray.tiles.map((x) => x.late),
        [0, 1, 2, 3].map(tray.mixed).every((order) => new Set(order).size === 3),
        states,
        window.consistent(),
      ];
    }),
    [
      0,
      true,
      'bird',
      'IN',
      'INK',
      [false, false, true],
      true,
      [
        [true, false],
        [false, true],
        [false, false],
        [true, false],
      ],
      true,
    ],
  );
  // Apps without artwork should still have a picture of their own.
  // Keep it when their order or translated display names change.
  assert.equal(
    await p.evaluate(async () => {
      const { loops, dots, outline } = await import('./marks.js');
      const list = Array.from({ length: 12 }, (_, i) => ({ slug: 'sample-' + i }));
      const paths = list.map(outline);
      const mark = 'M10 10H90V90H10Z';
      return (
        new Set(paths).size === list.length &&
        outline({ ...list[0], mark }) === mark &&
        list.every(
          (app, i) =>
            paths[i] === outline({ ...app, name: 'Translated' }) &&
            dots(app, 240).length === 240 &&
            loops(app)
              .flat()
              .every(([x, y]) => Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5),
        )
      );
    }),
    true,
  );
  // Compare the first visit to a curved mark with the browser's own SVG.
  // Include both sweeps, holes, a quadratic and commands left to SVG.
  assert.equal(
    await p.evaluate(async () => {
      const { loops } = await import('./marks.js');
      const paths = [
        'M5 47Q5 20 36 20H71V80H33Q5 80 5 47ZM28 48L47 69L61 42Z',
        'M8 31A38 38 0 1 0 53 40L39 27A26 26 0 1 1 18 28Z',
        'M74 16A8 8 0 1 0 74 32A8 8 0 1 0 74 16Z',
        'M8 34A14 37 53 0 1 53 40C6 12 25 38 8 34Z',
        'M90 10q-37 2 -28 57Z',
      ];
      return paths.every((mark) => {
        const step = 1.45,
          rings = loops({ mark }, step);
        const parts = mark.split(/(?=M)/);
        return (
          rings.length === parts.length &&
          parts.every((d, i) => {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            const length = path.getTotalLength();
            const n = Math.max(3, Math.round(length / step));
            return (
              rings[i].length === n &&
              rings[i].every(([x, y], j) => {
                const p = path.getPointAtLength((j / n) * length);
                return Math.hypot(100 * x + 50 - p.x, 50 - 100 * y - p.y) < 0.05;
              })
            );
          })
        );
      });
    }),
    true,
    'Keep the sampled outlines within half a pixel at 1,000 px',
  );
  // A long resize history can evict an outline, but it must produce exactly the
  // same distribution when requested again, including holes in the artwork.
  assert.equal(
    await p.evaluate(async () => {
      const { dots, loops } = await import('./marks.js');
      const app = { mark: 'M2 2H98V98H2ZM25 25H75V75H25Z' };
      const original = dots(app, 1024);
      for (let i = 0; i < 60; i++) dots(app, 700 + i);
      return (
        original.length === 1024 &&
        original.every(([x, y]) => Math.abs(x) >= 0.25 || Math.abs(y) >= 0.25) &&
        JSON.stringify(original) === JSON.stringify(dots(app, 1024)) &&
        loops(app).length === 2
      );
    }),
    true,
  );
  // The selector works before the scene is ready. If a short plain
  // studio grows around it, the arrow and its link should stay together.
  await p.setViewportSize({ width: 568, height: 320 });
  for (const keyboard of [false, true]) {
    await start(3);
    assert.deepEqual(
      await p.evaluate(async (focus) => {
        const { afterTurn, bookmark, readingApp } = await import('./reader.js');
        const box = document.querySelector('.apps');
        document.documentElement.style.overflowAnchor = 'none';
        box.style.marginTop = '1200px';
        const next = box.querySelector('[data-step="1"]');
        box.scrollIntoView({ block: 'center' });
        await window.pick.next();
        if (focus) {
          await window.pick.prev();
          next.focus();
        }
        const restore = bookmark('.apps');
        box.style.paddingTop = '1370px';
        restore();
        const visible = (el) => {
          const r = el.getBoundingClientRect();
          return r.top >= 7 && r.bottom <= innerHeight - 7;
        };
        const reached = [visible(next), visible(box.querySelector('.app[data-on] a'))];
        bookmark('.apps')((i, section, control) => {
          reached.push(i === 0 && section === box && control === next);
        });
        const safe = bookmark('.apps', (control) => ({
          bottom: innerHeight - 90,
          group: control.closest('.apps-nav'),
        }));
        box.style.paddingTop = '1600px';
        safe();
        reached.push(next.getBoundingClientRect().bottom <= innerHeight - 89);
        const again = bookmark('.apps');
        dispatchEvent(new Event('wheel'));
        const y = scrollY;
        box.style.paddingTop = '1840px';
        again();
        reached.push(scrollY === y);
        // The phone has turned. A selected app can now sit below the
        // viewport before layout settles. Only its own section may move.
        reached.push(!readingApp(), readingApp(false) === next);
        const wrong = document.querySelector('.apps + .apps');
        reached.push(!focus || afterTurn(y, wrong) === y);
        scrollTo({ top: afterTurn(y, box), behavior: 'instant' });
        reached.push(visible(next), visible(box.querySelector('.app[data-on] a')));
        const turn = afterTurn(y, box, undefined, () => ({ bottom: innerHeight - 90 }));
        scrollTo({ top: turn, behavior: 'instant' });
        reached.push(next.getBoundingClientRect().bottom <= innerHeight - 89);
        box.style.position = 'fixed';
        reached.push(afterTurn(y, box) === y);
        return reached;
      }, keyboard),
      Array(12).fill(true),
      'Keep an early choice in view while respecting a later scroll',
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  // A world restart restores the art as well as the card and link. It
  // must never count as another visitor action or leak into a fresh visit.
  await start(4);
  const restart = () =>
    p.evaluate(async () => {
      await window.pick.go(2);
      document.dispatchEvent(new Event('world-restarting'));
    });
  await restart();
  await start(4, true);
  assert.deepEqual(
    await p.evaluate(async () => {
      const early = [window.pick.at, window.consistent(), window.pick.app.name];
      const painted = [];
      window.pick.onFrame(({ app }) => painted.push(app.name));
      document.documentElement.classList.add('lit');
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return [early, window.pick.at, window.consistent(), painted, window.actions];
    }),
    [[2, true, 'App 2'], 2, true, [], []],
    'The first frame and the plain selector agree without replaying the last tap.',
  );
  await start(4, true);
  assert.equal(await p.evaluate(() => window.pick.at), 0);
  await restart();
  await start(4, true);
  // The illustration can take far longer than a turn. Read the restored
  // card, advance from it, and make sure the late frame never rewinds it.
  assert.deepEqual(
    await p.evaluate(async () => {
      const painted = [];
      window.pick.onFrame(({ app }) => painted.push(app.name));
      const before = [window.pick.at, window.consistent()];
      document.querySelector('.apps-nav [data-step="1"]').click();
      const early = [window.pick.at, window.consistent()];
      document.documentElement.classList.add('lit');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return [before, early, window.pick.at, window.consistent(), painted, window.actions];
    }),
    [[2, true], [3, true], 3, true, ['App 3'], ['app-3']],
  );
  await restart();
  await start(2, true);
  assert.equal(
    await p.evaluate(async () => {
      document.documentElement.classList.add('lit');
      await new Promise(requestAnimationFrame);
      return window.pick.at;
    }),
    0,
  );
  await restart();
  await start(4);
  assert.equal(await p.evaluate(() => window.pick.at), 0);
  // Force the scroll offset and the active card out of sync across a reload.
  // A reader who can see Next at the restart should find it before any art.
  await start(4, false, 1600);
  await p.locator('.apps-nav [data-step="1"]').first().scrollIntoViewIfNeeded();
  await p.waitForFunction(() => window.pick.visibleArrow);
  await restart();
  await start(4, true, 2900);
  await p.waitForFunction(() => {
    const next = document.querySelector('.apps-nav [data-step="1"]');
    const r = next.getBoundingClientRect();
    return (
      window.pick.at === 2 &&
      r.top >= 0 &&
      r.bottom <= innerHeight &&
      next.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
    );
  });
  await p.locator('.apps-nav [data-step="1"]').first().tap();
  assert.deepEqual(await p.evaluate(() => [window.pick.at, window.actions]), [3, ['app-3']]);
  await start(4);
  // Windows high contrast can erase background fills. The active marker
  // must remain distinct from every empty one after a change of app.
  await p.addStyleTag({
    content: `
      .js .apps > .apps-nav > .dot::before {
        border: 0;
        opacity: 0;
        background: linear-gradient(red, blue);
      }
      .js .apps > .apps-nav > .dot[aria-current]::before {
        background: gold;
      }
    `,
  });
  let contrast = 0;
  for (const colorScheme of ['light', 'dark']) {
    await p.emulateMedia({ forcedColors: 'active', colorScheme });
    const active = await p.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => resolve(matchMedia('(forced-colors: active)').matches)),
        ),
    );
    if (!active) continue;
    contrast++;
    assert.equal(
      await p.evaluate(async () => {
        await window.pick.next();
        return [...document.querySelectorAll('.apps')].every((box) => {
          const current = box.querySelector('.dot[aria-current]');
          const marker = getComputedStyle(current, '::before');
          return (
            marker.opacity === '1' &&
            marker.backgroundImage === 'none' &&
            marker.borderTopWidth !== '0px' &&
            marker.backgroundColor === marker.borderTopColor &&
            [...box.querySelectorAll('.dot:not([aria-current])')].every((dot) => {
              const other = getComputedStyle(dot, '::before');
              return (
                other.opacity === '1' &&
                other.backgroundImage === 'none' &&
                other.backgroundColor !== marker.backgroundColor
              );
            })
          );
        });
      }),
      true,
      'The current app stays visible in ' + colorScheme + ' high contrast',
    );
  }
  if (b.browserType().name() === 'chromium') assert.equal(contrast, 2);
  assert.deepEqual(faults, []);
  console.log(
    'Selector passed in ' +
      styles +
      ' styles, with touch, keyboard, interruption, reduced motion, resize and restart. High-contrast modes tested: ' +
      contrast +
      '.',
  );
} finally {
  await b.close();
}
