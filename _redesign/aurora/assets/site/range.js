/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ridgelines break into smaller and smaller ridges. A shoulder tends
// to run toward the valley, so run a displaced sample of that profile
// down each face to find the snow, the rock and the light they catch.
import { paper, random, min, sin } from './paintbox.js';

import { granite } from './granite.js';

const width = 1900,
  height = 355;
const near = [
  [0, 132],
  [121, 261],
  [183, 227],
  [261, 305],
  [386, 144],
  [490, 173],
  [684, 43],
  [789, 75],
  [888, 2],
  [1008, 0],
  [1100, 57],
  [1179, 29],
  [1329, 195],
  [1370, 160],
  [1488, 243],
  [1543, 211],
  [1682, 329],
  [1781, 191],
  [1900, 235],
];
const far = [
  [0, 238],
  [161, 171],
  [274, 207],
  [380, 153],
  [513, 250],
  [655, 159],
  [780, 210],
  [816, 184],
  [874, 199],
  [959, 97],
  [1087, 188],
  [1191, 206],
  [1277, 152],
  [1360, 271],
  [1469, 138],
  [1619, 190],
  [1722, 221],
  [1900, 112],
];

function scramble(r, out, i, j, a, b) {
  out[i] = a;
  if (j - i <= 1) return;
  const mid = (i + j) >> 1;
  const alt = 0.5 * (a + b) + (r() + r() - 1) * 0.84 * (j - i) ** 0.83;
  scramble(r, out, i, mid, a, alt);
  scramble(r, out, mid, j, alt, b);
}

function horizon(r, peaks) {
  const out = new Float32Array(width);
  for (let j = 1; j < peaks.length; j++) {
    const [x, y] = peaks[j - 1],
      [X, Y] = peaks[j];
    scramble(r, out, x, X, y, Y);
  }
  return out;
}
function ridge(c, close, scale, w, h) {
  const r = random(close ? 2917 : 601);
  const spine = horizon(r, close ? near : far);
  const top = new Float32Array(w);
  for (let x = 0; x < w; x++) top[x] = spine[min(width - 1, (x / scale) | 0)] * scale;
  granite(c, top, h, close, r, scale);
}
export function crags(compact = false) {
  return [false, true].map((close) => {
    const d = (compact ? 0.64 : 1) * (close ? 0.9 : 0.68);
    const w = Math.ceil(width * d),
      h = Math.ceil(height * d);
    return paper(w, h, (c) => ridge(c, close, d, w, h));
  });
}
export function fjord(c, b, W, H, u) {
  const h = min(0.52 * H, 0.305 * W + 0.165 * H);
  const edge = sin(0.83 * u);
  const w = W * 1.13,
    left = -W * (0.065 + 0.041 * edge);
  c.drawImage(b[0], -W * (0.045 + 0.031 * edge), H - h * 0.82, W * 1.09, h * 0.82 + 1);
  c.drawImage(b[1], left, H - h, w, h + 1);
}
