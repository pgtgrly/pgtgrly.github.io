/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Six printed plates. Each one is plain and still; whatever else you see, you brought with you.
import { bookmark } from './reader.js';
import { pageTurns } from './page-turns.js';
import { plates, run, wake, pinned, still } from './unseen/bench.js';
import { name } from './unseen/name.js';
import { apps } from './apps.js';
import { bomb } from './unseen/bomb.js';
import { greys } from './unseen/greys.js';
import { wheels } from './unseen/wheels.js';
import { grid } from './unseen/grid.js';
import { colour } from './unseen/colour.js';
import words from './words.js';
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  title = document.title,
  q = new URLSearchParams(location.search);
const restore = bookmark();
root.classList.add('deep');
const all = {
    name: name($('.intro')),
    bomb: bomb($('.studio')),
    greys: greys($('.work'), words.project),
    wheels: wheels($('.talks')),
    grid: grid($('.writing')),
    colour: colour($('.links')),
  },
  stops = $$('.stop'),
  N = stops.length;
const turns = pageTurns();
const lay = () => {
  plates.forEach((p) => p.fit());
  turns.fit();
};
lay();
root.classList.add('lit');
let w = innerWidth,
  h = innerHeight,
  timer;
const again = () => {
  clearTimeout(timer);
  timer = setTimeout(lay, 100);
};
addEventListener('resize', () => {
  if (innerWidth === w && Math.abs(innerHeight - h) < 130 && matchMedia('(pointer: coarse)').matches) return;
  w = innerWidth;
  h = innerHeight;
  again();
});
document.fonts?.ready.then(lay);
const watch = new ResizeObserver(again);
stops.forEach((s) => watch.observe(s));
const press = (b, on) => {
  b.setAttribute('aria-pressed', on);
  b.dataset.was ||= b.textContent;
  b.textContent = on ? 'Put it back' : b.dataset.was;
  all[b.dataset.prove].prove(on);
};
// If someone explicitly restores an illusion, reflect that in the main switch.
const calm = $('[data-calm]');
const stopped = () => calm.getAttribute('aria-pressed') === 'true';
const tricks = (off) => {
  calm.setAttribute('aria-pressed', off);
  calm.textContent = off ? 'Restore the tricks' : 'Stop the tricks';
};
for (const b of $$('[data-prove]'))
  b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (!on && ['wheels', 'grid'].includes(b.dataset.prove)) tricks(false);
    press(b, on);
  };
$('[data-light]').onclick = () => {
  if (!still) tricks(false);
  all.bomb.light();
};
$('[data-stare]').onclick = () => {
  tricks(false);
  all.colour.stare();
};
const setCalm = (off) => {
  tricks(off);
  if (off) {
    all.bomb.stop();
    all.colour.stop();
  }
  for (const n of ['wheels', 'grid']) press($(`[data-prove=${n}]`), off);
};
calm.onclick = () => setCalm(!stopped());
// Do not show the movement illusions by default to someone who asked for stillness.
if (still) setCalm(true);
restore();
apps.onFrame(({ app, d }) => all.bomb.change(app, d, stopped()));
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    if (!s) return;
    e.preventDefault();
    scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });
const show = (u) => {
  const i = Math.min(N - 2, Math.floor(u)),
    y = stops[i].offsetTop + (stops[i + 1].offsetTop - stops[i].offsetTop) * (u - i);
  scrollTo({ top: y, behavior: 'instant' });
};
window.world = { run };
window.photograph = (u, warm = 0) => {
  show(u);
  return run(warm);
};
if (pinned) {
  show(+q.get('u') || 0);
  run(+(q.get('warm') || 80));
}
if (pinned || still) document.title = title + ' ready';
wake();
