/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* From the rolled cellophane to the evening counter. The paper behind
   each object and the object itself follow the real height of its menu. */
import { journey } from './journey.js';
import { whenVisible } from './visible.js';
import { min, max, abs, place } from './paintbox.js';
import { bake } from './glaze.js';
import { parlour } from './soda.js';
import { wrapped } from './wrapper.js';
import { chocolate } from './praline.js';
import { lollies } from './wind.js';
import { balance } from './weight.js';
import { turntable } from './fairground.js';

await Promise.allSettled([document.fonts.load('400 130px Shrikhand'), document.fonts.load('720 24px Dosis')]);
await whenVisible();
const objects = [wrapped, chocolate, lollies, balance, turntable];
// The title can bleed a little at the striped ends. Centre the seesaw at
// its fulcrum and include the cooks' tall sugar hats in the packing case.
const bounds = [
  [1398, 891, 0],
  [1147, 990, -29],
  [1282, 1026, 52],
  [1077, 981, 21],
  [1083, 928, 8],
];
const weigh = document.querySelector?.('.scales button[data-tap]');
const lights = document.querySelector?.('.carousel button[data-tap]');
const prompts = ['twist', 'piping', 'wheel', 'weigh', 'glow'];
const flavours = { pop: 'vanilla', attract: 'cherry', pour: 'mint', orbit: 'violet' };
const times = [-1, -1, -1, -1, -1],
  counts = [0, 0, 0, 0, 0];
const kept = new Map();
let papering,
  direction = 0;
const sound = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));

// In a narrow upright tin a folded label also moves the chocolates
// off centre. Only the wide layout has a separate scrolling ledger.
function beside(s, f) {
  return s.W > s.H && abs(f.x - s.W * 0.5) > 0.1 * s.W;
}
function scale(s, i) {
  const f = s.frame(i);
  const w = i === 0 && f.w < 610 ? 1081 : bounds[i][0];
  const h = bounds[i][1];
  const side = beside(s, f);
  const height = side ? max(1, f.h - (f.end - f.top)) : min(s.H, f.h);
  return min(f.w / w, height / h);
}
function grade(s, k) {
  return min(s.low ? 0.75 : 1.18, max(0.3125, Math.ceil(k * s.sharp * 9) / 8));
}
function retire(i) {
  kept.get(i)?.release();
  kept.delete(i);
}
function object(s, i, k) {
  const d = grade(s, k);
  const last = kept.get(i);
  if (last?.d === d) return last.serve;
  if (last) retire(i);
  // If a resize increases the print density, two larger trays can use
  // as much space as three small ones. Keep the two closest to this one.
  const dense = s.W * s.H * s.sharp * s.sharp > 1750000;
  while (kept.size >= (s.low || dense ? 2 : 3)) {
    let far = i;
    for (const j of kept.keys()) if (abs(i - j) > abs(i - far)) far = j;
    retire(far);
  }
  const sweet = bake(objects[i], d, s.low);
  kept.set(i, sweet);
  return sweet.serve;
}
function plate(s, i) {
  const { c, H, W, calm } = s;
  const f = s.frame(i);
  const start = f.top - s.scroll;
  const end = i === 4 ? H : s.frame(i + 1).top - s.scroll;
  if (start >= H || end <= 0) return;
  const track = min(f.end - s.scroll, max(0, start));
  const side = beside(s, f);
  const k = scale(s, i);
  const t = calm ? 0 : s.t;
  c.save();
  c.beginPath();
  c.rect(0, Math.floor(start), W, Math.ceil(end) - Math.floor(start));
  c.clip();
  c.save();
  c.translate(0, track);
  papering(c, i, t);
  c.restore();
  const lift = side ? track - (f.end - f.top) * 0.5 : start;
  const offset = calm ? 0 : min(1, max(-1, s.u - i));
  const y = f.y + lift + bounds[i][2] * k;
  const reach = k * bounds[i][1] * 0.67;
  if (k > 0 && y + reach > 0 && y - reach < H) {
    const x = f.x + (i % 2 ? -1 : 1) * offset * 0.08 * f.w;
    const age = times[i] < 0 ? -1 : s.t - times[i];
    const on = counts[i] % 2 === 1;
    const act = object(s, i, k);
    place(c, x, y, (i % 2 ? 0.067 : -0.049) * offset, k, () => {
      if (i === 0) act(c, t, age, calm, on);
      else if (i === 1) act(c, t, age, on, calm, s.app, direction);
      else act(c, t, age, on, calm, counts[i]);
    });
  }
  c.restore();
}
journey({
  topInset: 56,
  settle: 0,
  pixels: 2400000,
  size(s) {
    for (const [i, tray] of kept) {
      if (tray.d !== grade(s, scale(s, i))) retire(i);
    }
    papering?.release();
    papering = parlour(s);
  },
  prepare(s, i) {
    const k = scale(s, i);
    if (k > 0) object(s, i, k);
  },
  tap(s, x, y, i) {
    counts[i]++;
    times[i] = s.t;
    if (i === 3 && weigh)
      weigh.textContent = counts[3] % 2 ? 'Tap to fill the tray.' : 'Tap to weigh the sugar.';
    if (i === 4 && lights)
      lights.textContent = counts[4] % 2 ? 'Tap to dim the shop.' : 'Tap to light the shop.';
    sound(i === 3 && counts[3] % 2 === 0 ? 'serve' : prompts[i]);
  },
  change(s, d) {
    direction = d;
    counts[1] = 0;
    times[1] = -1;
    sound(flavours[s.app?.motion] || 'vanilla');
  },
  draw(s) {
    s.c.lineCap = s.c.lineJoin = 'round';
    for (let i = 0; i < objects.length; i++) plate(s, i);
  },
});
