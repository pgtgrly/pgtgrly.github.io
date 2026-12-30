/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name as a key with teeth on both edges. The upper row stands on the middle rib and its heads are the upper teeth. The
// lower row hangs from the rib and its feet are the lower teeth. Pins stand on both.
import { shape } from './letters.js';
import { nameRows } from './words.js';
import { max, min, abs } from './paintbox.js';

export const RIB = 5, // half of the middle rib
  REACH = 172, // from the middle to the tip, and to the shoulder
  RIM = 6; // the gold edge round the teeth
// width, height, and what is special about it: in this lock no two neighbours are cut alike
const UPPER = [
  [46, 92],
  [50, 107],
  [54, 118],
  [51, 92, { rise: 12 }],
  [54, 112],
  [52, 88, { rise: 13 }],
];
const LOWER = [
  [74, 106],
  [76, 92, { left: 20, right: 6 }],
  [73, 96, { foot: 14 }],
  [74, 108],
];
const GAPS = [
  [6, 0, 1, 7, 0],
  [2, 6, 7],
];
// other names get letters of one width
const cuts = (row, own, wide, tall) =>
  row.length === own.length
    ? own
    : [...row].map((_, i) => [min(76, (2 * REACH - 24) / row.length - 6), tall + ((i * 17) % 23)]);

function set(row, cut, gaps, k) {
  const list = cuts(row, cut, 50, 92);
  const gap = (i) => gaps[i] ?? 6,
    long = list.reduce((sum, [w], i) => sum + w + (i ? gap(i - 1) : 0), 0);
  let x = -long / 2;
  return list.map(([w, h, how], i) => {
    if (i) x += gap(i - 1);
    const y = k < 0 ? -RIB - h : RIB;
    const it = { letter: row[i], x, y, w, h, row: k, parts: shape(row[i], w, h, how) };
    x += w;
    return it;
  });
}
export const letters = [...set(nameRows[0], UPPER, GAPS[0], -1), ...set(nameRows[1], LOWER, GAPS[1], 1)];

// How far the teeth reach at each x, from the middle: looked up in a small print of the letters
const N = REACH * 2 + 1;
function edge(k) {
  const c = Object.assign(document.createElement('canvas'), { width: N, height: 150 }).getContext('2d', {
    willReadFrequently: true,
  });
  c.setTransform(1, 0, 0, k, REACH, 0);
  for (const l of letters.filter((a) => a.row === k)) {
    c.save();
    c.translate(l.x, l.y);
    for (const { p, up } of l.parts) if (up) c.fill(new Path2D(p));
    c.restore();
  }
  const { data } = c.getImageData(0, 0, N, 150);
  c.canvas.width = 0;
  const raw = Array.from({ length: N }, (_, x) => {
    for (let y = 149; y > 0; y--) if (data[(y * N + x) * 4 + 3] > 120) return y;
    return 0;
  });
  // teeth are cut with a file: no flank is steeper than this, and no valley deeper than half way
  return raw.map((_, x) => {
    let best = 62;
    for (let d = -46; d <= 46; d++) {
      const y = raw[x + d];
      if (y) best = max(best, y + RIM - max(0, abs(d) - RIM * 0.6) * 1.55);
    }
    // the tip runs out to a point, and the shoulder stands straight
    return min(best, 34 + x * 4.6);
  });
}
const teeth = { [-1]: edge(-1), 1: edge(1) };
// row -1 is the upper edge. Beyond the shoulder the key goes on as its shank
export function tooth(row, x) {
  const at = x + REACH;
  if (at < 0) return 0;
  if (at >= N - 1) return teeth[row][N - 1];
  const i = Math.floor(at);
  return teeth[row][i] + (teeth[row][i + 1] - teeth[row][i]) * (at - i);
}
// where the pins stand
const heads = (row, places) =>
  places.map(([i, part]) => {
    const l = letters.filter((a) => a.row === row)[i];
    return l ? { row, x: l.x + l.w * part } : null;
  });
export const pins = [
  ...heads(-1, [
    [0, 0.42],
    [1, 0.42],
    [2, 0.48],
    [3, 0.84],
    [4, 0.48],
    [5, 0.26],
    [5, 0.83],
  ]),
  ...heads(1, [
    [0, 0.5],
    [1, 0.17],
    [1, 0.8],
    [2, 0.18],
    [2, 0.87],
    [3, 0.5],
  ]),
].filter(Boolean);

// the outline of the whole blade, `by` further in
export function outline(by = 0) {
  const top = [],
    low = [];
  for (let x = -REACH + by; x <= REACH; x += 1.5) {
    top.push(`${x.toFixed(1)} ${(-tooth(-1, x) + by * 1.25).toFixed(1)}`);
    low.push(`${x.toFixed(1)} ${(tooth(1, x) - by * 1.25).toFixed(1)}`);
  }
  return `M${top.join('L')}L${low.reverse().join('L')}Z`;
}
