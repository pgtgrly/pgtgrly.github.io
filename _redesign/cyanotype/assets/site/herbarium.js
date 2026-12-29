/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pressed specimens. Their pale parts are the shadows that kept the sun off the emulsion.
import { TAU, PI, sin, cos, atan2, random, paper, oval, place, bloom, wash, min, brush } from './paintbox.js';
import { compact } from './stock.js';

import { ginkgo, poppy } from './pressings.js';

export const PAPER = '#fff8de',
  VEIN = '#244e7959';
const SHADOW = '#b5e6ec',
  DEEP = '#0a428149';
function stem(c, x, y, X, Y, r, bend = 0, ink = PAPER) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo((x + X) / 2 + bend, (y + Y) / 2, X, Y);
  c.strokeStyle = ink;
  c.lineWidth = r;
  c.stroke();
}

// One jagged silhouette for the tiny leaflets. Length, width, tilt and
// the side of the pinna all go into a single transform.
const leaflet = new Path2D(
  'M-.056 0C.18 -.94 .54 -1.3 .84 -.83L.8 -.61L1 -.34L.9 -.27L1.1 0Q.83 .95 .41 .78L.38 .55Q0 .55 -.056 0Z',
);
const vein = new Path2D('M0 0L.89 -.16');
// One pinna of a fern. Its pinnules almost touch and get shorter together.
function pinna(c, r, length, slant, side) {
  c.save();
  c.scale(side, 1);
  c.rotate(-slant);
  const n = 4 + Math.ceil(length / 8.2),
    fall = length * (0.05 + r() * 0.09),
    yy = (t) => -fall * t * t;
  for (let j = 0; j < n; j++)
    for (const k of [1, -1]) {
      const t = (j + 0.85 + (k > 0 ? 0.18 : 0)) / n;
      const x = t * length,
        y = yy(t),
        a = 0.78 + 0.44 * t + 0.08 * r();
      const l = (3 + min(17, length * 0.18) * sin((0.23 + 0.76 * t) * PI) ** 0.66) * (0.87 + 0.22 * r()),
        w = min(4, l * 0.22);
      c.save();
      const u = cos(a),
        v = sin(a);
      c.transform(l * u, -l * v * k, w * v, w * u * k, x, y);
      c.fillStyle = r() < 0.24 ? '#fffce6d7' : '#ddf4ece8';
      c.fill(leaflet);
      if (l > 9) {
        c.lineWidth = 0.51 / w;
        c.strokeStyle = VEIN;
        c.stroke(vein);
      }
      c.restore();
    }
  c.beginPath();
  c.moveTo(0, 1.25);
  c.quadraticCurveTo(length / 2, 0.7, length + 6, -fall);
  c.quadraticCurveTo(length / 2, -0.5, 0, -1.25);
  c.fillStyle = PAPER;
  c.fill();
  c.restore();
}

function frond(c) {
  const r = random(317);
  c.translate(238, 820);
  const size = 778,
    x = (t) => -37 * sin(PI * t) + 108 * t ** 4;
  const stemPath = new Path2D();
  stemPath.moveTo(0, 0);
  for (let i = 0; i <= 45; i++) {
    const t = i / 45;
    stemPath.lineTo(x(t) - 3.7 * (1 - t * 0.83), -size * t);
  }
  for (let i = 45; i >= 0; i--) {
    const t = i / 45;
    stemPath.lineTo(x(t) + 3.7 * (1 - t * 0.83), -size * t);
  }
  c.fillStyle = wash(c, 0, 0, 0, -size, '#9bd4e0', PAPER, '#deece3');
  c.fill(stemPath);
  for (let i = 0; i < 22; i++)
    for (const side of [-1, 1]) {
      const t = 0.126 + (i + 0.19 * side) / 25.3;
      const len =
        196 * Math.pow(sin((0.19 + (t - 0.1) * 0.91) * PI), 0.59) * (1.07 - 0.34 * t) * (0.9 + 0.115 * r());
      const rise = 0.27 + t ** 3 * 0.65 + side * (x(t + 0.04) - x(t)) * -0.023;
      place(c, x(t), -size * t, 0, 1, () => pinna(c, r, len, rise, side));
    }
  for (let i = 0; i < 14; i++) {
    const t = 0.96 + i * 0.0028;
    place(c, x(t), -size * t, 0, 1, () => pinna(c, r, 24 - i * 1.15, 1.03 + (i % 2) * 0.15, i % 2 ? 1 : -1));
  }
  for (let j = 0; j < 31; j++) oval(c, r() * 6 - 3, -r() * 684, r() * 1.3, 0.8, DEEP);
}

