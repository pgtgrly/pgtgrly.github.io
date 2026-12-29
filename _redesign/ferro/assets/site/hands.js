/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap once for a pulse from the magnet.
import { dwell } from './dwell.js';
import { state } from './state.js';
import { clamp, TAU } from './kit/shape.js';
import { canvas, band, q, reduced, pin, still, acts, scenes } from './drop.js';
import { R, liquid } from './stage.js';
import { K, cam, at, see } from './places.js';
import { again } from './pace.js';

/* the visitor, the magnet, the drops that come loose, the bang */
export let pulse = [0, 0, 0],
  power = 1;
state.pinned = +q.get('u') || 0;
export const m = { x: 0.3, y: 0.2, on: 0, down: 0 },
  ptr = [0, 0, 0],
  mag = [0.5, 0.4, 0.6],
  sway = [0, 0],
  pos = [0, 2, 0, 1],
  drops = Array.from({ length: 12 }, (_, i) => ({
    a: R() * TAU,
    b: R() * TAU,
    s: 0.3 + R() * 0.5,
    R: 0.035 + R() * 0.06,
    p: [0, 0, 0],
    v: [0, 0, 0],
    i,
  })),
  bombAt = scenes.findIndex((s) => s.form === 'bomb');
export const place = () => {
  if (band) return 0;
  if (pin) return state.pinned;
  let i = 0;
  const y = scrollY;
  while (i < acts.length - 1 && y >= state.tops[i + 1]) i++;
  const a = state.tops[i] + (state.spill[i] || 0),
    b = i < acts.length - 1 ? state.tops[i + 1] : a + 1,
    k = clamp((y - a) / (b - a));
  return Math.min(acts.length - 1, i + (reduced ? Math.round(k) : dwell(k, 0.32)));
};
const point = (e) => {
  const r = canvas.getBoundingClientRect();
  m.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  m.y = 1 - ((e.clientY - r.top) / r.height) * 2;
  m.on = 4;
};
export const atBomb = () => bombAt >= 0 && Math.abs(state.u - bombAt) < 0.3,
  nearDrop = () => {
    const s = see(cam, pos);
    return Math.hypot((m.x - s[0]) * state.asp, m.y - s[1]) < (pos[3] * 1.35) / (s[2] * K);
  };
addEventListener('click', (e) => {
  if (e.target.closest?.('a,button')) return;
  point(e);
  m.on = 1.8;
  m.down = 0.82;
  ring();
  if (atBomb() && nearDrop()) bang();
  else if (still) again();
});
const ring = () => {
  pulse = [ptr[0], ptr[1], 0.01];
  const f = at(cam, m.x, m.y, 0.1);
  pulse[0] = f[0];
  pulse[1] = f[2];
};
export const bang = () => {
  if (state.emblem) {
    state.struck = state.t;
    if (still) again();
    return;
  }
  if (still) {
    state.cat = 1 - state.cat;
    again(true);
    return;
  }
  if (state.t - state.bang0 < 2.6) return;
  state.bang0 = state.t;
  const f = [pos[0], pos[2]];
  liquid.blast(f[0], f[1], 9);
  for (const d of drops) {
    const z = R() * 2 - 1,
      a = R() * TAU,
      k = Math.sqrt(1 - z * z),
      v = 3.2 + R() * 3.6;
    d.p = [0, 0, 0];
    d.v = [Math.cos(a) * k * v, z * v, Math.sin(a) * k * v * 0.5];
  }
};
document.querySelector('[data-do=bang]')?.addEventListener('click', bang);
// with the magnet off there is nothing to hold the spikes up; the change runs outwards from the drop
export const onoff = document.querySelector('[data-do=magnet]'),
  magnet = (v) => {
    state.power0 = power;
    power = v;
    state.front = 0;
    if (onoff) onoff.textContent = v ? onoff.dataset.off : onoff.dataset.on;
    if (still) {
      state.power0 = v;
      state.glow = v;
      again(true);
    }
  };
onoff?.addEventListener('click', () => magnet(1 - power));
export const rotI = (a, y, z) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [c * y - s * z, s * y + c * z];
};
