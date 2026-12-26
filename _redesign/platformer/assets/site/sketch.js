/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the phone shows for every other app: a white page, and that app's picture going down on it in coloured pencil.
import { TAU, rng } from './kit/shape.js';
import { loops } from './marks.js';
import { list } from './words.js';
const { sin, cos, min, hypot } = Math;

const PENCILS = ['#d8372b', '#2a62c4', '#e08a12', '#2f8a4a', '#7a45b4'],
  GREY = '#3a3a42',
  kept = new Map();
// the strokes of a picture in the order a hand would make them: the outline first, then the shading, one way and then the other
const strokes = (app) => {
  if (kept.has(app)) return kept.get(app);
  const r = rng(9),
    path = new Path2D(),
    out = [],
    shapes = loops(app, 3);
  for (const l of shapes) {
    l.forEach(([a, b], i) => (i ? path.lineTo(a, -b) : path.moveTo(a, -b)));
    path.closePath();
    for (const k of [0, 1])
      out.push({
        w: 0.021,
        a: 0.85,
        pts: [...l, l[0], l[1]].map(([a, b]) => [
          a + (r() - 0.5) * 0.007 + k * 0.006,
          -b + (r() - 0.5) * 0.007,
        ]),
      });
  }
  const c = document.createElement('canvas').getContext('2d');
  for (const [turn, gap] of [
    [0.85, 0.026],
    [2.3, 0.045],
  ])
    for (let v = -0.75; v < 0.75; v += gap * (0.8 + 0.4 * r())) {
      let run = null;
      const at = (u) => [cos(turn) * u - sin(turn) * v, sin(turn) * u + cos(turn) * v];
      for (let u = -0.75; u <= 0.76; u += 0.012) {
        const inside = u < 0.75 && c.isPointInPath(path, ...at(u), 'evenodd');
        if (inside) run ??= u;
        else if (run !== null) {
          if (u - run > 0.03)
            out.push({ w: 0.024, a: 0.6, pts: [at(run), at((run + u) / 2 + 0.004), at(u - 0.012)] });
          run = null;
        }
      }
    }
  for (const s of out)
    s.long = s.pts.reduce(
      (n, p, i) => (i ? n + hypot(p[0] - s.pts[i - 1][0], p[1] - s.pts[i - 1][1]) : 0),
      0,
    );
  kept.set(app, out);
  return out;
};
const page = ({ x, w, h, k, py }, ground) => {
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, w, h);
  x.strokeStyle = '#a9c6dc88';
  x.lineWidth = k * 0.02;
  x.beginPath();
  for (let i = 0; i < w; i += k * 0.5) x.rect(i, -9, 0, h + 18);
  for (let i = 0; i < h; i += k * 0.5) x.rect(-9, i, w + 18, 0);
  x.stroke();
  // the ground they stand on
  x.strokeStyle = GREY;
  x.lineCap = 'round';
  const y = py(ground);
  for (const [d, a, b] of [
    [0, 0.075, 1],
    [0.05, 0.04, 0.6],
  ]) {
    x.globalAlpha = b;
    x.lineWidth = k * a;
    x.beginPath();
    for (let i = 0; i <= 30; i++) x.lineTo((i / 30) * w, y + k * (0.03 + d + 0.02 * sin(i * 1.7 + d * 40)));
    x.stroke();
  }
  x.globalAlpha = 0.5;
  x.lineWidth = k * 0.035;
  x.beginPath();
  for (let i = 0; i < 70; i++) {
    x.moveTo(((i + 0.6) / 70) * w, y + k * 0.14);
    x.lineTo(((i - 0.2) / 70) * w, y + k * (0.5 + 0.22 * sin(i * 2.1)));
  }
  x.stroke();
  x.globalAlpha = 1;
};
// done: from 0 to 1, how much of it has been drawn
export const paintSketch = (f, app, { ground, at, size, done, t }) => {
  page(f, ground);
  const { x, k } = f,
    all = strokes(app),
    boil = Math.floor(t * 7) * 1.7;
  let left = all.reduce((n, s) => n + s.long, 0) * done;
  x.save();
  x.translate(f.px(at[0]), f.py(at[1]));
  x.scale(size * f.u, size * f.u);
  x.strokeStyle = PENCILS[(list.indexOf(app) + PENCILS.length - 1) % PENCILS.length];
  x.lineJoin = 'round';
  for (const [n, s] of all.entries()) {
    if (left <= 0) break;
    const part = min(1, left / s.long);
    left -= s.long;
    x.lineWidth = s.w;
    x.globalAlpha = s.a;
    const dx = sin(boil + n * 3) * 0.003,
      dy = cos(boil * 1.3 + n) * 0.003;
    x.beginPath();
    for (const p of s.pts.slice(0, Math.max(2, Math.ceil(part * s.pts.length))))
      x.lineTo(p[0] + dx, p[1] + dy);
    x.stroke();
  }
  x.restore();
  // a small sun of its own, up in the sky
  const [sx, sy] = [f.w * 0.79, k * 1.2];
  x.strokeStyle = PENCILS[2];
  x.lineWidth = k * 0.05;
  x.beginPath();
  x.arc(sx, sy, k * 0.42, 0, TAU * 1.03);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.05 * sin(boil + i);
    x.moveTo(sx + cos(a) * 0.58 * k, sy + sin(a) * 0.58 * k);
    x.lineTo(sx + cos(a) * 0.8 * k, sy + sin(a) * 0.8 * k);
  }
  x.stroke();
};
