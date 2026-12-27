/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// carves the room away from the page, one thing at a time; and finds out what each card is looking at
import { furnish, shell, shade, measure } from './things.js';
import { ROOM } from './thing.js';
let L = null;
const BUNDLE = 420;
function bundles(o) {
  const n = o.idx.length / 3,
    tame = o.move > 3 && o.move < 7,
    one = (o.move > 0 && !tame) || n < BUNDLE * 1.4,
    lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9],
    W = new Float32Array(o.pos.length);
  for (let i = 0; i < o.pos.length; i += 3) {
    const w = o.world([o.pos[i], o.pos[i + 1], o.pos[i + 2]]);
    for (let k = 0; k < 3; k++) {
      W[i + k] = w[k];
      if (w[k] < lo[k]) lo[k] = w[k];
      if (w[k] > hi[k]) hi[k] = w[k];
    }
  }
  if (one) {
    const g = tame ? 0.35 : o.move ? 2.4 : 0.02;
    return {
      idx: new Uint32Array(o.idx),
      parts: [{ from: 0, n: n * 3, box: [...lo.map((v) => v - g), ...hi.map((v) => v + g)] }],
    };
  }
  const T = Array.from({ length: n }, (_, i) => i),
    mid = (t, k) => W[o.idx[t * 3] * 3 + k] + W[o.idx[t * 3 + 1] * 3 + k] + W[o.idx[t * 3 + 2] * 3 + k],
    out = [],
    split = (A) => {
      const a = [1e9, 1e9, 1e9],
        b = [-1e9, -1e9, -1e9];
      for (const t of A)
        for (let c = 0; c < 3; c++)
          for (let k = 0; k < 3; k++) {
            const v = W[o.idx[t * 3 + c] * 3 + k];
            if (v < a[k]) a[k] = v;
            if (v > b[k]) b[k] = v;
          }
      if (A.length <= BUNDLE) {
        out.push([A, [...a.map((v) => v - (tame ? 0.35 : 0.02)), ...b.map((v) => v + (tame ? 0.35 : 0.02))]]);
        return;
      }
      const s = b.map((v, k) => v - a[k]),
        k = s.indexOf(Math.max(...s));
      A.sort((x, y) => mid(x, k) - mid(y, k));
      const h = A.length >> 1;
      split(A.slice(0, h));
      split(A.slice(h));
    };
  split(T);
  const idx = new Uint32Array(n * 3),
    parts = [];
  let q = 0;
  for (const [A, box] of out) {
    parts.push({ from: q, n: A.length * 3, box });
    for (const t of A) {
      idx[q++] = o.idx[t * 3];
      idx[q++] = o.idx[t * 3 + 1];
      idx[q++] = o.idx[t * 3 + 2];
    }
  }
  return { idx, parts };
}
function aim([ex, ey, ez, dx, dy, dz]) {
  let t = 1.5,
    who = null;
  for (let i = 0; i < 70; i++) {
    const x = ex + dx * t,
      y = ey + dy * t,
      z = ez + dz * t,
      out = z > 24 && x < -7.5 && x > -16.5 && y < 21;
    let d = Math.min(ROOM.x - x, x + ROOM.x, y, ROOM.y - y, z + ROOM.z, out ? 50 : ROOM.z - z);
    who = null;
    for (const o of L) {
      if (!o.F.length || o.name === 'rug' || o.name === 'window' || o.name === 'sky') continue;
      const e = Math.hypot(x - o.mid[0], y - o.mid[1], z - o.mid[2]) - o.rad;
      if (e < d) {
        const v = e > 0.5 ? e : o.dist(x, y, z);
        if (v < d) {
          d = v;
          who = o;
        }
      }
    }
    if (d < 0.06 || t > 90) break;
    t += Math.max(0.05, d * 0.9);
  }
  return { t, name: who ? who.name : '', mid: who ? who.mid : null };
}
const send = (o, i) => {
  const one = {
    name: o.name,
    stop: o.stop,
    move: o.move,
    pos: new Float32Array(o.pos),
    nor: new Int8Array(o.nor),
    col: new Uint8Array(o.col),
    prt: new Uint8Array(o.prt),
    ...bundles(o),
    M: o.matrix(),
    mid: o.mid,
    rad: o.rad,
  };
  self.postMessage({ i, one }, [
    one.pos.buffer,
    one.nor.buffer,
    one.col.buffer,
    one.prt.buffer,
    one.idx.buffer,
  ]);
  // Further rays and soft shadows use only the distance fields.
  for (const a of [o.pos, o.col, o.prt, o.idx, o.nor, o.todo]) a.length = 0;
};
self.onmessage = ({ data: d }) => {
  if (d.rows) {
    L = [...furnish(d.rows, d.word, d.narrow), shell()].map(measure);
    self.postMessage({
      list: L.map((o) => [o.name === 'shell' ? -1 : o.stop, o.todo.length ? 1 + o.todo.length : 0]),
    });
  } else if (d.rays) self.postMessage({ aims: d.rays.map((R) => R.map(aim)), key: d.key });
  else {
    const o = L[d.i];
    o.carve();
    shade([o], L);
    send(o, d.i);
  }
};
