/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shapes that get carved or stacked: flat plates, wheels, and worn blocks of building stone.
import * as T from './kit/three.min.js';
import { mix, noise, TAU } from './kit/shape.js';
import { at, geo, box } from './kit/geo.js';
import { RELIEF } from './carve.js';
import { sorted, room, grid, every } from './lots.js';

const four = (n) => Math.max(4, Math.round(n / 4) * 4);
// the front of every piece may be pushed out this far by its carving
const carved = (b) => [b[0], b[1], b[2] + RELIEF / 2, b[3], b[4], b[5] + RELIEF / 2];
function finish(P, N, A, cuts, step, reach) {
  const g = geo(P, N, [0, 0, 0]);
  g.setAttribute('aSide', new T.BufferAttribute(new Float32Array(A), 1));
  sorted(
    g,
    cuts,
    cuts.at(-1).flatMap((c) => carved(room(g, c, 0.03))), // the plainest cut reaches as far as the others
  );
  Object.assign(g.userData, { step, reach });
  return g;
}
// a flat plate, finely cut in front so that the carving can push it out, with plain sides. tiles: how many pieces across and up
export function slab(w, h, d, nx, ny, tiles = [1, 1]) {
  nx = four(nx);
  ny = four(ny);
  const P = [],
    N = [],
    A = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      P.push((i / nx - 0.5) * w, (j / ny - 0.5) * h, 0);
      N.push(0, 0, 1);
      A.push(0);
    }
  const cuts = [1, 2, 4].map((by) => {
    const part = (n, k) => {
        const all = every(n, by),
          end = (i) => (Math.round((n / 4 / k) * i) * 4) / by; // the same place in every cut
        return [...Array(k).keys()].map((i) => all.slice(end(i), end(i + 1) + 1));
      },
      rows = part(ny, tiles[1]);
    return part(nx, tiles[0]).flatMap((cols) => rows.map((r) => grid(nx, cols, r)));
  });
  const sides = [],
    side = (n, ...corners) => {
      const o = P.length / 3;
      for (const [x, y, z] of corners) {
        P.push((x * w) / 2, (y * h) / 2, z);
        N.push(...n);
        A.push(1);
      }
      sides.push(o + 2, o + 1, o, o + 3, o + 2, o);
    };
  for (const [ax, ay, bx, by, n] of [
    [-1, -1, 1, -1, [0, -1, 0]],
    [1, -1, 1, 1, [1, 0, 0]],
    [1, 1, -1, 1, [0, 1, 0]],
    [-1, 1, -1, -1, [-1, 0, 0]],
  ])
    side(n, [ax, ay, 0], [bx, by, 0], [bx, by, -d], [ax, ay, -d]);
  side([0, 0, -1], [-1, -1, -d], [1, -1, -d], [1, 1, -d], [-1, 1, -d]);
  for (const c of cuts) c.push(sides);
  return finish(P, N, A, cuts, w / nx, Math.hypot(w, h) / 2);
}
// a wheel, or a ring of one, in slices. Towards the middle fewer steps go round, so that they stay as wide as at the rim
const SLICES = 12;
export function disc(r0, edge, na, nr, d) {
  nr = four(nr);
  const P = [],
    N = [],
    A = [],
    w = na + 1,
    R = edge(0),
    at0 = (j) => mix(r0, R, j / nr);
  for (let j = 0; j <= nr; j++)
    for (let i = 0; i <= na; i++) {
      const a = (i / na) * TAU,
        r = mix(r0, edge(a), j / nr);
      P.push(Math.cos(a) * r, Math.sin(a) * r, 0);
      N.push(0, 0, 1);
      A.push(0);
    }
  const o = P.length / 3;
  for (let i = 0; i <= na; i++) {
    const a = (i / na) * TAU,
      e = TAU / na,
      r = edge(a),
      q = edge(a + e),
      p = edge(a - e),
      tx = Math.cos(a + e) * q - Math.cos(a - e) * p,
      ty = Math.sin(a + e) * q - Math.sin(a - e) * p,
      l = Math.hypot(tx, ty);
    for (const z of [0, -d]) {
      P.push(Math.cos(a) * r, Math.sin(a) * r, z);
      N.push(ty / l, -tx / l, 0);
      A.push(1);
    }
  }
  // how many steps of the rim one step takes at row j
  const wide = (j, by) => {
    let c = by;
    while (c < 4 && c * 2 * at0(j) <= R * by) c *= 2;
    return c;
  };
  const slice = (from, to, by) => {
    const I = [];
    for (let j = 0; j < nr; j += by) {
      const ca = wide(j, by),
        cb = wide(j + by, by),
        a = j * w,
        b = (j + by) * w;
      for (let i = from, k = from; i < to || k < to;)
        if (k >= to || (i < to && i + ca / 2 <= k + cb / 2)) {
          if (j || r0) I.push(a + i, b + k, a + i + ca);
          i += ca;
        } else {
          I.push(a + i, b + k, b + k + cb);
          k += cb;
        }
    }
    for (let i = from; i < to; i += by) {
      const k = o + i * 2,
        l = k + by * 2;
      I.push(k, k + 1, l, l, k + 1, l + 1);
    }
    return I;
  };
  const cut = [...Array(SLICES + 1).keys()].map((s) => 4 * Math.round(((na / 4) * s) / SLICES));
  return finish(
    P,
    N,
    A,
    [1, 2, 4].map((by) => cut.slice(1).map((to, s) => slice(cut[s], to, by))),
    (R - r0) / nr,
    R,
  );
}
// a block without the side nobody sees, and beside it the same with one step round each edge in place of two. All blocks are cut alike, so this is worked out once for each hidden side
const LINES = { full: [0, 1, 2, 3, 4, 5], plain: [0, 2, 3, 5] },
  known = {};
function seen(g, way, from) {
  const p = g.attributes.position,
    v = way === 'y' ? (i) => p.getY(i) : (i) => p.getZ(i),
    turn = g.index.array.slice(0, 6), // how the corners of one square follow each other
    cut = (lines) => {
      const out = [];
      for (let f = 0; f < 6; f++)
        for (let j = 1; j < lines.length; j++)
          for (let i = 1; i < lines.length; i++) {
            const [a, b, c, e] = [
                [j - 1, i - 1],
                [j - 1, i],
                [j, i - 1],
                [j, i],
              ].map(([y, x]) => f * 36 + lines[y] * 6 + lines[x]),
              was = { 0: a, 1: b, 6: c, 7: e };
            if ([a, b, c, e].every((q) => v(q) <= -from + 1e-6)) continue;
            out.push(...Array.from(turn, (q) => was[q]));
          }
      return out;
    },
    { full, plain } = (known[way] ??= { full: cut(LINES.full), plain: cut(LINES.plain) });
  g.userData.plain = plain;
  g.setIndex(full);
  return g;
}
// one worn block of building stone, placed
// hid: which way it has a side that nobody sees, 'y' under it or 'z' behind it
export function stone(w, h, d, x, y, z, R, { r = 0.05, wear = 0.02, turnY = 0, tilt = 0, hid = 'z' } = {}) {
  const g = seen(box(w, h, d, r, 2), hid, { y: h, z: d }[hid] / 2 - r),
    p = g.attributes.position,
    n = g.attributes.normal,
    s = R() * 90;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i),
      k = wear * (noise(a * 2.4 + s, b * 2.4, c * 2.4) + 0.6 * noise(a * 6 + s, b * 6, c * 6));
    p.setXYZ(i, a + n.getX(i) * k, b + n.getY(i) * k, c + n.getZ(i) * k);
  }
  return at(g, x, y, z, 0, turnY, tilt);
}
