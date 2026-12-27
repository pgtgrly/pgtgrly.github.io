/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the phone shows for every other app: a white page, and that app's picture going down on it in coloured pencil.
import { TAU, clamp } from './kit/shape.js';
import { loops } from './marks.js';
const { sin, cos } = Math;
const GREY = '#3a3a42',
  RED = '#c7352b',
  BLUE = '#1b57ad',
  GOLD = '#d6780f',
  GREEN = '#147f65';
const pigments = { attract: RED, orbit: BLUE, pour: GREEN };

// Two hatchings, cut to the outline in one operation. The path and hatching
// are shared by every frame of a drawing.
const scratches = [new Path2D(), new Path2D()];
for (const [n, lines] of scratches.entries()) {
  for (let i = 0; i <= (n ? 31 : 55); i++) {
    const h = (i / (n ? 31 : 55) - 0.5) * 1.48;
    lines.moveTo(-0.85, h);
    lines.quadraticCurveTo(-0.18, h + 0.024 * sin(i * 5), 0.85, h + 0.011 * cos(i * 3));
  }
}
const drawings = new WeakMap();
export const strokes = (app) => {
  if (!app) return null;
  if (drawings.has(app)) return drawings.get(app);
  const path = new Path2D();
  for (const loop of loops(app, 1.6)) {
    for (const [i, p] of loop.entries()) i ? path.lineTo(p[0], -p[1]) : path.moveTo(p[0], -p[1]);
    path.closePath();
  }
  drawings.set(app, path);
  return path;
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
// Work in centimetres. Each mark gets its own drawing in the margin.
const oval = (x, u, v, w, h, a = 0, fill = null) => {
  x.beginPath();
  x.ellipse(u, v, w, h, a, 0, TAU);
  if (fill) {
    x.fillStyle = fill;
    x.fill();
  }
  x.stroke();
};
const stroke = (x, u, v, l, h) => {
  x.beginPath();
  x.moveTo(u, v);
  x.lineTo(l, h);
  x.stroke();
};
const spark = (x, u, v, s, ink) => {
  x.strokeStyle = ink;
  for (let n = 0; n < 4; n++) {
    const a = (n * TAU) / 8,
      r = s * (1 - (n % 2) * 0.44);
    stroke(x, u - cos(a) * r, v - sin(a) * r, u + cos(a) * r, v + sin(a) * r);
  }
};
// Paper clips, brass pins and the faint lines of a magnetic field.
const filings = (x, t, field) => {
  for (const sign of [-1, 1]) {
    x.save();
    x.scale(sign, 1);
    for (let i = 0; i < 3; i++) {
      x.strokeStyle = i === 1 ? '#bf5d59af' : '#366b9980';
      x.setLineDash([0.13, 0.15]);
      x.lineDashOffset = -t * 0.59;
      x.beginPath();
      x.moveTo(0.9, -1.24);
      x.bezierCurveTo(3.3 + i, -2.9, 5.3 + i, 2.42, 2, 1.28 + i * 0.24);
      x.stroke();
    }
    x.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.31 + sign / 4,
        mix = 0.42 + 0.52 * field;
      const u = 2.32 + (3.5 + 0.95 * cos(a)) * (1 - 0.6 * field) + sin(a + t) * 0.16;
      const v = sin(a) * 1.5 + cos(t * 1.6 - a) * 0.16 - 0.23;
      x.save();
      x.translate(u, v);
      x.rotate(a * 0.85 * (1 - mix) + v * 0.38);
      x.strokeStyle = i % 2 ? BLUE : GREY;
      x.lineWidth = 0.073;
      if (i % 2) {
        x.beginPath();
        x.roundRect(-0.48, -0.152, 0.96, 0.304, 0.15);
        x.roundRect(-0.32, -0.038, 0.58, 0.15, 0.073);
        x.stroke();
      } else {
        stroke(x, -0.42, 0, 0.36, 0);
        oval(x, 0.36, 0, 0.144, 0.144, 0, i === 2 ? GOLD : RED);
      }
      x.restore();
    }
    spark(x, 2.18, -1.47, 0.31 + 0.16 * field, GOLD);
    x.restore();
  }
};
const cosmos = (x, t, a) => {
  for (const [u, v, s] of [
    [4, -1.55, 0.29],
    [-3.25, -1.54, 0.17],
    [-5, 0.4, 0.32],
    [3.1, 1.63, 0.14],
    [5.73, 0.31, 0.17],
    [-2.84, 1.64, 0.22],
  ]) {
    spark(x, u, v, s * (1 + 0.18 * sin(t + u)), u > 0 ? GOLD : BLUE);
  }
  x.save();
  x.rotate(-0.18);
  x.strokeStyle = '#3167bb8d';
  x.setLineDash([0.27, 0.15]);
  oval(x, 0, 0, 5.38, 1.56);
  x.setLineDash([]);
  const turn = t * 0.58 + a;
  for (let i = 0; i < 2; i++) {
    const phi = turn + i * 3.23,
      u = 5.38 * cos(phi),
      v = 1.56 * sin(phi);
    x.lineWidth = 0.068;
    x.strokeStyle = i ? GREEN : RED;
    oval(x, u, v, 0.33, 0.33, 0, i ? '#a4dcc7' : '#ef9c50');
    oval(x, u, v, 0.61, 0.16, -0.52);
  }
  x.restore();
};
// Sand trickles through the neck, the upper mound feeds the lower one.
const dunes = (x, t, mix) => {
  for (const side of [-1, 1]) {
    x.save();
    x.scale(side, 1);
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.moveTo(1.2, 2.64);
      x.quadraticCurveTo(2.54, 0.64 + i * 0.31, 4.5, 0.98 + i * 0.35);
      x.quadraticCurveTo(6.33, 1.18 + i * 0.35, 7.6, 0.29 + i * 0.47);
      x.lineTo(7.6, 2.64);
      x.closePath();
      x.fillStyle = ['#eaaa51', '#f4d478', '#62b4ab', '#287e83'][i];
      x.fill();
      x.strokeStyle = i > 1 ? GREEN : GOLD;
      x.stroke();
    }
    const u = side > 0 ? 4.27 : 5.64;
    x.save();
    x.translate(u, -0.55);
    x.rotate((mix + side * 0.022) * Math.PI);
    x.strokeStyle = GREY;
    x.lineWidth = 0.085;
    for (const d of [-1, 1]) {
      stroke(x, -0.99, d * 1.16, 0.99, d * 1.16);
      x.beginPath();
      x.moveTo(-0.82, d * 1.13);
      x.bezierCurveTo(-0.84, d * 0.28, -0.02, d * 0.12, -0.02, 0);
      x.bezierCurveTo(0.04, d * 0.12, 0.84, d * 0.28, 0.82, d * 1.13);
      x.stroke();
      x.fillStyle = d > 0 ? GOLD : GREEN;
      x.beginPath();
      x.moveTo(-0.69, d * 1.05);
      x.lineTo(0.69, d * 1.05);
      x.lineTo(0.33, d * 0.58);
      x.lineTo(0, d * (0.5 + d * 0.17));
      x.lineTo(-0.33, d * 0.58);
      x.fill();
    }
    x.restore();
    x.lineWidth = 0.046;
    for (let i = 0; i < 11; i++) {
      const v = (i * 0.837 + t * 0.58) % 1;
      x.strokeStyle = i % 2 ? GREEN : GOLD;
      oval(x, 2.15 + ((i * 1.521) % 1) * 1.4, -2.63 + v * 3.69, 0.047, 0.067);
    }
    x.restore();
  }
};
export const paintSketch = (f, app, { ground, at, size, done, t, charge }) => {
  page(f, ground);
  if (!app) return;
  const { x, k } = f,
    boil = Math.floor(t * 7) * 1.7;
  x.save();
  x.translate(f.px(at[0]), f.py(at[1]));
  x.scale(k, k);
  x.lineWidth = 0.06;
  x.lineJoin = x.lineCap = 'round';
  if (app.motion === 'attract') filings(x, t, charge);
  else if (app.motion === 'orbit') cosmos(x, t, charge * 3.34);
  else if (app.motion === 'pour') dunes(x, t, charge);
  else spark(x, 4.2, -1.2, 0.74, GOLD);
  const path = strokes(app),
    ink = pigments[app.motion] ?? RED;
  const side = ((size * f.u) / k) * (1 + 0.044 * sin(charge * Math.PI));
  x.scale(side, side);
  x.strokeStyle = x.fillStyle = ink;
  x.globalAlpha = 0.17 + 0.22 * done;
  x.fill(path, 'evenodd');
  x.lineWidth = 0.016;
  x.globalAlpha = 0.96;
  x.stroke(path);
  x.globalAlpha = 0.58;
  x.lineWidth = 0.007;
  x.translate(0.009 * sin(boil), 0.009 * cos(boil));
  x.stroke(path);
  x.clip(path, 'evenodd');
  for (let i = 0; i < 2; i++) {
    const fill = clamp(done * 1.62 - i * 0.62);
    if (!fill) continue;
    x.save();
    x.rotate(i ? 2.4 : 0.85);
    x.beginPath();
    x.rect(-0.9, -0.76, 1.8, 1.52 * fill);
    x.clip();
    x.globalAlpha = i ? 0.47 : 0.79;
    x.lineWidth = i ? 0.018 : 0.024;
    x.stroke(scratches[i]);
    x.restore();
  }
  x.restore();
};
