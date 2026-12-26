/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, built of cloud: thick strokes with billows along both sides. One piece for each letter, so the wind can lift them one by one.
import { rng } from '../kit/shape.js';
import { write } from '../kit/strokes.js';
import { mix, P } from '../paint/pigments.js';
import { billow, TONES } from './cloud.js';

// how wide a word will be when it is this high
export const span = (word, high, { wide = 1.12, gap = 0.3 } = {}) =>
  write(word, { height: high, gap }).box.w * wide + high * 0.27;

const near = (x, y, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - k * dx, y - ay - k * dy);
};
// words: one line. x, y: its middle. next(i, x, y): start a new piece
export function cloudWord(B, word, { x, y, high, weight = 0.128, wide = 1.12, gap = 0.36, next, first = 0 }) {
  const t = write(word, { height: high, gap });
  for (const s of t.strokes) for (const p of s) p[0] *= wide;
  for (const l of t.letters) l.x *= wide;
  // the bar of an A sits low, to leave its window open
  t.strokes.forEach((s, k) => {
    if (t.letters[t.of[k]].c === 'A' && s.length === 2 && s[0][1] === s[1][1])
      s.forEach((p, i) => {
        p[1] -= high * 0.09;
        p[0] += (i ? 1 : -1) * high * 0.034 * wide;
      });
  });
  const R = high * weight;
  t.letters.forEach((letter, i) => {
    const strokes = t.strokes.filter((_, k) => t.of[k] === i).map((s) => s.map(([u, v]) => [x + u, y - v]));
    next?.(i, x + letter.x, y - letter.y);
    const tone = TONES[(first + i) % TONES.length];
    const r = rng(40 + first * 13 + i * 5);
    const lobes = [];
    const spine = [];
    for (const s of strokes) {
      let all = 0;
      for (let k = 1; k < s.length; k++) all += Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]);
      const n = Math.max(2, Math.round(all / (R * 0.98)));
      let [at, k] = [0, 1];
      for (let j = 0; j <= n; j++) {
        const want = (all * j) / n;
        let len = Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]);
        while (k < s.length - 1 && at + len < want) {
          at += len;
          k++;
          len = Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]);
        }
        const f = len ? Math.min(1, (want - at) / len) : 0;
        const [px, py] = [
          s[k - 1][0] + (s[k][0] - s[k - 1][0]) * f,
          s[k - 1][1] + (s[k][1] - s[k - 1][1]) * f,
        ];
        const [tx, ty] = [(s[k][0] - s[k - 1][0]) / (len || 1), (s[k][1] - s[k - 1][1]) / (len || 1)];
        const end = j === 0 || j === n;
        if (end) lobes.push({ x: px, y: py, r: R * 1.02, curl: true });
        else
          for (const side of [-1, 1]) {
            const q = R * (0.42 + r() * 0.12);
            const slip = (r() - 0.5) * R * 0.5;
            lobes.push({
              x: px - ty * side * q + tx * slip,
              y: py + tx * side * q + ty * slip,
              r: R * (0.56 + r() * 0.16),
            });
          }
      }
      for (let j = 1; j < s.length; j++) {
        spine.push([s[j - 1], s[j]]);
        const n = s[j + 1];
        if (!n) continue;
        const bend =
          Math.atan2(n[1] - s[j][1], n[0] - s[j][0]) -
          Math.atan2(s[j][1] - s[j - 1][1], s[j][0] - s[j - 1][0]);
        if (Math.cos(bend) < 0.5) lobes.push({ x: s[j][0], y: s[j][1], r: R * 1.05, curl: false });
      }
    }
    const inside = (u, v) => spine.some(([a, b]) => near(u, v, a, b) < R * 0.68);
    const [top, low] = [y - letter.y - high * 0.5, y - letter.y + high * 0.5];
    const body = (u, v) =>
      mix(
        mix(tone.body, P.chalk, 0.6),
        mix(tone.body, tone.fold, 0.3),
        Math.max(0, Math.min(1, (v - top) / (low - top))),
      );
    billow(B, lobes, tone, {
      seed: 3 + i,
      line: 0.017 * Math.sqrt(high / 2.4),
      curl: 0.32,
      shadow: 0.6,
      body,
      gold: 0.17,
      wind: 0.5,
      core: {
        inside,
        fill(colour) {
          for (const [a, b] of spine) {
            const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
            const l = Math.hypot(dx, dy) || 1;
            const [nx, ny] = [(-dy / l) * R * 0.68, (dx / l) * R * 0.68];
            B.flat(
              [
                [a[0] + nx, a[1] + ny],
                [b[0] + nx, b[1] + ny],
                [b[0] - nx, b[1] - ny],
                [a[0] - nx, a[1] - ny],
              ],
              colour,
            );
            B.disc(a[0], a[1], R * 0.68, colour);
            B.disc(b[0], b[1], R * 0.68, colour);
          }
        },
      },
    });
  });
  return t.box;
}
