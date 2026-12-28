/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five views of the race, from the starting buoys to the last light in the bay.
import { journey } from './journey.js';
import { abs, min, max, ease, sin, place } from './paintbox.js';
import { gauge, grain } from './ink.js';
import { whenVisible } from './visible.js';
import { lagoon } from './lagoon.js';
import { buoys } from './buoys.js';
import { fleet } from './yachts.js';
import { turn } from './turn.js';
import { broadside } from './broadside.js';
import { chart } from './chart.js';
import { coast, landfall } from './coast.js';

const letters = Promise.allSettled([
  document.fonts.load('900 210px Anybody'),
  document.fonts.load('780 24px Figtree'),
]);
await letters;
await whenVisible();

let boats, start, harbour, print;
const shots = [() => null, () => turn(boats), () => broadside(), () => chart(), () => landfall()];
const when = [];
const stop = (i) => (when[i] ??= shots[i]());
const press = { time: -19, count: 0, x: 0 };
const arrivals = { attract: 'rings', orbit: 'starboard', pour: 'shower' };
const noise = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const action = ['gust', 'bell', 'trim', 'compass', 'home'];
let hills;
function photo(s, i) {
  const f = s.frame(i);
  const single = abs(f.x - s.W * 0.5) < s.W * 0.086;
  const set = single ? f.top : min(f.end, max(f.top, s.scroll));
  const y = f.y + set - s.scroll - (single ? 0 : 0.5 * (f.end - f.top));
  const { x, w } = f;
  const h = single ? f.h : min(s.H, f.h);
  const k = min(w / (i === 2 ? 1066 : 1053), h / (i === 3 ? 753 : 836));
  return { x, y, w, h, k };
}
function startingLine(s, f) {
  const { x, y, w, h } = f;
  const lift = s.calm ? 0 : ease(s.scroll / s.H);
  place(s.c, x, y, -lift * 0.068, 1, () => {
    boats.race(s, w, h, press, start);
  });
}
function mount(s, i, f) {
  const u = s.calm ? 0 : 1 - s.at(i);
  const tilt = s.calm ? 0 : (s.u - i) * (i === 2 ? 0.02 : 0.07);
  return { x: f.x, y: f.y + (s.calm ? 0 : sin(0.7 * s.t + i) * 3), tilt, k: f.k * (1 - 0.062 * u) };
}
function view(s, i) {
  const { c } = s;
  const f = photo(s, i),
    { x, y, w, h, k } = f;
  const margin = min(0.5 * h, i === 1 || i === 3 ? 467 * k : h);
  const top = y - margin;
  if (y + margin <= 0 || top >= s.H) return;
  if (i === 0) return startingLine(s, f);
  if (i === 4 || i === 2) {
    c.save();
    c.beginPath();
    c.rect(x - w / 2, top, w, h);
    c.clip();
  }
  if (i === 4) {
    stop(i).draw(s, x, y, w, h);
    c.restore();
    return;
  }
  if (i === 2) (hills ??= coast(true))(s, x, y, w, h);
  const seat = mount(s, i, f);
  place(c, seat.x, seat.y, seat.tilt, seat.k, () =>
    stop(i).draw(s, w / seat.k, h / seat.k, abs(x - s.W / 2) > s.W * 0.09),
  );
  if (i === 2) c.restore();
}
function answer(s, i, x, y) {
  if (i === 0) {
    press.time = s.t;
    press.count++;
    press.x = x / s.W - 0.5;
  }
  if (i === 1) stop(i).ring(s);
  if (i === 2) stop(i).tack(s);
  if (i === 3) stop(i).steer(s, x, y, mount(s, i, photo(s, i)));
  if (i === 4) stop(i).dock(s);
  harbour.touch(s, x, y);
  noise(action[i]);
}
const race = journey({
  pixels: 2900000,
  settle: 0,
  size(s) {
    gauge(s);
    harbour ??= lagoon();
    print ??= grain();
    boats ??= fleet();
    start ??= buoys();
  },
  prepare(_, next) {
    stop(next);
    if (next === 2) hills ??= coast(true);
  },
  change(s, d) {
    when[2]?.change(s, d);
    noise(arrivals[s.app?.motion] ?? 'change');
  },
  tap(s, x, y, i) {
    answer(s, i, x, y);
  },
  draw(s) {
    const c = s.c;
    c.lineJoin = c.lineCap = 'round';
    harbour.fill(s);
    harbour.rings(s);
    for (let i = 0; i < 5; i++) view(s, i);
    print(s);
  },
});
document.querySelector('[data-tack]')?.addEventListener('click', () =>
  race?.act((s) => {
    const { x, y, k } = photo(s, 2);
    answer(s, 2, x, y + 285 * k);
  }),
);
