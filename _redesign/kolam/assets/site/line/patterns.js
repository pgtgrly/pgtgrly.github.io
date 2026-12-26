/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The patterns the line makes on its way: a carpet with calm places in it, a round one, a small star. Each is one closed line.
import * as K from './knot.js';
const { rng } = K;

// a pattern as one closed line, opened at the place that sticks out furthest towards n, so that a string can come in and go out there
export function open(g, cx, cz, n, h, r) {
  const L = K.draw(g, { lone: false, r });
  if (L.length !== 1) throw Error('more than one line');
  let P = [];
  for (let i = 0; i < L[0].pts.length; i += 2) P.push([cx + L[0].pts[i], cz - L[0].pts[i + 1]]);
  let b = 0,
    m = -1e9;
  P.forEach((p, i) => {
    const d = p[0] * n[0] + p[1] * n[1];
    if (d > m) {
      m = d;
      b = i;
    }
  });
  P = [...P.slice(b), ...P.slice(0, b)];
  const t = [P[2][0] - P.at(-2)[0], P[2][1] - P.at(-2)[1]];
  if (t[0] * h[0] + t[1] * h[1] < 0) P = [P[0], ...P.slice(1).reverse()];
  P.push(P[0].slice());
  const l = Math.hypot(P[1][0] - P.at(-2)[0], P[1][1] - P.at(-2)[1]);
  return { pts: P, at: P[0], dir: [(P[1][0] - P.at(-2)[0]) / l, (P[1][1] - P.at(-2)[1]) / l] };
}
// whatever still stands apart is tied on with the shortest bond there is
function mend(g) {
  const root = g.dots.map((d, i) => i),
    find = (i) => {
      while (root[i] !== i) i = root[i] = root[root[i]];
      return i;
    };
  for (const [a, b] of g.bonds) root[find(a)] = find(b);
  const E = [];
  for (let a = 0; a < g.dots.length; a++)
    for (let b = a + 1; b < g.dots.length; b++) {
      const d = Math.hypot(g.dots[a][0] - g.dots[b][0], g.dots[a][1] - g.dots[b][1]);
      if (find(a) !== find(b)) E.push([d, a, b]);
    }
  E.sort((p, q) => p[0] - q[0]);
  let n = 0;
  for (const [, a, b] of E)
    if (find(a) !== find(b)) {
      g.bonds.push([a, b, 0]);
      root[find(a)] = find(b);
      n++;
    }
  return n;
}

// a round drawing goes round everything of its own once, comes in and goes out at the side that looks towards n, and sets off along h
export function patterns({ cols, rows, mx, mz, M: round, tall }, cells, seed) {
  const corner = (x, y, cut) => mx - Math.abs(x) + mz - Math.abs(y) >= cut;
  const seal = (g, id, x, z, n, h, more) => {
    mend(g);
    g.lines = K.single(g);
    return { id, ...open(g, x, z, n, h), g, cx: x, cz: z, ...more };
  };
  return {
    // hole(x, y) says where nothing is drawn; y is up
    carpet(id, hole, n, h, s, { ways = 2, loose = 0.12, cut = 2 } = {}) {
      const g = K.lattice(cols, rows, (x, y) => corner(x, y, cut) && !hole(x, -y));
      K.weave(g, rng(seed * 17 + s), { ways, loose });
      return seal(g, id, cells[id].x, cells[id].z, n, h, { cols, rows });
    },
    mandala: (id, n, h, s, z = 0) =>
      seal(
        K.pattern(round, seed * 7 + s, { ways: 8, cut: tall ? 2 : 3, loose: 0.16, tries: 6 }),
        id,
        cells[id].x,
        cells[id].z + z,
        n,
        h,
        { cols: round, rows: round },
      ),
    star(id, x, z, n, h, s, [wide, high]) {
      const m = (wide - 1) / 2,
        k = (high - 1) / 2,
        g = K.lattice(wide, high, (x, y) => m - Math.abs(x) + k - Math.abs(y) >= (high < 5 ? 1 : 2));
      K.weave(g, rng(seed * 13 + s), { ways: wide === high ? 8 : 2, loose: 0.15 });
      return seal(g, id, x, z, n, h, { cols: wide, rows: high, star: true });
    },
  };
}
