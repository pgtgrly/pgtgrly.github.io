/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, laid out on the shell so that no letter lies over the seam: each row is split in its middle, and the halves reach
// from the seam to the same distance on both sides. Given back as how far each place is from the edge of a letter.
import { font } from './faces.js';
import { max, min } from './paintbox.js';

const FAR = 1e9;
// squared distance to the nearest zero, along one line (Felzenszwalb and Huttenlocher)
function line(f, from, step, n, d, v, z) {
  let k = 0;
  v[0] = 0;
  z[0] = -FAR;
  z[1] = FAR;
  for (let q = 0; q < n; q++) d[q] = f[from + q * step];
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const r = v[k];
      s = (d[q] - d[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = FAR;
  }
  for (let q = 0, k1 = 0; q < n; q++) {
    while (z[k1 + 1] < q) k1++;
    const r = v[k1];
    f[from + q * step] = d[r] + (q - r) * (q - r);
  }
}
function* spread(f, w, h) {
  const n = max(w, h),
    d = new Float64Array(n),
    v = new Uint16Array(n),
    z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    line(f, x, w, h, d, v, z);
    if (x % 96 === 95) yield;
  }
  for (let y = 0; y < h; y++) {
    line(f, y * w, 1, w, d, v, z);
    if (y % 96 === 95) yield;
  }
}

// rows: words. wide: from the outer edge of the first letter to that of the last, in the shell's own measure. high: a letter
export function* lettered(rows, { w, h, box, wide, high, gap = 0.17, apart = 0.36 }) {
  const paper = document.createElement('canvas');
  Object.assign(paper, { width: w, height: h });
  const c = paper.getContext('2d', { willReadFrequently: true }),
    per = w / box[2],
    all = rows.filter(Boolean);
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineJoin = 'round';
  c.textBaseline = 'alphabetic';
  c.font = font(100);
  const size = c.measureText('H'),
    cap = size.actualBoundingBoxAscent || 70;
  // the longest row reaches all the way, the others as far as their letters need, but never far less
  const widest = max(...all.map((r) => c.measureText(r).width));
  all.forEach((row, i) => {
    const reach = (wide / 2) * min(1, max(0.8, (c.measureText(row).width / widest) * 1.16)),
      base =
        (box[3] / 2 - (all.length * high + (all.length - 1) * apart) / 2 + (i + 1) * high + i * apart) * per,
      middle = Math.ceil(row.length / 2);
    [row.slice(0, middle), row.slice(middle)].forEach((part, k) => {
      if (!part) return;
      // each letter by itself: as wide as it is, with the same air between any two
      const air = 0.15 * per,
        sizes = [...part].map((l) => c.measureText(l)),
        ink = sizes.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
        room = (reach - gap) * per - air * (part.length - 1),
        sx = room / ink.reduce((a, b) => a + b, 0),
        sy = (high * per) / cap;
      let x = w / 2 + (k ? gap : -reach) * per;
      [...part].forEach((l, q) => {
        c.save();
        c.translate(x + sizes[q].actualBoundingBoxLeft * sx, base);
        c.scale(sx, sy);
        c.lineWidth = 3.4; // a little heavier than it was drawn, so that thin strokes stand up out of the ground
        c.strokeText(l, 0, 0);
        c.fillText(l, 0, 0);
        c.restore();
        x += ink[q] * sx + air;
      });
    });
  });
  yield;
  const { data } = c.getImageData(0, 0, w, h),
    out = new Float64Array(w * h),
    inside = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = data[i * 4 + 3] / 255;
    out[i] = a >= 1 ? 0 : a <= 0 ? FAR : max(0, 0.5 - a) ** 2;
    inside[i] = a >= 1 ? FAR : a <= 0 ? 0 : max(0, a - 0.5) ** 2;
  }
  yield;
  yield* spread(out, w, h);
  yield* spread(inside, w, h);
  const d = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++)
    d[i] = max(0, min(255, 255 * (0.5 + (Math.sqrt(inside[i]) - Math.sqrt(out[i])) / per)));
  paper.width = paper.height = 0;
  return d;
}
