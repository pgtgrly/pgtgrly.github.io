/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the crowd is told: where the body is and how thick, where the other mould is, and what to keep out of.
import { clamp, smooth } from '../../kit/shape.js';
import { small } from '../page.js';
import { NEVER } from '../mould/grid.js';
import { plate } from './plate.js';
import { there } from './letters.js';
import { comb, cells, since } from './comb.js';
import { guards, dogGuard, grown } from './crew.js';

const MOST = 9000,
  DENSE = 1.9, // so many of the crowd to each dot of body, whatever the screen
  THICK = small ? 2.5 : 1.9; // the least thickness of a letter
const BODY = 0,
  KEEP_OUT = 2, // 1 would be a body of the other mould
  CUT = 3;

const list = new Float32Array(8 * MOST);
// The same eight numbers describe a hint and a stroke. Keep the rows packed
// from the plate to the GPU and reuse the array on the next tick.
const write = (target, i, x0, y0, x1, y1, w, h, kind, amount) => {
  let j = i * 8;
  target[j++] = x0;
  target[j++] = y0;
  target[j++] = x1;
  target[j++] = y1;
  target[j++] = w;
  target[j++] = h;
  target[j++] = kind;
  target[j] = amount;
};
let skin = new Float32Array(1024 * 8),
  laid = 0;
const reserve = (count) => {
  if (count * 8 <= skin.length) return;
  const old = skin;
  skin = new Float32Array(Math.max(old.length * 2, count * 8));
  skin.set(old);
};
export function coat(run, crew) {
  reserve(laid + crew.length);
  for (let j = 0; j < crew.length; j++) skin.set(crew[j], (laid + j) * 8);
  run.dress(skin, laid, crew.length);
}
let n = 0,
  area = 0,
  sum = [1, 0];
const put = (a, b, c, d, w, s, kind, flow) => {
  if (kind < KEEP_OUT) area += (w * 2 * Math.hypot(c - a, d - b) + 3 * w * w) * Math.min(1, s);
  if (n < MOST) write(list, n++, a, b, c, d, w, s, kind, flow);
};

