/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters laid in grains: the box of a word gives its size, and each letter has a stuff of its own.
import { ink, write } from '../kit/strokes.js';
import { M } from '../look/stuff.js';

const canvas = document.createElement('canvas');
export const pen = canvas.getContext('2d', { willReadFrequently: true });
export const sheet = (w, h) => {
  canvas.width = w;
  canvas.height = h;
  pen.clearRect(0, 0, w, h);
};
export const pixels = () => pen.getImageData(0, 0, canvas.width, canvas.height).data;

// the hollow of a glass letter: every place at least k away from its edge
function hollow(a, w, h, k) {
  const out = new Uint8ClampedArray(a.length);
  const wide = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    let run = 0;
    for (let x = 0; x < w; x++) {
      run = a[(x + y * w) * 4 + 3] > 127 ? run + 1 : 0;
      if (run > k * 2) wide[x - k + y * w] = 1;
    }
  }
  for (let x = 0; x < w; x++) {
    let run = 0;
    for (let y = 0; y < h; y++) {
      run = wide[x + y * w] ? run + 1 : 0;
      if (run > k * 2) out[(x + (y - k) * w) * 4 + 3] = 255;
    }
  }
  return out;
}

/* one word: { text, name, gap, thick, stuff: [[what] or [glass, what is in it, its dye]], x0, y0, x1, y1 } */
export function lay(grid, word) {
  const { st, home, W, S, R } = grid;
  const t = write([word.text], { height: 1, gap: word.gap ?? 0.2 });
  const bw = Math.ceil(word.x1 - word.x0);
  const bh = Math.ceil(word.y1 - word.y0);
  const wd = Math.min(bh * (word.thick || 0.21), (bw / t.box.w) * 0.24);
  const wall = Math.max(4, Math.round(3.6 * S));
  const [w, h] = [bw + 4, bh + 4];
  const X = (word.x0 | 0) - 2;
  const Y = (word.y0 | 0) - 2;
  const placed = [];
  t.letters.forEach((_, k) => {
    const pick = t.strokes.map((s, i) => i).filter((i) => t.of[i] === k);
    const one = { ...t, strokes: pick.map((i) => t.strokes[i]), of: pick.map(() => k) };
    sheet(w, h);
    ink(pen, one, w / 2, h / 2, (bw - wd) / t.box.w, bh - wd, wd);
    const full = pixels();
    const [id, fill, dye = 0] = word.stuff[k % word.stuff.length];
    const inside = fill ? hollow(full, w, h, wall) : null;
    let low = 1e9;
    let high = -1;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const n = (x + y * w) * 4 + 3;
        if (full[n] < 128) continue;
        const m = (X + x + (Y + y) * W) * 4;
        if (st[m] === M.rock) st[m] = home[m] = M.air;
        if (inside?.[n] > 127) grid.put(X + x, Y + y, fill, -1, (dye << 1) | ((R() * 2) | 0));
        else grid.put(X + x, Y + y, id);
        if (x < low) low = x;
        if (x > high) high = x;
      }
    placed.push({ x0: X + low, x1: X + high, y0: Y + 2, y1: Y + 2 + bh, cx: X + (low + high) / 2 });
  });
  (grid.marks[word.name] ??= []).push(...placed);
}
