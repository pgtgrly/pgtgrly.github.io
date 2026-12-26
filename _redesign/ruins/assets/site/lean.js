/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same shapes with fewer triangles: blocks without the sides nobody sees, pipes with fewer edges, and the ground without what lies under water.
import * as T from './kit/three.min.js';
import { box as whole, geo } from './kit/geo.js';

/* a block with worn edges. Each corner has three points, one on each face that meets there; a corner is [0 or 1, 0 or 1, 0 or 1] */
const id = (s, ax) => (s[0] + s[1] * 2 + s[2] * 4) * 3 + ax,
  CHIP = (() => {
    const I = [],
      where = (i) => [0, 1, 2].map((j) => ((Math.floor(i / 3) >> j) & 1 ? 1 : -1) * (j === i % 3 ? 1 : 0.9)),
      put = (...t) => {
        const [a, b, c] = t.map((i) => new T.Vector3(...where(i))),
          out = b.clone().sub(a).cross(c.sub(a)).dot(a) > 0;
        I.push(t[0], ...(out ? [t[1], t[2]] : [t[2], t[1]]));
      },
      quad = (a, b, c, d) => {
        put(a, b, c);
        put(b, c, d);
      };
    for (let i = 0; i < 8; i++) {
      const s = [i & 1, (i >> 1) & 1, i >> 2],
        to = (...k) => s.map((v, j) => (k.includes(j) ? 1 - v : v));
      put(id(s, 0), id(s, 1), id(s, 2));
      for (const ax of [0, 1, 2]) {
        const p = (ax + 1) % 3,
          q = (ax + 2) % 3;
        if (!s[p] && !s[q]) quad(id(s, ax), id(to(p), ax), id(to(q), ax), id(to(p, q), ax)); // a face
        if (!s[ax]) quad(id(s, p), id(to(ax), p), id(s, q), id(to(ax), q)); // the slope along an edge
      }
    }
    return I;
  })(),
  SUNK = CHIP.filter((_, i) => {
    const t = i - (i % 3);
    return [0, 1, 2].some((k) => (Math.floor(CHIP[t + k] / 3) >> 1) & 1);
  });
export function chip(w, h, d, r, sunk = false) {
  const P = [],
    N = [],
    half = [w / 2, h / 2, d / 2];
  r = Math.min(r, ...half);
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 3; j++) {
      const side = (Math.floor(i / 3) >> j) & 1 ? 1 : -1,
        on = j === i % 3;
      P.push(side * (on ? half[j] : half[j] - r));
      N.push(on ? side : 0);
    }
  return geo(P, N, sunk ? SUNK : CHIP);
}
export const box = (w, h, d, r = 0, seg = 2) => (r && seg === 1 ? chip(w, h, d, r) : whole(w, h, d, r, seg));

/* a plain block with only the faces somebody can see: right, left, top, bottom, front, back */
const SIDES = 'rltbfk';
export function faces(w, h, d, which) {
  const g = new T.BoxGeometry(w, h, d),
    some = (k, n) =>
      [...which].flatMap((c) => {
        const at = SIDES.indexOf(c) * 4 * n;
        return [...g.attributes[k].array.slice(at, at + 4 * n)];
      });
  return geo(
    some('position', 3),
    some('normal', 3),
    [...which].flatMap((_, i) => [0, 2, 1, 2, 3, 1].map((k) => i * 4 + k)),
  );
}

// a net over rows of points, wide points to a row, through some of the columns and some of the rows only
export const weave = (wide, cols, rows) =>
  rows.slice(1).flatMap((r, j) =>
    cols.slice(1).flatMap((c, i) => {
      const [a, b, p, q] = [rows[j], r].flatMap((y) => [y * wide + cols[i], y * wide + c]);
      return [a, b, p, b, q, p];
    }),
  );

/* pipes with fewer edges and fewer rings. A pipe tells how it was made: its uv goes from 0 to 1 round it, and from 0 to 1 along it */
export function thin(g, sides = 4, every = 2) {
  const { position: p, normal: n, uv: u } = g.attributes,
    P = [],
    N = [],
    I = [],
    copy = (v) => {
      P.push(p.getX(v), p.getY(v), p.getZ(v));
      N.push(n.getX(v), n.getY(v), n.getZ(v));
    };
  for (let v = 0; v < p.count;) {
    let round = 1,
      rings = 1;
    while (u.getX(v + round) < 1) round++;
    while (u.getY(v + rings * (round + 1)) < 1) rings++;
    let was = -1;
    for (let k = 0; ; k = Math.min(rings, k + every)) {
      const at = P.length / 3;
      for (let j = 0; j <= sides; j++) copy(v + k * (round + 1) + Math.round((j / sides) * round));
      if (was >= 0)
        for (let j = 0; j < sides; j++) I.push(was + j, was + j + 1, at + j, was + j + 1, at + j + 1, at + j);
      was = at;
      if (k === rings) break;
    }
    v += (rings + 1) * (round + 1);
  }
  return geo(P, N, I);
}

/* the ground, n by n, in blocks, without what lies under the water. Each block carries itself twice: whole, and with every second point only */
export function banks(g, n, blocks, sea = -0.03) {
  const y = (i) => g.attributes.position.getY(i),
    size = n / blocks,
    at = new T.Vector3(),
    out = [];
  const lay = (I, i0, j0, step) => {
    for (let j = j0; j < j0 + size; j += step)
      for (let i = i0; i < i0 + size; i += step) {
        const a = j * (n + 1) + i,
          b = a + step * (n + 1);
        if (Math.max(y(a), y(b), y(a + step), y(b + step)) < sea) continue;
        I.push(a, b, a + step, a + step, b, b + step);
      }
    return I.length;
  };
  for (let j = 0; j < n; j += size)
    for (let i = 0; i < n; i += size) {
      const I = [],
        whole = lay(I, i, j, 1),
        both = lay(I, i, j, 2);
      if (!whole) continue;
      const q = new T.BufferGeometry(),
        box = new T.Box3();
      for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
      for (const v of I) box.expandByPoint(at.fromBufferAttribute(q.attributes.position, v));
      q.boundingBox = box;
      q.boundingSphere = box.getBoundingSphere(new T.Sphere());
      q.setIndex(new T.BufferAttribute(new Uint32Array(I), 1));
      out.push([q, { close: [0, whole], plain: [whole, both - whole], reach: 1e3, box }]);
    }
  return out;
}
