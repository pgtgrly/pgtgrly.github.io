/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ordinary phone visit, once with a slow connection and then at places between the stops.
import { lines } from './text.mjs';
import { calm } from './open.mjs';

const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const strong = (l) => l.whole && l.px >= 13.5 && l.shows >= 0.98 && (l.painted || l.colour[3] >= 250);

export async function opening(page, copy, fault) {
  await page.waitForFunction(
    () => {
      const paint = performance.getEntriesByName('first-paint')[0];
      return paint && performance.now() - paint.startTime >= 1000;
    },
    null,
    // The opening can be a still page. Its clock does not depend on the
    // next animation frame, especially on a software renderer.
    { timeout: 10000, polling: 50 },
  );
  const visible = (await page.evaluate(lines)).filter(strong);
  const name = await page.evaluate(() => JSON.parse(document.getElementById('site-words').textContent).name);
  // Before the letters in the scene arrive a world may have made the name with CSS.
  const standIn = await page.evaluate(() =>
    [...document.querySelectorAll('.name-first [data-first]')]
      .filter((e) => {
        const b = e.getBoundingClientRect();
        return (
          e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          b.top >= 0 &&
          b.left >= 0 &&
          b.bottom <= innerHeight &&
          b.right <= innerWidth &&
          b.height > 10 &&
          getComputedStyle(e, '::before').content !== 'none'
        );
      })
      .map((e) => e.dataset.first)
      .join(' '),
  );
  const said = clean(visible.map((l) => l.says).join(' '));
  const missing = [];
  if (!said.includes(clean(name)) && clean(standIn) !== clean(name)) missing.push('name');
  if (!said.includes(clean(copy.bio.slice(0, 36)))) missing.push('first line');
  if (new Set(visible.map((l) => l.href).filter((s) => s && !/^\/remix\/(worlds|plain)\/$/.test(s))).size < 2)
    missing.push('menu');
  if (missing.length) fault('first paint', 'missing ' + missing.join(', '), 'phone, one second');
  if (!(await page.evaluate(() => document.documentElement.hasAttribute('data-loading'))))
    fault('loader', 'the page can be scrolled before its scripts are there', 'phone, one second');
}

export async function between(page, copy, fault) {
  const phrases = copy.lines.map(clean);
  const count = 12;
  let empty = 0;
  for (let i = 0; i < count; i++) {
    await page.evaluate(
      (p) => {
        const root = document.scrollingElement;
        scrollTo({ top: (root.scrollHeight - root.clientHeight) * p, behavior: 'instant' });
      },
      i / (count - 1),
    );
    await calm(page, 450);
    const seen = (await page.evaluate(lines)).some((l) => {
      if (!l.copy || !strong(l)) return false;
      const text = clean(l.says);
      return text.length >= 4 && phrases.some((p) => p.length >= 4 && (p.includes(text) || text.includes(p)));
    });
    empty = seen ? 0 : empty + 1;
    if (empty === 2) fault('words', `no whole line at samples ${i} and ${i + 1} of ${count}`, 'phone');
  }
}
