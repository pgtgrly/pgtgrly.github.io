/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The five benches share a little piece of maple. Other sheets stay with
// the current instrument until the next two tools have come into view.
import { journey } from './journey.js';
import { whenVisible } from './visible.js';
import { min, max, abs, place } from './paintbox.js';
import { bench, grain } from './tonewood.js';
import { room } from './room.js';
import { strings } from './guitar.js';
import { pegs } from './head.js';
import { blade } from './plane.js';
import { opening, soundbox } from './ribs.js';
import { tempo } from './velvet.js';

await Promise.allSettled([
  document.fonts.load('400 154px Oranienbaum'),
  document.fonts.load('700 86px Martel'),
]);
await whenVisible();

const views = [strings, pegs, blade, soundbox, tempo];
const shapes = [
  [1086, 873, -0.121, -21],
  [1220, 938, -0.062, 0],
  [1218, 954, -0.173, 0],
  [1100, 913, -0.022, 0],
  [1089, 984, 0.036, 0],
];
const actions = ['strum', 'wind', 'shave', 'lid', 'click'];
const voices = { attract: 'nickel', pour: 'slide', orbit: 'harmonic', pop: 'fret' };
const lid = document.querySelector?.('.diary [data-tap]');
const pendulum = document.querySelector?.('.velvet [data-tap]');
const counts = [0, 0, 0, 0, 0],
  dates = [-1, -1, -1, -1, -1];
const trigger = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const pool = new Map();
let direction = 0,
  tick = -1;
const side = (s, f) => s.W >= 528 && abs(f.x - s.W * 0.5) > s.W * 0.097;
function ratio(s, i) {
  const f = s.frame(i);
  const w = i > 0 || f.w > 737 ? shapes[i][0] : 936;
  const h = side(s, f) ? max(1, f.h - (f.end - f.top)) : min(s.H, f.h);
  return min(f.w / w, h / shapes[i][1]);
}
function remove(i) {
  pool.get(i)?.release();
  pool.delete(i);
}
function work(s, i, k) {
  const held = pool.get(i);
  const d = min(s.low ? 0.719 : 1.17, max(0.3125, Math.ceil(8.72 * s.sharp * k) / 8));
  if (held?.d === d) return held.show;
  if (held) remove(i);
  // Keep the two benches needed by a scroll. At ordinary densities
  // there is also room for the previous tool on the way back.
  const highDensity = s.W * s.H * s.sharp * s.sharp > 1750000;
  if (pool.size >= (s.low || highDensity ? 2 : 3)) {
    let far = i;
    for (const n of pool.keys()) if (abs(i - n) > abs(i - far)) far = n;
    remove(far);
  }
  const drawer = bench(
    (stock, low, grade) => ({
      surface: room(stock, s, i),
      art: views[i](stock, low, grade),
    }),
    d,
    s.low,
  );
  pool.set(i, drawer);
  return drawer.show;
}
function picture(s, i) {
  const { t, c, calm, W, H } = s,
    f = s.frame(i);
  const start = f.top - s.scroll,
    end = i + 1 < views.length ? s.frame(i + 1).top - s.scroll : H;
  if (start >= H || end <= 0) return;
  const k = ratio(s, i),
    q = work(s, i, k);
  const hinge = min(f.end - s.scroll, max(0, start));
  const time = calm ? 0 : t;
  c.save();
  c.beginPath();
  c.rect(0, Math.floor(start), W, Math.ceil(end) - Math.floor(start));
  c.clip();
  c.save();
  c.translate(0, hinge);
  q.surface(c, time);
  c.restore();
  const r = shapes[i];
  const x = f.x + r[3] * k;
  const y = f.y + (side(s, f) ? hinge - (f.end - f.top) * 0.5 : start);
  if (k > 0 && y + r[1] * k * 0.62 > 0 && y - r[1] * k * 0.62 < H) {
    const age = counts[i] ? t - dates[i] : -1;
    const drift = calm ? 0 : min(1, max(-1, s.u - i));
    place(c, x - k * drift * (i % 2 ? 38 : -23), y, r[2] + drift * 0.065, k, () => {
      q.art(c, time, age, counts[i], calm, s.app, direction);
    });
  }
  c.restore();
}
journey({
  pixels: 2320000,
  topInset: 56,
  settle: 0,
  size(s) {
    grain(s.low);
    for (const i of pool.keys()) remove(i);
  },
  prepare(s, i) {
    const k = ratio(s, i);
    if (k > 0) work(s, i, k);
  },
  tap(s, x, y, i) {
    // Reversing the lid mid-flight starts from its current angle.
    const back = i === 3 && counts[i] && !s.calm ? max(0, opening - (s.t - dates[i])) : 0;
    counts[i]++;
    dates[i] = s.t - back;
    if (i === 3 && lid)
      lid.textContent = counts[i] % 2 ? 'Tap to close the sound box.' : 'Tap to open the sound box.';
    if (i === 4) {
      tick = 0;
      if (pendulum)
        pendulum.textContent = counts[i] % 2 ? 'Tap to stop the metronome.' : 'Tap to start the metronome.';
    }
    trigger(i === 0 && counts[i] % 2 === 0 ? 'return' : actions[i]);
  },
  tick(s) {
    if (counts[4] % 2 && s.i === 4 && !s.calm) {
      const beat = Math.floor((s.t - dates[4]) * 1.4);
      if (beat > tick) {
        tick = beat;
        trigger(beat % 2 ? 'tock' : 'tick');
      }
    }
  },
  change(s, d) {
    direction = d;
    counts[1] = 0;
    dates[1] = -1;
    trigger(voices[s.app?.motion] || 'fret');
  },
  draw(s) {
    s.c.lineJoin = s.c.lineCap = 'round';
    for (let i = 0; i < views.length; i++) picture(s, i);
  },
});
