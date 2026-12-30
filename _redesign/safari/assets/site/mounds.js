/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters built by termites out of red earth, five metres high. Every letter is its strokes, thick at the foot and lumpy, with
// little towers on top. The egrets carry small ones of them about.
import { GLYPH } from './kit/strokes.js';
import { clay } from './sculpt.js';
import { EARTH } from './stuffs.js';
import { random, sin, hypot, max } from './paintbox.js';

const HIGH = 5,
  UNIT = 3.55; // metres for the width of a letter as wide as it is high
const THICK = 0.46; // half of a stroke
const SHAPES = {
  ...GLYPH,
  x: [0.7, [[[0, 0.1], [0.7, 0.75]], [[0, 0.75], [0.7, 0.1]]]],
  '−': GLYPH['-'],
  A: [
    0.8,
    [
      [[0, 0], [0.4, 1], [0.8, 0]],
      [[0.16, 0.45], [0.64, 0.45]],
    ],
  ],
}; // prettier-ignore

const strokesOf = (c) => {
  const [w, strokes] = SHAPES[c] ?? SHAPES[' '];
  return strokes.map((s) => s.map(([x, y]) => [(x - w / 2) * UNIT, y * (HIGH - 2 * THICK) + THICK]));
};

export function* mound(c, cell = 0.17) {
  const m = clay(),
    r = random(c.charCodeAt(0) * 91 + 7);
  const thick = (y) => THICK * (1.22 - 0.34 * (y / HIGH));
  for (const s of strokesOf(c)) {
    // long lines in short pieces, so that they can be crooked
    const p = [s[0]];
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]],
        n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 1.1));
      for (let k = 1; k <= n; k++) p.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    }
    const q = p.map(([x, y], i) => {
      const loose = i && i < p.length - 1 ? 0.07 : 0.03;
      return [x + (r() - 0.5) * loose * 2, y + (r() - 0.5) * loose, (r() - 0.5) * 0.16];
    });
    for (let i = 1; i < q.length; i++)
      m.limb(q[i - 1], thick(q[i - 1][1]) * (0.94 + r() * 0.14), q[i], thick(q[i][1]) * (0.94 + r() * 0.14), {
        ink: '#8f4a30',
        kind: EARTH,
        melt: 0.16,
      });
    for (const e of [q[0], q.at(-1)])
      if (e[1] < 1) m.egg([e[0], 0.1, 0], [0.86, 0.75, 0.8], { ink: '#7d3d28', kind: EARTH, melt: 0.5 });
    // towers, where a stroke is at its top
    q.forEach((e, i) => {
      if (e[1] < HIGH * 0.86 || (i % 2 && q.length > 4)) return;
      const h = 0.36 + r() * 0.34;
      m.limb(
        [e[0] + (r() - 0.5) * 0.3, e[1] + 0.2, 0],
        0.2,
        [e[0] + (r() - 0.5) * 0.4, e[1] + h, (r() - 0.5) * 0.3],
        0.07,
        {
          ink: '#a85a38',
          kind: EARTH,
          melt: 0.24,
        },
      );
    });
  }
  yield* m.skin(cell, {
    floor: -0.3,
    shade: 0.9,
    rough: (x, y, z) =>
      0.045 * sin(x * 4.1 + 1.7 * sin(z * 3.1 + y)) * sin(y * 3.3 + 1.3 * sin(x * 2.2)) +
      0.028 * sin(x * 9.3 + y * 4.1) * sin(z * 8.7 - y * 7.9),
  });
  return m.done();
}
