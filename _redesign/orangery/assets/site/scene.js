/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the green iron arches, each bay brings a different tree into the light.

import { journey } from './journey.js';
import { whenVisible } from './visible.js';
import { select, fit, portrait } from './palette.js';
import { abs, min, max, sin, place, ease } from './paintbox.js';
import { glasshouse } from './greenhouse.js';
import { botany } from './botany.js';
import { hive } from './pollinators.js';
import { canopy, drift } from './canopy.js';
import { espalier } from './espalier.js';
import { nursery } from './nursery.js';
import { harvest } from './harvest.js';
import { rain } from './rain.js';

const type = Promise.allSettled([
  document.fonts.load('740 240px "Playfair Display"'),
  document.fonts.load('820 63px "Source Sans 3"'),
]);
let room, plant, bee;
await type;
await whenVisible();
const bays = [canopy, espalier, nursery, harvest, rain];
const made = [];
function bay(i) {
  select(i);
  return (made[i] ??= bays[i](plant, bee));
}
const beside = (s, f) => abs(f.x - s.W / 2) > 0.085 * s.W;
function middle(s, f) {
  const page = beside(s, f) ? min(f.end, max(f.top, s.scroll)) - (f.end - f.top) / 2 : f.top;
  return f.y + page - s.scroll;
}
const ratio = (s, i) => {
  const f = s.frame(i);
  const h = beside(s, f) ? min(f.h, s.H) : f.h;
  if (i) return min(f.w / 1060, h / 828);
  return portrait(s) ? min(0.69, f.w / 775, h / 788) : min(1.36, f.w / 1620, h / 604);
};
const effect = ['buzz', 'snip', 'pour', 'roll', 'clear'];
const flourish = { attract: 'beetles', orbit: 'flutter', pour: 'bells' };
const noise = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
function visit(s, i) {
  const { H, c } = s;
  const f = s.frame(i);
  // Let the upper bar and crate clear the links. The planter and book both
  // have a strip of floor before the paper starts.
  const room = i === 1 ? min(16, 0.049 * f.h) : i === 3 ? min(40, 0.124 * f.h) : 0;
  const y = middle(s, f) + (portrait(s) ? room : 0);
  const k = ratio(s, i);
  const reach = i ? 464 * k : f.h * 0.58 + 71;
  if (y + reach < 0 || y - reach > H) return;
  if (!i) {
    c.save();
    if (portrait(s)) {
      c.beginPath();
      c.rect(0, y - f.h * 0.5 - 2, s.W, f.h + 4);
      c.clip();
    }
    place(c, f.x, y, 0, 1, () => bay(0).draw(s, f.w, f.h));
    c.restore();
    return;
  }
  const light = s.calm ? 0 : 1 - ease(s.at(i));
  const t = s.calm ? 0 : s.t;
  const forward = light * min(f.h * 0.07, 48) * Math.sign(s.u - i);
  place(c, f.x, y + forward, 0, k * (1 - 0.046 * light), () => {
    bay(i).draw(s);
    if (i < 4) drift(c, t + 0.438 * i, 1025, 790, 0.25 + 0.058 * sin(t * 0.84));
  });
}
function answer(s, i, x, y) {
  if (i === 4) {
    const f = s.frame(i);
    const k = ratio(s, i);
    bay(i).press(s, (x - f.x) / k, (y - middle(s, f)) / k);
  } else bay(i).press(s);
  noise(effect[i]);
}
const glass = journey({
  pixels: 2800000,
  settle: 0,
  size(s) {
    for (let i = 0; i < 5; i++) fit(i, s.sharp * ratio(s, i));
    select(5);
    room ??= glasshouse();
    plant ??= botany();
    bee ??= hive();
  },
  prepare(_, i) {
    bay(i);
  },
  change(s, d) {
    made[2]?.change(s, d);
    noise(flourish[s.app?.motion] ?? 'change');
  },
  tap(s, x, y, i) {
    answer(s, i, x, y);
  },
  draw(s) {
    s.c.lineCap = s.c.lineJoin = 'round';
    room(s);
    for (let i = 0; i < bays.length; i++) visit(s, i);
  },
});
document.querySelector('[data-water]')?.addEventListener('click', () => glass?.act((s) => answer(s, 2)));
