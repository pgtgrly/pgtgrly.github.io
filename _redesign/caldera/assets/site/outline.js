/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The outline of the name, from the world's own typeface: for each place how far it is from the edge of a letter, inside above
// 0. So any name can be built out of stones.
import { font } from './faces.js';
import { min, max } from './paintbox.js';

const { sqrt } = Math;

const DOTS = 3.2; // dots in a unit
export const TALL = 19, // a letter
  GAP = 4.6, // between the rows
  LETTER = 1.15, // between two letters
  MOST = 63; // no row is wider

export function* outline(rows) {
  const W = 104 * DOTS,
    H = 62 * DOTS,
    canvas = Object.assign(document.createElement('canvas'), { width: Math.round(W), height: Math.round(H) }),
    c = canvas.getContext('2d', { willReadFrequently: true });
  const w = canvas.width,
    h = canvas.height;
  c.font = font(200, 400);
  const tall = c.measureText('N').actualBoundingBoxAscent,
    all = rows.length * TALL + (rows.length - 1) * GAP,
    letters = [];
  rows.forEach((row, i) => {
    const parts = [...row].map((letter) => {
      const m = c.measureText(letter);
      return { letter, left: m.actualBoundingBoxLeft, wide: m.actualBoundingBoxLeft + m.actualBoundingBoxRight }; // prettier-ignore
    });
    const k = TALL / tall,
      full = parts.reduce((s, p) => s + p.wide * k + LETTER, -LETTER),
      narrow = min(1, MOST / full),
      base = all / 2 - TALL - i * (TALL + GAP);
    let x = (-full * narrow) / 2;
    for (const p of parts) {
      c.save();
      c.translate(w / 2 + x * DOTS, h / 2 - base * DOTS);
      c.scale(k * narrow * DOTS, k * DOTS);
      c.fillText(p.letter, p.left, 0);
      c.restore();
      letters.push({ x: x + (p.wide * k * narrow) / 2, y: base + TALL / 2, wide: p.wide * k * narrow, row: i });
      x += (p.wide * k + LETTER) * narrow;
    }
  });
  yield;
  // two rounds down and up again: each dot asks its neighbours which piece of the edge is nearest
  const ink = c.getImageData(0, 0, w, h).data;
  canvas.width = canvas.height = 0;
  const ex = new Float32Array(w * h).fill(1e6),
    ey = new Float32Array(w * h),
    on = (k) => ink[k * 4 + 3] / 255;
  for (let y = 0; y < h - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const k = y * w + x,
        a = on(k),
        b = on(k + 1),
        d = on(k + w);
      if (a > 0.5 !== b > 0.5) [ex[k], ey[k]] = [x + (a - 0.5) / (a - b), y];
      if (a > 0.5 !== d > 0.5) [ex[k], ey[k]] = [x, y + (a - 0.5) / (a - d)];
    }
  yield;
  const far = (i, x, y) => (ex[i] - x) ** 2 + (ey[i] - y) ** 2;
  for (let n = 0; n < 2; n++) {
    const e = n ? -1 : 1;
    for (let j = 1; j < h - 1; j++) {
      const y = n ? h - 1 - j : j;
      for (let i = 1; i < w - 1; i++) {
        const x = n ? w - 1 - i : i,
          k = y * w + x;
        let best = far(k, x, y);
        for (const q of [k - e, k - e * w, k - e * w - 1, k - e * w + 1, k + e]) {
          if (ex[q] > 1e5) continue;
          const d = far(q, x, y);
          if (d < best) [best, ex[k], ey[k]] = [d, ex[q], ey[q]];
        }
      }
    }
    yield;
  }
  const dist = new Float32Array(w * h);
  for (let k = 0; k < w * h; k++) dist[k] = (min(60, sqrt(far(k, k % w, (k / w) | 0))) * (on(k) > 0.5 ? 1 : -1)) / DOTS; // prettier-ignore
  const at = (x, y) => {
    const u = min(w - 1.01, max(0, w / 2 + x * DOTS)),
      v = min(h - 1.01, max(0, h / 2 - y * DOTS)),
      i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      k = j * w + i;
    return (dist[k] * (1 - a) + dist[k + 1] * a) * (1 - b) + (dist[k + w] * (1 - a) + dist[k + w + 1] * a) * b;
  };
  return { at, letters };
}
