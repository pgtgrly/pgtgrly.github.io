/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A short loop for the pages behind the front one: a word, or two slopes.
import { mix } from '../kit/shape.js';
import { LETTER } from './letters.js';
import { Track, GAP } from './track.js';
import { BACK } from './lay.js';

export function mini(word) {
  const H = 8,
    xs = 7.7,
    gap = 2.15,
    tr = new Track(),
    W = word ? [...word].reduce((a, c) => a + LETTER[c][0] * xs + gap, -gap) : 30,
    left = -W / 2,
    M = { H, W, left, liftX: -40, narrow: false, letters: [], track: tr, bottom: 0, C: [] },
    pts = [];
  let x = left;
  if (word)
    for (const c of word) {
      const [wd, p] = LETTER[c];
      for (const q of p) pts.push([x + q[0] * xs, q[1] * H, q[2] * -BACK]);
      x += wd * xs + gap;
    }
  const y1 = word ? H + 2.4 : 8.6;
  tr.v = 6;
  tr.mark('name');
  if (word)
    tr.rail(
      [
        [-40, y1 + 2.6, -0.9],
        [left - 3, y1 - 0.5, -0.9],
        [left - 0.2, H + 0.6, -0.5],
        ...pts,
        [left + W + 2.4, pts.at(-1)[1] > 4 ? H - 1.4 : -0.6, -1.4],
        [42, pts.at(-1)[1] > 4 ? 4 : -2.4, -1.4],
        [44, -5, -1.4],
      ],
      { r: 0.62, face: true, vmin: 4.2, drag: 0.004, style: 1 },
    );
  else
    tr.rail(
      [
        [-40, 9.8, -0.6],
        [27, 5.6, -0.4],
        [31, 4.6, -0.8],
        [27, 3.5, -1.2],
        [-26, 0.6, -0.6],
        [-30, -0.6, -0.8],
        [-26, -1.8, -1.2],
        [42, -5.6, -0.8],
      ],
      { r: 1.6, vmin: 4, vmax: 11, drag: 0.03 },
    );
  tr.mark('named');
  const e = tr.last,
    y0 = tr.wires[0].q[0][1];
  let time = 6;
  time += Math.ceil((tr.t + time) / GAP) * GAP - tr.t - time;
  tr.marks.lift = tr.t;
  tr.along(
    (k) => [
      [mix(60, -60, k), -30 + 0 * e[1], -1],
      [0, 0, 1],
    ],
    time,
  );
  M.top = y0 + 4;
  M.low = -10;
  tr.freeze();
  M.count = Math.round(tr.T / GAP);
  return M;
}
