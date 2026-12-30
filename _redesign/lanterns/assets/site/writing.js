/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where lanterns have to be to write something: one behind the other along each stroke of a letter, exactly where the heading
// of the page has that letter.
import { cos, sin, hypot, PI, max } from './paintbox.js';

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

// places along one line, `gap` apart. The first and the last one stand on its ends
function along(line, gap, side, out, from) {
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(far[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const all = far.at(-1),
    many = max(1, Math.round(all / gap));
  for (let k = 0, i = 1; k <= many; k++) {
    const at = (all * k) / many;
    while (i < far.length - 1 && far[i] < at) i++;
    const step = far[i] - far[i - 1] || 1,
      t = (at - far[i - 1]) / step,
      [ax, ay] = line[i - 1],
      [bx, by] = line[i];
    const x = ax + t * (bx - ax) - (side * (by - ay)) / step,
      y = ay + t * (by - ay) + (side * (bx - ax)) / step;
    let free = true;
    for (let j = from; j < out.length && free; j++) free = hypot(out[j][0] - x, out[j][1] - y) > gap * 0.72;
    if (free) out.push([x, y]);
  }
}

// `gap` in px, and how many rows of lanterns one stroke has. Gives [x, y] in the window
export function letters(heading, { gap, rows = 1 }) {
  const font = getComputedStyle(heading),
    walk = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT),
    range = document.createRange(),
    c = document.createElement('canvas').getContext('2d'),
    out = [];
  c.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
  for (let n; (n = walk.nextNode());)
    [...n.data].forEach((as, i) => {
      const letter = as.normalize('NFD').toUpperCase()[0],
        strokes = HAND[letter];
      if (!strokes) return;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const r = range.getBoundingClientRect(),
        m = c.measureText(letter);
      if (!r.width) return;
      const base =
          r.top +
          (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 +
          m.fontBoundingBoxAscent,
        // the line runs in the middle of the stroke, so a little inside the letter
        w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
        h = m.actualBoundingBoxAscent,
        thin = h * 0.045;
      const lines = strokes.map((line) =>
        line.map(([a, b]) => [
          r.left - m.actualBoundingBoxLeft + thin + a * (w - 2 * thin),
          base - thin - b * (h - 2 * thin),
        ]),
      );
      const from = out.length;
      for (let q = 0; q < rows; q++)
        for (const line of lines) along(line, gap, (q - (rows - 1) / 2) * gap * 0.95, out, from);
    });
  return out;
}
