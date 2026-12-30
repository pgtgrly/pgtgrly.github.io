/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Places for fireflies inside letters: written big in the face of the headings, then strewn with dots that keep their
// distance, close to the middle of each stroke. In px of the window.
import { level } from './stage/levels.js';
import { font } from './faces.js';
import { random, max, min } from './paintbox.js';

const FINE = level.now === 'full' ? 112 : 80, // dots of the letters' height that is looked at
  known = new Map(); // it takes a while, and a window that changes its size only needs them larger or smaller
const nameOf = (rows, many, { seed = 41, lead = 1.02 } = {}) => [...rows, many, seed, lead].join('|');

// finds them out ahead of time, a piece at a time
export function* learn(rows, many, how) {
  const key = nameOf(rows, many, how);
  if (!known.has(key)) known.set(key, yield* strewn(rows, many, how));
}

// `rows` are the lines of the text, `box` is { x, y, w, h } with x, y its corner. Gives { dots: [[x, y], …], thick, boxes }
export function written(rows, box, many, how) {
  for (const step = learn(rows, many, how); !step.next().done;);
  const { W, H, wide, tall, out, gap } = known.get(nameOf(rows, many, how)),
    k = min(box.w / wide, box.h / tall),
    x0 = box.x + (box.w - W * k) / 2,
    y0 = box.y + (box.h - H * k) / 2;
  return {
    dots: out.map(([x, y]) => [x0 + x * k, y0 + y * k]),
    gap: gap * k,
    x: x0,
    y: y0,
    w: W * k,
    h: H * k,
  };
}

function* strewn(rows, many, { seed = 41, lead = 1.02 } = {}) {
  const canvas = document.createElement('canvas'),
    c = canvas.getContext('2d', { willReadFrequently: true });
  c.font = font(FINE, 800);
  const sizes = rows.map((row) => c.measureText(row)),
    high = max(...sizes.map((m) => m.actualBoundingBoxAscent)),
    wide = max(...sizes.map((m) => m.width));
  const W = (canvas.width = Math.ceil(wide + 8)),
    line = high * lead * 1.18,
    H = (canvas.height = Math.ceil(high + line * (rows.length - 1) + 12));
  c.font = font(FINE, 800);
  c.textAlign = 'center';
  rows.forEach((row, i) => c.fillText(row, W / 2, high + 4 + i * line));
  const dots = c.getImageData(0, 0, W, H).data;
  canvas.width = canvas.height = 1;
  yield;
  // how deep in a stroke each dot is: two sweeps, there and back. The middle of the strokes comes first, so the lights stand
  // along the letters as a hand would have set them
  const deep = new Float32Array(W * H);
  for (let k = 0; k < W * H; k++) deep[k] = dots[k * 4 + 3] > 120 ? 1e3 : 0;
  const closer = (k, j, d) => deep[j] + d < deep[k] && (deep[k] = deep[j] + d);
  for (let y = 1; y < H - 1; y++)
    for (let k = y * W + 1; k < (y + 1) * W - 1; k++)
      if (deep[k])
        (closer(k, k - 1, 1), closer(k, k - W, 1), closer(k, k - W - 1, 1.41), closer(k, k - W + 1, 1.41));
  for (let y = H - 2; y > 0; y--)
    for (let k = (y + 1) * W - 2; k > y * W; k--)
      if (deep[k])
        (closer(k, k + 1, 1), closer(k, k + W, 1), closer(k, k + W + 1, 1.41), closer(k, k + W - 1, 1.41));
  yield;
  const r = random(seed),
    places = [];
  let ink = 0;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x,
        d = deep[k];
      if (!d) continue;
      ink++;
      if (d < 1.9) continue;
      const ridge = d >= deep[k - 1] && d >= deep[k + 1] ? 1 : d >= deep[k - W] && d >= deep[k + W] ? 1 : 0;
      if (ridge || r() < 0.1) places.push([x, y, (ridge ? 40 : 0) + d + r() * 3]);
    }
  places.sort((a, b) => b[2] - a[2]);
  // as many as there are lights, as far apart as they can be
  let gap = Math.sqrt(ink / many) * 1.5,
    out = [];
  for (let turn = 0; turn < 12; turn++) {
    out = [];
    const cell = gap / 1.42,
      cols = Math.ceil(W / cell) + 5,
      // whose place each cell is, with two empty cells all round
      taken = new Int32Array(cols * (Math.ceil(H / cell) + 5)).fill(-1);
    for (const p of places) {
      const k = ((p[1] / cell) | 0) * cols + ((p[0] / cell) | 0) + 2 * cols + 2;
      let free = true;
      for (let j = k - 2 * cols; j <= k + 2 * cols && free; j += cols)
        for (let i = j - 2; i <= j + 2; i++) {
          if (taken[i] < 0) continue;
          const q = out[taken[i]],
            x = q[0] - p[0],
            y = q[1] - p[1];
          if (x * x + y * y < gap * gap) {
            free = false;
            break;
          }
        }
      if (!free) continue;
      taken[k] = out.length;
      out.push(p);
    }
    if (out.length >= many * 0.97) break;
    yield;
    gap *= 0.94;
  }
  return { W, H, wide, tall: high * (1 + (rows.length - 1) * lead * 1.18), out: out.slice(0, many), gap };
}
