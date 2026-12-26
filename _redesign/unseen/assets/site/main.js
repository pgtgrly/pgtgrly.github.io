/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Six printed plates. Each one is plain and still; whatever else you see, you brought with you.
import { plates, run, wake, pinned, still } from './unseen/bench.js';
import { name } from './unseen/name.js';
import { bomb } from './unseen/bomb.js';
import { greys } from './unseen/greys.js';
import { wheels } from './unseen/wheels.js';
import { grid } from './unseen/grid.js';
import { colour } from './unseen/colour.js';
import words, { tiles } from './words.js';
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  title = document.title,
  q = new URLSearchParams(location.search);
root.classList.add('deep');
const all = {
    name: name($('.intro')),
    bomb: bomb($('.studio'), tiles),
    greys: greys($('.work'), words.project),
    wheels: wheels($('.talks')),
    grid: grid($('.writing')),
    colour: colour($('.links')),
  },
  stops = $$('.stop'),
  N = stops.length;
const lay = () => plates.forEach((p) => p.fit());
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
new ResizeObserver((e) => {
  if (
    e.some((r) => {
      const p = plates.find((p) => p.section === r.target);
      return p && (Math.abs(p.w - r.target.clientWidth) > 1 || Math.abs(p.h - r.target.clientHeight) > 1);
    })
  )
    again();
}).observe(document.body);
const watch = new ResizeObserver(again);
stops.forEach((s) => watch.observe(s));
const press = (b, on) => {
  b.setAttribute('aria-pressed', on);
  b.dataset.was ||= b.textContent;
  b.textContent = on ? 'Put it back' : b.dataset.was;
  all[b.dataset.prove].prove(on);
};
for (const b of $$('[data-prove]')) b.onclick = () => press(b, b.getAttribute('aria-pressed') !== 'true');
$('[data-light]').onclick = () => all.bomb.light();
$('[data-stare]').onclick = () => all.colour.stare();
$('[data-calm]').onclick = (e) => {
  const b = e.currentTarget,
    on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  if (on) all.bomb.stop();
  for (const n of ['wheels', 'grid']) press($(`[data-prove=${n}]`), on);
};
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