const veins = (lo, hi) => {
  const { net, bomb } = plate,
    { x, y, wet, D, Q, ends, kin, cols, rows, g, t } = net,
    j0 = clamp((lo / g) | 0, 0, rows - 1),
    j1 = clamp((hi / g) | 0, 0, rows - 1),
    ill = since() >= 0;
  for (let e = j0 * cols * 4; e < (j1 + 1) * cols * 4; e++) {
    const i = e >> 2,
      o = ends[e];
    if (wet[i] >= NEVER || o < 0 || wet[o] >= NEVER || D[e] < 0.022) continue;
    const w =
        g * (0.075 + 0.3 * Math.sqrt(D[e])) * (0.42 + 0.58 * smooth(0.2, 1.7, t - Math.max(wet[i], wet[o]))),
      s = clamp(D[e] * 7, 0.25, 1) * (ill ? 1 - 0.92 * comb(Math.hypot(x[i] - bomb.x, y[i] - bomb.y)) : 1);
    if (s < 0.06) continue;
    put(x[i], y[i], x[o], y[o], w, s, kin[i], clamp(Q[e] * 2.2, -1, 1) || 0.001);
    sum[kin[i]] += w * s;
  }
  const flows = n;
  // where it has only just arrived it is a wet sheet
  for (let i = j0 * cols; i < (j1 + 1) * cols; i++) {
    const age = t - wet[i];
    if (age < 0 || age >= 0.8) continue;
    const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    if (r < 0.34) continue;
    put(x[i], y[i], x[i], y[i], g * (0.3 + 0.42 * r), 0.66 * (1 - age / 0.8) * (0.45 + 0.55 * r), kin[i], 0);
    sum[kin[i]] += g * 0.4;
  }
  return flows;
};
const letters = (lo, hi) => {
  const { t } = plate.net;
  plate.shapes = plate.shapes.filter((s) => s.on || t - s.gone < 1);
  for (const shape of plate.shapes) {
    // Dissolve the last print locally. The rest of the dish keeps its trails.
    if (t - shape.replanted < 0.7) {
      const { x, y, w, h } = shape.rect;
      put(x, y - h * 0.13, x + w, y + h * 1.13, 6, 1, CUT, -1);
    }
    for (const l of shape.bars) {
      const X = (l.a[0] + l.b[0]) / 2,
        Y = (l.a[1] + l.b[1]) / 2;
      if (Y < lo || Y > hi || (shape.on && !there(shape, l))) continue;
      const k = grown(shape, l);
      if (k <= 0) continue;
      const w = l.w * (0.35 + 0.65 * k) * (1 + 0.1 * Math.sin(t * 0.8 + X * 0.02 + Y * 0.013));
      const x = shape.app ? X + l.dx * (1 - k) : l.a[0],
        y = shape.app ? Y + l.dy * (1 - k) : l.a[1],
        endX = shape.app ? x : l.b[0],
        endY = shape.app ? y : l.b[1];
      put(x, y, endX, endY, w, 0.55 + 0.45 * k, BODY, 0);
      sum[0] += l.w * 1.2;
      reserve(laid + 1);
      write(skin, laid++, x, y, endX, endY, w * 0.96, w * 0.96, THICK * k, l.tint ?? 0);
    }
    if (!shape.on) continue;
    const m = plate.net.g * (small ? 0.8 : 0.15);
    for (const h of shape.homes)
      if (h.y1 > lo && h.y0 < hi)
        put(
          h.x0 - h.line * 0.6,
          h.y0 - m,
          h.x1 + h.line * 0.6,
          h.y1 + m,
          5,
          small ? 1.05 : 0.56,
          KEEP_OUT,
          -1,
        );
  }
};
const honeycomb = (lo, hi) => {
  if (since() < 0) return;
  for (const c of cells().sides) {
    const q = comb(c[4]);
    if (q < 0.02 || c[1] < lo || c[1] > hi) continue;
    put(c[0], c[1], c[2], c[3], (small ? 4.2 : 5.6) * c[5] * (0.4 + 0.6 * q), q, BODY, 0);
    sum[0] += 6;
  }
};
const ring = (o, r, w) => {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.2832,
      b = ((i + 1) / 26) * 6.2832;
    put(
      o.x + Math.cos(a) * r,
      o.y + Math.sin(a) * r,
      o.x + Math.cos(b) * r,
      o.y + Math.sin(b) * r,
      w,
      0.95,
      BODY,
      0,
    );
  }
};
const things = (lo, hi) => {
  const { net, oats, given, bomb, boxes, salt } = plate;
  for (const f of oats.concat(given)) {
    if (f.eaten >= NEVER || f.gone || f.y < lo || f.y > hi) continue;
    ring(f, f.r * 0.92, f.r * 0.3 * smooth(0, 1.2, net.t - f.eaten) * (f.loved ? 1.25 : 1));
    if (f.loved) ring(f, f.r * 1.4, f.r * 0.3);
  }
  if (bomb?.place === 'down' && bomb.eaten < NEVER)
    ring(bomb, bomb.r * 1.05, bomb.r * 0.14 * smooth(0, 1.2, net.t - bomb.eaten));
  for (const o of guards()) put(o[0], o[1], o[0], o[1], o[2] * 0.93, 1.5, KEEP_OUT, 0);
  const d = dogGuard();
  put(d[0], d[1], d[0], d[1], d[2], 0.8, KEEP_OUT, 0);
  for (const b of boxes)
    if (b[3] > lo && b[1] < hi) put(b[0] + 5, b[1] + 5, b[2] - 5, b[3] - 5, 6, 1, KEEP_OUT, -1);
  for (const s of salt) put(s.x, s.y, s.x, s.y, s.r * 0.95, 1.6 * clamp((s.end - net.t) / 1.5), KEEP_OUT, 0);
};
// S: how many pixels a dot of the trail is. most: how much of the crowd this machine can carry
export const tell = (run, crowd, S, most) => {
  const lo = plate.top - 260,
    hi = plate.top + plate.H + 260;
  laid = n = area = 0;
  sum = [1, 0];
  run.flows = veins(lo, hi);
  letters(lo, hi);
  honeycomb(lo, hi);
  things(lo, hi);
  const body = area / S / S,
    all = crowd[0] * crowd[1];
  run.share = clamp((body * DENSE) / all, 0.02, most);
  run.dose = clamp(Math.pow((body * DENSE) / (all * run.share), 0.8), 1, 2.6);
  return { list, n, rival: clamp(sum[1] / (sum[0] + sum[1]), 0, 0.75) };
};
