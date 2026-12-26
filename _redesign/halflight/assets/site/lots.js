/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sorts a heap of bodies, strokes or paint into lots that lie together and face the same way, so that what the camera can't see is never sent to the card.
// Whatever moves as one (a person, a bird) is a lot of its own, with a box around each of its parts.
const CELL = 4.5;
const lot = (key) => ({
  key,
  right: key % 2 === 1,
  lo: [99, 99, 99],
  hi: [-99, -99, -99],
  nl: [9, 9, 9],
  nh: [-9, -9, -9],
  n: 0,
});
const cell = (v) => Math.floor(v / CELL) + 32;
const keyOf = (x, y, z, face) =>
  ((cell(x) * 64 + cell(y)) * 64 + cell(z)) * 16 + face * 2 + (x > 9.8 && z >= -2 ? 1 : 0);
const grow = (q, x, y, z) => {
  [x, y, z].forEach((v, a) => {
    if (v < q.lo[a]) q.lo[a] = v;
    if (v > q.hi[a]) q.hi[a] = v;
  });
};
// the lot of the body that this moving part belongs to, and the box around the part, as it was made
const moving = (by, bone, whole) => {
  const k = -2 * (whole[bone] ?? bone);
  let q = by.get(k);
  if (!q) by.set(k, (q = Object.assign(lot(k), { moves: new Map() })));
  return q;
};
const part = (q, bone) =>
  q.moves.get(bone) || q.moves.set(bone, { lo: [99, 99, 99], hi: [-99, -99, -99] }).get(bone);
// which way something faces, as one of six
const face = (n) => {
  const m = n.map(Math.abs),
    a = m[0] > m[1] && m[0] > m[2] ? 0 : m[1] > m[2] ? 1 : 2;
  return a * 2 + (n[a] > 0 ? 1 : 0);
};

/* the triangles of a body, lot by lot, all the flat ones first and the round ones after. whole: which moving parts belong together */
export function sides(h, flat, round, whole) {
  const by = new Map(),
    order = new Uint32Array(flat.length + round.length);
  [flat, round].forEach((src, r) => {
    for (let i = 0; i < src.length; i += 3) {
      const v = src[i] * 8,
        bone = h.h[src[i] * 16 + 14],
        k = keyOf(h.f[v], h.f[v + 1], h.f[v + 2], 0);
      let q = bone ? moving(by, bone, whole) : by.get(k);
      if (!q) by.set(k, (q = lot(k)));
      q.at ??= [[], []];
      const b = bone ? part(q, bone) : q;
      for (let e = 0; e < 3; e++) {
        const w = src[i + e];
        q.at[r].push(w);
        grow(b, h.f[w * 8], h.f[w * 8 + 1], h.f[w * 8 + 2]);
      }
    }
  });
  const lots = [...by.values()].sort((a, b) => a.key - b.key);
  let p = 0;
  ['f', 'r'].forEach((kind, r) => {
    for (const q of lots) {
      order.set(q.at[r], p);
      q[kind] = [p, q.at[r].length];
      p += q.at[r].length;
    }
  });
  for (const q of lots) delete q.at;
  return { order, lots };
}
/* strokes: points tells where the points of one are (in floats), normal and bone where those are (in bytes), size how far it can reach past its points, rank how early it comes when only some are drawn */
export function strokes(h, { points, normal, bone, size, rank, whole }) {
  const n = h.n,
    w = h.stride / 4,
    by = new Map(),
    of = new Array(n),
    s8 = new Int8Array(h.b);
  for (let i = 0; i < n; i++) {
    const f = i * w,
      moves = h.h[(i * h.stride + bone) / 2],
      N = [0, 1, 2].map((a) => s8[i * h.stride + normal + a] / 127),
      p = f + points[0],
      k = keyOf(h.f[p], h.f[p + 1], h.f[p + 2], face(N));
    let q = moves ? moving(by, moves, whole) : by.get(k);
    if (!q) by.set(k, (q = lot(k)));
    q.rank ??= [0, 0, 0];
    of[i] = q;
    q.n++;
    q.rank[rank(h, i)]++;
    const e = size(h, i),
      b = moves ? part(q, moves) : q;
    for (const o of points) {
      const [x, y, z] = [h.f[f + o], h.f[f + o + 1], h.f[f + o + 2]];
      grow(b, x - e, y - e, z - e);
      grow(b, x + e, y + e, z + e);
    }
    if (moves) continue;
    N.forEach((v, a) => {
      q.nl[a] = Math.min(q.nl[a], v - 0.02);
      q.nh[a] = Math.max(q.nh[a], v + 0.02);
    });
  }
  const lots = [...by.values()].sort((a, b) => a.key - b.key),
    data = new Uint8Array(n * h.stride);
  let p = 0;
  for (const q of lots) {
    q.from = p;
    q.next = [p, p + q.rank[0], p + q.rank[0] + q.rank[1]];
    p += q.n;
  }
  for (let j = 0; j < n; j++) {
    const i = (j * 1000003) % n,
      q = of[i];
    data.set(h.u.subarray(i * h.stride, (i + 1) * h.stride), q.next[rank(h, i)]++ * h.stride);
  }
  return { data, lots };
}
// puts the box of something that moves around where its parts are now. bones: three rows of four numbers for each
export function place(q, bones) {
  q.lo = [999, 999, 999];
  q.hi = [-999, -999, -999];
  for (const [bone, { lo, hi }] of q.moves)
    for (let a = 0; a < 3; a++) {
      const o = bone * 12 + a * 4;
      let c = bones[o + 3],
        r = 0;
      for (let b = 0; b < 3; b++) {
        c += (bones[o + b] * (lo[b] + hi[b])) / 2;
        r += (Math.abs(bones[o + b]) * (hi[b] - lo[b])) / 2;
      }
      q.lo[a] = Math.min(q.lo[a], c - r);
      q.hi[a] = Math.max(q.hi[a], c + r);
    }
}
// is all of a lot turned away from the eye
export function away(q, eye) {
  if (q.moves) return false;
  let most = 0;
  for (let a = 0; a < 3; a++) {
    const d = [eye[a] - q.hi[a], eye[a] - q.lo[a]];
    most += Math.max(q.nl[a] * d[0], q.nl[a] * d[1], q.nh[a] * d[0], q.nh[a] * d[1]);
  }
  return most <= 0;
}
