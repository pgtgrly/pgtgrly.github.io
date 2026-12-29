/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five stations along the melt shop. Where the instruction plate is taller
// than the viewport the machine stays anchored to the floor behind it.
import { journey } from './journey.js';
import { whenVisible } from './visible.js';
import { min, max, abs, place } from './paintbox.js';
import { make } from './shop.js';
import { room } from './works.js';
import { pour } from './cast.js';
import { stamp } from './hammer.js';
import { quench } from './billows.js';
import { wheel } from './moulds.js';
import { train } from './yard.js';

await Promise.allSettled([
  document.fonts.load('400 251px "Black Ops One"'),
  document.fonts.load('700 37px "Saira Semi Condensed"'),
]);
await whenVisible();

const stock = [pour, stamp, quench, wheel, train];
const sizes = [
  [1252, 1040],
  [1180, 993],
  [1220, 835],
  [1121, 1010],
  [1262, 866],
];
const noise = ['ladle', 'hammer', 'bath', 'teeth', 'whistle'];
const bells = { attract: 'magnet', pour: 'wash', orbit: 'lathe', pop: 'cut' };
const say = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const dispatch = document.querySelector?.('.yard [data-tap]');
const shots = [0, 0, 0, 0, 0],
  since = [-1, -1, -1, -1, -1];
let direction = 0;
const inventory = new Map();

function retire(i) {
  inventory.get(i)?.close();
  inventory.delete(i);
}
// A folded operating hint also shifts the press left on a small phone.
// Keep its full die even if the plate below grows by several lines.
function fixed(s, frame) {
  return s.W > s.H && abs(frame.x - 0.5 * s.W) > 0.12 * s.W;
}
function scale(s, i) {
  const frame = s.frame(i);
  const h = fixed(s, frame) ? max(1, frame.h - (frame.end - frame.top)) : min(frame.h, s.H);
  return min(frame.w / sizes[i][0], h / sizes[i][1]);
}
function station(s, i, k) {
  const previous = inventory.get(i);
  const d = min(s.low ? 0.72 : 1.16, max(0.3125, Math.ceil(k * s.sharp * 9) / 8));
  if (previous?.d === d) return previous.paint;
  if (previous) retire(i);
  // In high-resolution windows the two neighbouring machines alone
  // can require several million pixels of sheet metal.
  const large = s.W * s.H * s.sharp * s.sharp > 1750000;
  if (inventory.size >= (s.low || large ? 2 : 3)) {
    let far = i;
    for (const j of inventory.keys()) if (abs(i - j) > abs(i - far)) far = j;
    retire(far);
  }
  const next = make(
    (draw, low, res) => ({
      place: room(draw, s, i),
      use: stock[i](draw, low, res),
    }),
    d,
    s.low,
  );
  inventory.set(i, next);
  return next.paint;
}
function draw(s, i) {
  const f = s.frame(i),
    { W, H, c, calm } = s;
  const y = f.top - s.scroll,
    z = i === stock.length - 1 ? H : s.frame(i + 1).top - s.scroll;
  if (y >= H || z <= 0) return;
  const k = scale(s, i);
  const here = station(s, i, k);
  c.save();
  c.beginPath();
  c.rect(0, Math.floor(y), W, Math.ceil(z) - Math.floor(y));
  c.clip();
  const rest = min(f.end - s.scroll, max(0, y));
  const t = calm ? 0 : s.t;
  c.save();
  c.translate(0, rest);
  here.place(c, t);
  c.restore();
  const center = f.y + (fixed(s, f) ? rest - (f.end - f.top) / 2 : y);
  const brim = sizes[i][1] * k * 0.62;
  if (k > 0 && center + brim > 0 && center - brim < H) {
    const start = since[i];
    const age = start < 0 ? -1 : s.t - start;
    place(c, f.x, center, 0, k, () => {
      here.use(c, t, age, shots[i], calm, s.app, direction, W / k);
    });
  }
  c.restore();
}
journey({
  pixels: 2360000,
  topInset: 56,
  settle: 0,
  size() {
    for (const i of inventory.keys()) retire(i);
  },
  prepare(s, i) {
    const k = scale(s, i);
    if (k > 0) station(s, i, k);
  },
  tap(s, x, y, i) {
    since[i] = s.t;
    shots[i]++;
    if (i === 4 && dispatch)
      dispatch.textContent = shots[i] % 2 ? 'Tap to apply the brake.' : 'Tap to send the train.';
    say(noise[i]);
  },
  change(s, d) {
    direction = d;
    since[2] = -1;
    shots[2] = 0;
    say(bells[s.app?.motion] || 'cut');
  },
  draw(s) {
    s.c.lineCap = s.c.lineJoin = 'round';
    for (let i = 0; i < stock.length; i++) draw(s, i);
  },
});
