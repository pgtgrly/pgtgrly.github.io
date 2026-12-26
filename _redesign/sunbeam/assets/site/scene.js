/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the places together and wires the page to them: the apps, the fuse, the posts, the planets, and the next throw.
import { stage } from './stage.js';
import { loaded } from './faces.js';
import { tiles } from './words.js';
import { apps } from './apps.js';
import { Sun } from './sun.js';
import { Space } from './space.js';
import { Leaf } from './leaf.js';
import { Mind } from './mind.js';
import { Edge } from './edge.js';
import { WAYS, WIDE } from './ways.js';

const REWIND = 4600; // milliseconds from the edge of everything back to the Sun
const noise = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));

await loaded; // the crates have letters on them
const places = {
    sun: new Sun(),
    space: new Space(),
    leaf: new Leaf(apps.app, tiles),
    mind: new Mind(),
    edge: new Edge(),
  },
  world = stage({ places, ways: WAYS, wide: WIDE });

/* ---- the works ---- */
apps.on(({ app, was }) => world.act(() => places.leaf.show(app, was)));
document.querySelector('[data-bang]').addEventListener('click', () => world.act(() => places.leaf.bang()));

/* ---- a post wakes the cell it hangs on, a talk gets its applause ---- */
const heed = (list, what) =>
  document.querySelectorAll(list).forEach((li, i) => {
    for (const kind of ['pointerenter', 'focusin']) li.addEventListener(kind, () => world.act(() => what(i)));
  });
heed('.posts-here li', (i) => places.mind.call(i));
heed('.talks li', (i) => {
  places.space.cheer(i);
  noise('clap');
});

/* ---- another one: he throws, and the whole way runs backwards ---- */
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('[data-throw]').addEventListener('click', () => {
  world.act(() => places.edge.throw());
  if (still.matches) return scrollTo({ top: 0, behavior: 'instant' });
  let on = true;
  const stop = () => (on = false),
    kinds = ['wheel', 'touchstart', 'keydown'];
  kinds.forEach((k) => addEventListener(k, stop, { once: true, passive: true }));
  setTimeout(() => {
    const high = scrollY,
      began = performance.now();
    const back = (t) => {
      const k = Math.min(1, (t - began) / REWIND),
        soft = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      if (!on) return;
      scrollTo({ top: high * (1 - soft), behavior: 'instant' });
      if (k < 1) return requestAnimationFrame(back);
      kinds.forEach((x) => removeEventListener(x, stop));
      places.sun.again();
    };
    requestAnimationFrame(back);
  }, 1100);
});