// Lunaria's papery partitions. The two lobes carry the seeds on the dark side.
export function pod(c, r, size, glint = 0, seeds = 5) {
  c.save();
  c.scale(size / 100, size / 100);
  const shell = 'M0 6C-30 -9 -53 -34 -47 -66C-43 -92 -16 -94 -1 -110C8 -92 43 -92 47 -64C51 -32 25 -7 0 6Z';
  brush(c, shell, wash(c, -38, -49, 38, -44, '#b0d4da79', '#dae7debd', '#bfe3e876', '#b6dddfa2'), PAPER, 1.3);
  brush(c, shell, bloom(c, -18 + glint * 28, -62, 53, '#fffce1cc', '#fffce14d', '#ffffea00'));
  c.save();
  c.clip(new Path2D(shell));
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? 1 : -1,
      t = r();
    c.beginPath();
    c.moveTo(0, -102 + r() * 4);
    c.bezierCurveTo(side * (19 + 36 * t), -87, side * (9 + 53 * t), -23, 0, 5);
    c.lineWidth = i % 5 === 0 ? 0.65 : 0.43;
    c.strokeStyle = i % 3 === 0 ? '#39669546' : '#ffffdf6d';
    c.stroke();
  }
  for (let i = 0; i < seeds; i++) {
    const a = (i * 0.65 + 0.4) * PI,
      t = r() * 0.8 + 0.2;
    const x = cos(a) * 31 * t,
      y = -52 + sin(a) * 31;
    oval(c, x, y, 5.8, 8.6, '#fbfff0a7', a, '#e8fecf99', 1.4);
    oval(c, x + 0.5, y, 4.1, 6.7, '#3463a291', a, '#45729962', 0.6);
    oval(c, x - 1.1, y - 1.8, 2.5, 4, '#7ab6cc97', a);
    stem(c, x, y, x * 0.2, y - 19, 0.74, -5, '#ffffdf91');
  }
  c.restore();
  stem(c, 0, 8, -1, -112, 0.9, 4, '#fffbe4a6');
  stem(c, -1, -108, 0, -116, 1.2, 0, PAPER);
  c.restore();
}
function honesty(c) {
  c.translate(218, 693);
  const r = random(49);
  const stemX = (t) => 70 * sin(4.2 * t) * t;
  for (let j = 0; j < 33; j++)
    stem(c, stemX(j / 33), -j * 17, stemX((j + 1) / 33), -(j + 1) * 17, 3.7 - (2.8 * j) / 33);
  for (let j = 0; j < 12; j++) {
    const t = 0.15 + j * 0.072,
      k = j % 2 ? 1 : -1;
    const x = stemX(t),
      y = -561 * t;
    const w = k * (45 + 55 * r()) * (1 - t ** 5),
      h = 23 + 59 * r(),
      a = atan2(w, h);
    stem(c, x, y, x + w, y - h, 1 + r(), k * 22);
    place(c, x + w, y - h, a * 0.66, 1, () => pod(c, r, 72 + 28 * r() - 26 * t));
  }
  place(c, stemX(1), -561, -0.33, 1, () => pod(c, r, 79));
}

function umbel(c, r, x, y, width, thick) {
  const n = Math.ceil(width * 0.14);
  for (let j = 0; j < n; j++) {
    const t = ((j + 0.5) / n) * TAU;
    const d = width * (0.18 + 0.29 * Math.sqrt(r()));
    const cx = x + d * cos(t),
      cy = y + d * sin(t) * 0.47 - 0.125 * width;
    stem(c, x, y + width * 0.26, cx, cy, thick * (0.4 + r() * 0.65), 7 * (r() - 0.5), SHADOW);
    for (let k = 0; k < 17; k++) {
      const a = k * 2.4,
        d2 = Math.sqrt(k) * width * 0.024;
      const X = cx + cos(a) * d2,
        Y = cy + sin(a) * d2 * 0.66;
      stem(c, cx, cy + 8, X, Y, 0.52, 0.4, SHADOW);
      const l = width * 0.0057 * (0.5 + r());
      if (k % 2 === 0) oval(c, X, Y, l * 1.65, l, PAPER, a);
      else
        for (let i = 0; i < 5; i++)
          oval(c, X + cos((TAU * i) / 5) * l, Y + sin((TAU * i) / 5) * l, l, 0.81 * l, PAPER, a);
      oval(c, X + 0.7, Y + 0.9, l * 0.4, l * 0.38, VEIN, a);
    }
  }
}
function lace(c) {
  const r = random(489);
  c.translate(207, 588);
  stem(c, 0, 0, -34, -352, 3.1, -20);
  stem(c, -21, -124, 129, -237, 1.5, 6);
  stem(c, -40, -240, -128, -289, 1.55, -10);
  umbel(c, r, 117, -271, 174, 0.84);
  umbel(c, r, -137, -320, 117, 0.74);
  umbel(c, r, -34, -427, 288, 1.13);
  for (let i = 0; i < 18; i++) {
    const a = 1.8 + r() * 2.7;
    stem(c, -32, -351, -32 + cos(a) * 63, -351 + sin(a) * 28, 0.7, -5);
  }
}
function oat(c) {
  const r = random(299);
  c.translate(110, 535);
  for (const [x, y, t] of [
    [-7, -492, 0.06],
    [66, -383, 0.31],
    [-73, -323, -0.26],
  ]) {
    stem(c, 0, 0, x, y, 1.86, -36);
    for (let i = 0; i < 22; i++) {
      const a = (i % 2 ? -1 : 1) * (0.33 + (0.55 * i) / 22) + t;
      const xx = x - (20 * i) / 22,
        yy = y + i * 7,
        w = sin(a) * 19,
        h = cos(a) * 23;
      stem(c, xx, yy, xx + w, yy - h, 0.71, -0.6);
      oval(c, xx + w, yy - h, 2.3 + r(), 7.2, PAPER, a);
      stem(c, xx + w, yy - h, xx + w * 1.25, yy - h - 13, 0.51);
    }
  }
}

// An impression is printed from the foot of the specimen upwards.
export function preserve() {
  const catalogue = {
    ginkgo: [500, 428, ginkgo],
    poppy: [420, 420, poppy],
    fern: [470, 840, frond],
    silver: [436, 704, honesty],
    lace: [420, 600, lace],
    oat: [220, 540, oat],
  };
  const sources = new Map();
  function get(type) {
    if (!sources.has(type)) {
      const [width, height, make] = catalogue[type];
      sources.set(type, paper(width, height, make, compact ? 0.8 : 1.2));
    }
    return sources.get(type);
  }
  function stamp(c, type, x, y, length, angle = 0, alpha = 1, flip = 1) {
    const image = get(type),
      w = (image.width / image.height) * length;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip, 1);
    c.globalAlpha *= alpha;
    c.drawImage(image, -w * 0.5, -length, w, length);
    c.restore();
  }
  return { stamp, get };
}
