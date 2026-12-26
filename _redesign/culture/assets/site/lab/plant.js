/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is spread on each dish, and how.
import { write } from '../kit/strokes.js';
import { rng, TAU } from '../kit/shape.js';
import './grow.js';
export const INKS = [
  { kind: 'dome', ink: 'red', reach: 0.16 },
  { kind: 'beads', ink: 'gold', reach: 0.17 },
  { kind: 'fan', ink: 'lime', reach: 0.3 },
  { kind: 'mat', ink: 'violet', reach: 0.26 },
  { kind: 'branch', ink: 'indigo', reach: 0.75 },
];
const WAYS = [
  ['dome', 'red'],
  ['beads', 'gold'],
  ['mat', 'violet'],
  ['fan', 'lime'],
  ['rings', 'coral'],
  ['dome', 'teal'],
  ['branch', 'indigo'],
  ['beads', 'orange'],
  ['mat', 'pink'],
  ['dome', 'violet'],
  ['fan', 'gold'],
  ['rings', 'sky'],
];
const lines = (s) => {
  const out = [];
  for (let i = 1; i < s.length; i++) out.push([...s[i - 1], ...s[i]]);
  return out;
};
// a chain of single spots along a line, a little unsteady, the way a wire leaves them
const spots = (s, gap, r) => {
  const out = [];
  let carry = 0;
  for (let i = 1; i < s.length; i++) {
    const [a, b] = [s[i - 1], s[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let d = carry;
    for (; d <= l; d += gap * (0.85 + 0.3 * r())) {
      const t = d / (l || 1),
        x = a[0] + (b[0] - a[0]) * t + (r() - 0.5) * gap * 0.22,
        y = a[1] + (b[1] - a[1]) * t + (r() - 0.5) * gap * 0.22;
      out.push([x, y, x, y]);
    }
    carry = d - l;
  }
  return out;
};
export const spread = (c, s, o, r = Math.random) =>
  c.sow(o.kind === 'beads' ? spots(s, o.gap || 0.27, r) : lines(s), { rad: 0.05, family: r(), ...o });

// words in rows, each row as wide as it can be: [[text, width, tall, middle], ...]
export function word(c, rows, { seed = 3, ways = WAYS, from = 0, only = null, fat = 1 } = {}) {
  const r = rng(seed);
  let k = from;
  for (const [text, wide, tall, mid] of rows) {
    const t = write([text]),
      sx = wide / t.box.w;
    t.letters.forEach((L, i) => {
      const way = ways[k++ % ways.length],
        fam = r();
      if (only && !only(i)) return;
      const [kind, ink] = way,
        F = Math.min(sx, tall) * 0.125 * fat,
        S = t.strokes.filter((_, j) => t.of[j] === i).map((s) => s.map(([x, y]) => [x * sx, mid + y * tall]));
      if (kind === 'beads') {
        const all = S.flatMap((s) => spots(s, F * 1.66, r));
        c.sow(all, { kind, ink, family: fam, rad: 0.04, reach: F * 0.74 });
      } else if (kind === 'branch') {
        c.sow(S.flatMap(lines), { kind: 'dome', ink, family: fam, rad: F * 0.5, reach: F * 0.22 });
        c.sow(S.flatMap(lines), { kind, ink, family: fam, rad: F * 0.78, reach: 0.32 });
      } else
        c.sow(S.flatMap(lines), {
          kind,
          ink,
          family: fam,
          rad: F * 0.42,
          reach: F * (kind === 'fan' ? 0.82 : kind === 'rings' ? 0.86 : 0.72),
        });
    });
  }
}
// strays round the edge of a dish: whatever else was on the wire
export function strays(c, { seed = 9, keep, n = 46, R = 4.3, big = 1 } = {}) {
  const r = rng(seed),
    put = [];
  for (let i = 0; i < n * 30 && put.length < n; i++) {
    const a = r() * TAU,
      q = Math.sqrt(r()) * R,
      x = Math.cos(a) * q,
      y = Math.sin(a) * q,
      s = (0.05 + 0.42 * Math.pow(r(), 2.6)) * big;
    if (
      q + s > R + 0.04 ||
      keep(x, y, s) ||
      put.some((p) => Math.hypot(p[0] - x, p[1] - y) < p[2] + s + 0.06)
    )
      continue;
    const [kind, ink] = WAYS[Math.floor(r() * WAYS.length)];
    put.push([x, y, s]);
    c.sow([[x, y, x, y]], {
      kind: s < 0.12 && kind !== 'beads' ? 'dome' : kind === 'beads' ? 'dome' : kind,
      ink,
      family: r(),
      rad: Math.min(0.05, s * 0.5),
      reach: kind === 'branch' ? s * 1.25 : s,
    });
  }
}
export const nameRows = (narrow) =>
  narrow
    ? [
        ['PRANAV', 7.1, 1.75, 1.3],
        ['GARG', 6.3, 2.2, -1.12],
      ]
    : [
        ['PRANAV', 7.05, 1.66, 1.34],
        ['GARG', 6.6, 2.12, -0.98],
      ];
export function name(c, narrow, turn = 0) {
  const rows = nameRows(narrow);
  word(c, rows, { seed: 3 + turn, from: turn * 5 });
  strays(c, {
    seed: 9 + turn,
    keep: (x, y, s) =>
      rows.some(([, w, h, m]) => Math.abs(x) < w / 2 + 0.28 + s && Math.abs(y - m) < h / 2 + 0.26 + s),
  });
}
