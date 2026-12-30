/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, five metres high, built by termites out of red earth. Every letter is its strokes, thick at the foot and lumpy,
// with little towers on top. By day the sun stands behind it. By night everybody sits on it who would rather not sleep on the
// ground, so it knows its seats.
import { GLYPH } from './kit/strokes.js';
import { nameRows } from './words.js';
import { clay } from './sculpt.js';
import { EARTH } from './stuffs.js';
import { random, sin, hypot, max } from './paintbox.js';

export const HIGH = 5,
  UNIT = 3.55; // metres for the width of a letter as wide as it is high
const THICK = 0.46, // half of a stroke
  GAP = 0.34, // between two letters, in units
  SPACE = 0.62; // between the two names
// the way leads through an A, so its bar sits high enough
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

const wideOf = (c) => (SHAPES[c] ?? SHAPES[' '])[0] * UNIT;
function row(text, z, y, size) {
  const all = [...text].reduce((sum, c) => sum + (c === ' ' ? SPACE * UNIT : wideOf(c)), 0),
    gaps = GAP * UNIT * ([...text].length - 1 - (text.includes(' ') ? 2 : 0));
  let x = (-(all + gaps) / 2) * size;
  const out = [];
  let old = '';
  for (const c of text) {
    const w = (c === ' ' ? SPACE * UNIT : wideOf(c)) * size;
    if (old && old !== ' ' && c !== ' ') x += GAP * UNIT * size;
    if (c !== ' ') out.push({ c, x: x + w / 2, y, z, w, size, high: HIGH * size });
    x += w;
    old = c;
  }
  return out;
}

// where the letters stand. Tall: two rows, the second name in front at the foot of the ridge. Wide: one row on top of it
export function letters(land) {
  const [first, second] = nameRows;
  const rows = land.tall
    ? [row(first, -5.5, 0, 1.04), row(second, 6, 0, 0.94)]
    : [row([first, second].filter(Boolean).join(' '), -5, 0, 1)];
  const all = rows.flat();
  for (const l of all) {
    l.y = land.height(l.x, l.z) - 0.12;
    l.row = rows.findIndex((r) => r.includes(l));
  }
  return all;
}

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

// places on a letter for `n` of them: along its strokes, evenly, and on its front. [x, y, z, which way is out]
export function seats(l, gap) {
  const out = [];
  for (const s of strokesOf(l.c)) {
    let carry = gap * 0.35;
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]],
        long = hypot(b[0] - a[0], b[1] - a[1]);
      let k = carry;
      for (; k <= long; k += gap) {
        const x = a[0] + ((b[0] - a[0]) * k) / long,
          y = a[1] + ((b[1] - a[1]) * k) / long;
        if (!out.some((o) => hypot(o[0] - x, o[1] - y) < gap * 0.72)) out.push([x, y]);
      }
      carry = k - long;
    }
  }
  return out.map(([x, y]) => [
    l.x + x * l.size,
    l.y + y * l.size,
    l.z + THICK * (1.24 - 0.3 * (y / HIGH)) * l.size,
  ]);
}
export const nearest = (list, x) => list.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
