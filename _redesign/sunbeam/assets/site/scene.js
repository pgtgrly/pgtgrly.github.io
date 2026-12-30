/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the places together and wires the page to them: the apps, the lever, the posts, the planets, and the next throw.
import { stage } from './stage.js';
import { loaded } from './faces.js';
import { apps } from './apps.js';
import { Sun } from './sun.js';
import { Space } from './space.js';
import { Leaf } from './leaf.js';
import { Mind } from './mind.js';
import { Edge } from './edge.js';
import { WAYS, WIDE } from './ways.js';

const THROWN = 700, // ms until the ball has left his hand
  REWIND = 3300, // from the edge of everything back into the Sun
  AHEAD = 850, // before it gets there, the first atom is hit again
  HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
const noise = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));

await loaded; // the crates have letters on them
const places = {
  sun: new Sun(),
  space: new Space(),
  leaf: new Leaf(apps.app),
  mind: new Mind(),
  edge: new Edge(),
};
let world;

/* ---- the works ---- */
const lever = document.querySelector('[data-bang]');
// The selector can turn while the lamp programs are still linking.
function select({ app }) {
  if (places.leaf.app === app) return;
  places.leaf.show(app);
  if (world?.still) world.run(1);
}
apps.onFrame(select);
world = await stage({ places, ways: WAYS, wide: WIDE });
select(apps);
lever?.addEventListener('click', () => world.act(() => places.leaf.pull()));

/* ---- a post wakes the cell it hangs on, a talk gets its applause ---- */
const heed = (list, what, over) =>
  document.querySelectorAll(list).forEach((li, i) => {
    li.addEventListener('click', () => world.act(() => what(i)));
    if (over) li.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && what(i));
  });
heed('.posts-here li', (i) => places.mind.call(i), true);
heed('.talks li', (i) => {
  places.space.cheer(i);
  noise('clap');
});

/* ---- another one: he throws, and the whole way runs backwards ---- */
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('[data-throw]').addEventListener('click', () => {
  world.act(() => places.edge.throw());
  if (still.matches) return scrollTo({ top: 0, behavior: 'instant' });
  // Long enough to see him throw. Whoever touches the page has it back at once, and whoever has already set off keeps it.
  const from = scrollY;
  let on = true,
    lit = false;
  const stop = () => (on = false);
  HANDS.forEach((k) => addEventListener(k, stop, { once: true, passive: true }));
  setTimeout(() => {
    const began = performance.now();
    const back = (t) => {
      const past = Math.max(0, t - began),
        k = Math.min(1, past / REWIND),
        soft = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      if (!on) return;
      scrollTo({ top: from * (1 - soft), behavior: 'instant' });
      if (!lit && past > REWIND - AHEAD) {
        lit = true;
        places.sun.relight();
      }
      if (k < 1) return requestAnimationFrame(back);
      HANDS.forEach((x) => removeEventListener(x, stop));
    };
    if (on && Math.abs(scrollY - from) < 2) requestAnimationFrame(back);
  }, THROWN);
});
