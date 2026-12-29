/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walk around the pond. Lettering and petals sit above the swimmers, shadows below.
import { evening } from './evening.js';
import { letters } from './letters.js';
import { fountain } from './bamboo.js';
import { ferry } from './ferry.js';
import { place, min } from './paintbox.js';
import { journey } from './journey.js';
import { garden } from './flowers.js';
import { pond } from './water.js';
import { school } from './fish.js';
import { blossom } from './blossom.js';

await Promise.allSettled([
  document.fonts.load('700 120px "Kaisei Decol"'),
  document.fonts.load('400 18px "Kaisei Decol"'),
]);
// Yield between the printing plates. The other three scenes can wait for their first visit.
const breath = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const water = pond();
await breath();
const fish = school();
await breath();
const plants = garden();
await breath();
const spring = blossom(),
  studio = ferry();
await breath();
let pipes, boats, dusk;
const view = (s, i, make) => {
  const box = s.frame(i);
  const k = min(box.w / 805, box.h / 635);
  // Follow the paper down the phone. On a wide screen it can stay in the margin.
  const y = s.narrow ? box.y + box.top - s.scroll : s.H * (0.5 + (i - s.u) * 0.72);
  if (s.narrow ? y < -360 * k || y > s.H + 360 * k : !s.at(i)) return;
  s.c.save();
  s.c.globalAlpha = s.narrow ? 1 : s.at(i);
  place(s.c, box.x, y, 0, k, () => make().draw(s));
  s.c.restore();
};
const tour = journey({
  topInset: 56,
  size(s) {
    water.size(s);
    fish.size(s);
  },
  tick: fish.tick,
  change: studio.change,
  tap(s, x, y, at) {
    const effect = ['drop', 'bamboo', 'bell', 'sail', 'wick'][at];
    document.dispatchEvent(new CustomEvent('noise', { detail: effect }));
    if (at === 1) (pipes ??= fountain()).tip(s);
    if (at === 2) studio.ring(s);
    if (at === 3) (boats ??= letters()).launch(s);
    if (at === 4) {
      (dusk ??= evening()).set(s, x, y);
      water.ripple(s, x, y);
      return;
    }
    fish.feed(s, x, y);
    water.food(s, x, y);
  },
  draw(s) {
    water.bed(s);
    fish.draw(s);
    water.light(s);
    plants.draw(s);
    if (s.at(4)) (dusk ??= evening()).night(s);
    spring.drift(s);
    spring.title(s);
    view(s, 1, () => (pipes ??= fountain()));
    view(s, 2, () => studio);
    view(s, 3, () => (boats ??= letters()));
    view(s, 4, () => (dusk ??= evening()));
    dusk?.sail(s);
    water.shade(s);
  },
});
document.querySelector('[data-sail]')?.addEventListener('click', () => tour.act(studio.ring));
