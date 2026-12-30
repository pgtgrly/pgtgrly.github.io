/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters and other figures as places for spots: one behind the other along each line, with a gap between them, so that
// each spot can still be seen as what it is. Everything is in metres on the rock, y up.
import { cos, sin, hypot, PI, min, max } from './paintbox.js';

const bow = (x, y, w, h, from, to, n = 18) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * PI) / 180;
    return [x + w * cos(a), y + h * sin(a)];
  });
// one stroke of the hand after the other, in a box of 1 by 1
const HAND = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.21, 0.33], [0.79, 0.33]]],
  B: [[[0, 0], [0, 1], ...bow(0.52, 0.76, 0.42, 0.24, 90, -90), [0, 0.52]], [[0.52, 0.52], ...bow(0.55, 0.26, 0.45, 0.26, 90, -90), [0, 0]]],
  C: [bow(0.54, 0.5, 0.54, 0.5, 48, 312, 30)],
  D: [[[0, 0], [0, 1], ...bow(0.42, 0.5, 0.58, 0.5, 90, -90, 26), [0, 0]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.82, 0.52]]],
  F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.52], [0.82, 0.52]]],
  G: [[...bow(0.53, 0.5, 0.53, 0.5, 46, 332, 32), [1, 0.44], [0.6, 0.44]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.52], [1, 0.52]]],
  I: [[[0.5, 0], [0.5, 1]]],
  J: [[[0.85, 1], ...bow(0.45, 0.3, 0.4, 0.3, 0, -170)]],
  K: [[[0, 0], [0, 1]], [[1, 1], [0, 0.4]], [[0.3, 0.58], [1, 0]]],
  L: [[[0, 1], [0, 0], [1, 0]]],
  M: [[[0, 0], [0, 1], [0.5, 0.36], [1, 1], [1, 0]]],
  N: [[[0, 0], [0, 1], [1, 0], [1, 1]]],
  O: [bow(0.5, 0.5, 0.5, 0.5, 90, 450, 36)],
  P: [[[0, 0], [0, 1], ...bow(0.5, 0.72, 0.5, 0.28, 90, -90), [0, 0.44]]],
  Q: [bow(0.5, 0.5, 0.5, 0.5, 90, 450, 36), [[0.62, 0.26], [1, 0]]],
  R: [[[0, 0], [0, 1], ...bow(0.5, 0.73, 0.5, 0.27, 90, -90), [0, 0.46]], [[0.44, 0.46], [1, 0]]],
  S: [[...bow(0.5, 0.74, 0.48, 0.26, 30, 270, 20), ...bow(0.5, 0.25, 0.5, 0.25, 90, -150, 20)]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
  U: [[[0, 1], ...bow(0.5, 0.3, 0.5, 0.3, 180, 360), [1, 1]]],
  V: [[[0, 1], [0.5, 0], [1, 1]]],
  W: [[[0, 1], [0.24, 0], [0.5, 0.7], [0.76, 0], [1, 1]]],
  X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]],
  Y: [[[0, 1], [0.5, 0.46], [1, 1]], [[0.5, 0.46], [0.5, 0]]],
  Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]],
}; // prettier-ignore

// Places along one line, `gap` apart. The first and the last one stand on its ends
function along(line, gap, side, out, from) {
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(far[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const long = far[far.length - 1],
    many = max(1, Math.round(long / gap));
  for (let k = 0, i = 1; k <= many; k++) {
    const at = (long * k) / many;
    while (i < far.length - 1 && far[i] < at) i++;
    const step = far[i] - far[i - 1] || 1,
      t = (at - far[i - 1]) / step,
      [ax, ay] = line[i - 1],
      [bx, by] = line[i];
    const x = ax + t * (bx - ax) - (side * (by - ay)) / step,
      y = ay + t * (by - ay) + (side * (bx - ax)) / step;
    let free = true;
    for (let j = from; j < out.length && free; j++) free = hypot(out[j][0] - x, out[j][1] - y) > gap * 0.8;
    if (free) out.push([x, y]);
  }
}
export function lines(strokes, gap, rows = 1, out = []) {
  const from = out.length;
  for (let r = 0; r < rows; r++)
    for (const line of strokes) along(line, gap, (r - (rows - 1) / 2) * gap * 0.95, out, from);
  return out;
}
// Words in a box { x, y (its middle), w, h }: each row as wide as the box, and as high as its letters may be for that
export function words(rows, box, { gap, thick = 1, leading = 0.2, slim = 3.1, most = 1.1 }) {
  const out = [],
    room = 0.36, // between two letters, in parts of a letter
    list = rows.filter(Boolean),
    even = box.h / (list.length + (list.length - 1) * leading);
  const across = (n, w) => w * (n + (n - 1) * room);
  const sizes = list.map((row) => {
    const w = min(box.w / across(row.length, 1), even * most);
    return [w, min(even, w * slim)];
  });
  let foot = box.y + (sizes.reduce((sum, [, h]) => sum + h, 0) + even * leading * (list.length - 1)) / 2;
  list.forEach((row, r) => {
    const [w, h] = sizes[r];
    foot -= h;
    [...row].forEach((letter, i) => {
      const x = box.x - across(row.length, w) / 2 + w * i * (1 + room);
      lines(
        (HAND[letter] ?? HAND.O).map((line) => line.map(([a, b]) => [x + a * w, foot + b * h])),
        gap,
        thick,
        out,
      );
    });
    foot -= even * leading;
  });
  return out;
}
// Exactly n places: some left out where there are too many. Where there are too few, the others share a place with one that
// is there. With `spare`, a box, a few of them lie loosely in that, and the rest look at the ground, where nobody sees them
export function exactly(places, n, random, spare) {
  const out = places.slice(),
    m = out.length;
  while (out.length > n) out.splice(Math.floor(random() * out.length), 1);
  while (out.length < n) {
    const k = out.length - m;
    if (!spare) out.push([...places[(k * 7) % m]]);
    else if (k < 34)
      out.push([
        spare.x + (((k * 0.7549) % 1) - 0.5) * spare.w,
        spare.y + (((k * 0.5698 + 0.21) % 1) - 0.5) * spare.h,
      ]);
    else out.push([spare.x + (((k * 0.7549) % 1) - 0.5) * spare.w, -30]);
  }
  return out;
}
