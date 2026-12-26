/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one line. It writes the name, leaves the last G and goes on, round everything the page has to say, until it has gone round
// all of it. Everything here is measured in dots (1 = from one dot to the next), x to the right, z down, the name in the middle.
import * as K from './knot.js';
import { bare } from './arrange.js';
import { open, patterns } from './patterns.js';
import { string } from './string.js';

const D = Math.SQRT1_2;
// the name as one line that can be left from its last letter. top: how far down it begins
function nameLine(tall, top) {
  const g = K.name(tall ? 'tall' : 'wide'),
    xs = g.dots.map((d) => d[0]),
    mid = (Math.min(...xs) + Math.max(...xs)) / 2,
    high = Math.max(...g.dots.map((d) => d[1])),
    last = g.letters.at(-1),
    corner = [last.x + (tall ? 2 : 3), last.y],
    end = g.dots[last.ids.find((i) => Math.hypot(g.dots[i][0] - corner[0], g.dots[i][1] - corner[1]) < 0.02)],
    out = [end[0] - mid, top + high + 0.4 - end[1]];
  for (const d of g.dots) {
    d[0] -= mid;
    d[1] -= high;
  }
  // turned so that it starts, and ends, beside that corner
  const { pts } = open(g, 0, top, [0.12, 1], [1, 0]);
  pts.pop();
  const far = pts.map((p) => Math.hypot(p[0] - out[0], p[1] - out[1])),
    b = far.indexOf(Math.min(...far));
  let P = [...pts.slice(b), ...pts.slice(0, b)];
  if (P[1][0] < P.at(-1)[0]) P = [P[0], ...P.slice(1).reverse()];
  P.push(P[0].slice());
  const a = P[1],
    c = P.at(-2),
    l = Math.hypot(a[0] - c[0], a[1] - c[1]);
  return { pts: P, at: P[0], dir: [(a[0] - c[0]) / l, (a[1] - c[1]) / l], g, cx: 0, cz: top };
}
// eight windows round the one with the name, each the shape of the visitor's own
function windows({ FW, FH, Z, tall }, NW, NH) {
  const cx = (NW + FW) / 2,
    cz = (Math.max(NH, tall ? 2 * Z + 16 : 0) + FH) / 2, // room for a small star above and below a tall one
    at = (x, z) => ({ x, z, w: FW, h: FH });
  return {
    name: { x: 0, z: 0, w: NW, h: NH },
    work: at(cx, 0),
    draw: at(cx, cz),
    talks: at(0, cz),
    sw: at(-cx, cz),
    studio: at(-cx, 0),
    nw: at(-cx, -cz),
    writing: at(0, -cz),
    ne: at(cx, -cz),
  };
}
// the last stretch, all the way round the edge of the yard
function rim(ex, ez, cx, cz) {
  const q = 3.2,
    r = q * 0.3;
  return [
    [ex - 0.3, -cz / 2 + 3],
    [ex, cz / 2],
    [ex, ez - q],
    [ex - r, ez - r],
    [ex - q, ez],
    [cx / 2, ez],
    [-cx / 2, ez],
    [-ex + q, ez],
    [-ex + r, ez - r],
    [-ex, ez - q],
    [-ex, cz / 2],
    [-ex, -cz / 2],
    [-ex, -ez + q],
    [-ex + r, -ez + r],
    [-ex + q, -ez],
    [-cx / 2, -ez],
    [cx / 2, -ez],
    [ex - q, -ez],
    [ex - r, -ez + r],
  ];
}
// Laid out in steps, the name first, so that the first picture does not wait for the rest. pitch: pixels from dot to dot in the
// name; top: pixels above it; seed: which morning it is, so that every one has patterns of its own
export function* thread(o, { pitch, top, seed = 1 }) {
  const NW = o.W / pitch,
    NH = o.H / pitch,
    cells = windows(o, NW, NH),
    { FW, FH, M, X, Z, mx, mz } = o,
    { x: cx, z: cz } = cells.draw,
    name = { id: 'name', ...nameLine(o.tall, -NH / 2 + top / pitch + 0.62) },
    parts = [name],
    half = [cx + FW / 2 + 2.9, cz + FH / 2 + 2.8],
    plan = { parts, cells, half, NW, NH, FW, FH, X, Z, mx, mz, M, o, done: false };
  yield plan;
  let at = name;
  for (const [via, make, how] of round(o, cells, name, patterns(o, cells, seed))) {
    const p = make();
    parts.push({ id: 'to ' + p.id, ...string(at, via, p, how), chain: true, to: p.id }, p);
    at = p;
    yield plan;
  }
  const end = { id: 'rim', at: [half[0], -half[1] + 6], dir: [0, 1] },
    how = { side: -1, r: 0.74, gap: 1.72, lead: 1 };
  parts.push({ id: 'rim', ...string(at, rim(...half, cx, cz), end, how), chain: true, to: 'rim' });
  plan.done = true;
  return plan;
}
// The way round the yard, the way the sun goes: [places the string passes on its way, the pattern it comes to, how it goes there]
function round(o, cells, name, { carpet, mandala, star }) {
  const { FW, FH, X, Z, mx, M, tall } = o,
    { work: E, talks: T, sw: A, studio: B, nw: C, writing: N, ne: G } = cells,
    S = { ...cells.draw, z: cells.draw.z + o.drawn.z },
    { x: cx, z: cz } = cells.draw,
    R = M / 2 + 0.45, // out of the middle of a round one, just past its edge
    zs = tall ? (Z + cz - FH / 2) / 2 : (Z + cz - M / 2 + 0.1) / 2, // the small stars lie between two windows
    xs = tall ? (cx - M / 2 + 0.1 + X) / 2 : X + 3.4,
    flat = [tall ? 7 : 9, tall ? 7 : 3],
    slim = [5, tall ? M : 7],
    side = tall ? 2.2 : mx - 4,
    out = { side: 1 },
    hole = bare(o);
  const start = tall
    ? [
        [[], () => carpet('work', hole.work, [-1, 0.45], [0, 1], 1)],
        [[], () => star('s1', E.x, zs, [-1, 0], [0, 1], 1, flat)],
        [
          [
            [E.x - 1.6, zs + flat[1] / 2 + 0.5],
            [E.x + 1.8, zs + flat[1] / 2 + 0.4],
            [S.x + FW / 2 + 0.85, cz - FH / 2 - 0.1],
            [S.x + FW / 2 + 0.85, S.z - M / 2],
            [S.x + FW / 2 + 0.95, S.z - 0.3],
          ],
          () => mandala('draw', [1, 0], [D, D], 2, o.drawn.z),
        ],
        [
          [
            [S.x + FW / 2 + 0.5, S.z + 3.1],
            [S.x + FW / 2 + 0.7, cz + FH / 2 - 2],
            [S.x + FW / 2 - 2, cz + FH / 2 + 0.3],
            [S.x - FW / 2 + 1.6, cz + FH / 2 + 0.4],
            [S.x - FW / 2 - 0.9, cz + FH / 2 - 1.2],
          ],
          () => star('s2', xs, S.z, [0, 1], [-1, 0], 2, slim),
        ],
      ]
    : [
        [
          [[(name.at[0] + E.x - X) / 2, name.at[1] + 1.3]],
          () => carpet('work', hole.work, [-D, D], [D, D], 1),
          out,
        ],
        [[[E.x - flat[0] / 2 - 0.6, zs + 0.5]], () => star('s1', E.x, zs, [0, 1], [1, 0], 1, flat)],
        [[], () => mandala('draw', [D, -D], [D, D], 2)],
        [
          [
            [S.x + R, S.z],
            [S.x + R * 0.72, S.z + R * 0.72],
            [S.x, S.z + R],
          ],
          () => star('s2', xs, S.z, [0, 1], [-1, 0], 2, slim),
          out,
        ],
      ];
  return [
    ...start,
    [[], () => carpet('talks', hole.talks, [D, D], [-D, D], 2, tall ? { ways: 1 } : {}), out],
    [
      [
        [T.x + side, T.z + Z + 0.7],
        [T.x - side, T.z + Z + 0.7],
      ],
      () => star('s3', -xs, T.z, [0, 1], [-1, 0], 3, slim),
      out,
    ],
    [[], () => mandala('sw', [D, D], [-D, D], 3), out],
    [
      [
        [A.x, A.z + R],
        [A.x - R * 0.72, A.z + R * 0.72],
        [A.x - R, A.z],
      ],
      () => star('s4', B.x, zs, [-1, 0], [0, -1], 4, flat),
      out,
    ],
    [
      [],
      () => carpet('studio', hole.studio, [-D, D], [-D, -D], 4, { ways: 1, loose: 0.3, cut: tall ? 1 : 2 }),
      out,
    ],
    [
      [[B.x - (o.slim ? FW / 2 + 1.1 : X + 0.7), B.z]],
      () => star('s5', B.x, -zs, [-1, 0], [0, -1], 5, flat),
      out,
    ],
    [[[C.x - R, C.z]], () => mandala('nw', [-D, -D], [D, -D], 5), out],
    [[[C.x, C.z - R]], () => star('s6', -xs, C.z, [0, -1], [1, 0], 6, slim), out],
    [[], () => carpet('writing', hole.writing, [-D, -D], [D, -D], 6), out],
    [
      [
        [N.x - side, N.z - Z - 0.7],
        [N.x + side, N.z - Z - 0.7],
      ],
      () => star('s7', xs, N.z, [0, -1], [1, 0], 7, slim),
      out,
    ],
    [[], () => mandala('ne', [-D, -D], [D, -D], 7), out],
    [
      [
        [G.x, G.z - R],
        [G.x + R * 0.72, G.z - R * 0.72],
        [G.x + R, G.z],
      ],
      () => star('s8', E.x, -zs, [1, 0], [0, 1], 8, flat),
      out,
    ],
  ];
}
