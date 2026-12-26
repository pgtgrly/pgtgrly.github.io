/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// It is one body: whatever the flow says, the cheapest living way from each crumb to the next is never let go.
import { NEVER, incoming } from './grid.js';

// a heap of [cost, point], cheapest on top
const put = (heap, c, n) => {
  let i = heap.length;
  heap.push(null);
  while (i) {
    const u = (i - 1) >> 1;
    if (heap[u][0] <= c) break;
    heap[i] = heap[u];
    i = u;
  }
  heap[i] = [c, n];
};
const take = (heap) => {
  const top = heap[0],
    end = heap.pop();
  if (!heap.length) return top;
  let i = 0;
  for (;;) {
    let c = i * 2 + 1;
    if (c >= heap.length) break;
    if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
    if (heap[c][0] >= end[0]) break;
    heap[i] = heap[c];
    i = c;
  }
  heap[i] = end;
  return top;
};

// walk outwards from every crumb at once, and note where two walks meet
function flood(m, lo, hi, ok, here) {
  const { N, D, L, ends, sore, t } = m,
    w = (m.ways ||= {
      far: new Float32Array(N),
      own: new Int32Array(N),
      via: new Int32Array(N),
      from: new Int32Array(N),
    }),
    { far, own, via, from } = w,
    heap = [],
    meet = [];
  far.fill(NEVER, lo, hi);
  own.fill(-1, lo, hi);
  via.fill(-1, lo, hi);
  here.forEach((f, i) => {
    if (!ok(f.n)) return;
    far[f.n] = 0;
    own[f.n] = i;
    put(heap, 0, f.n);
  });
  while (heap.length) {
    const [c, n] = take(heap);
    if (c > far[n]) continue;
    const step = (e, o) => {
      if (!ok(o) || sore[e] > t) return;
      const q = c + L[e] / (0.05 + D[e]);
      if (own[o] >= 0 && own[o] !== own[n]) meet.push([q + far[o], e, n, o]);
      if (q >= far[o]) return;
      far[o] = q;
      own[o] = own[n];
      via[o] = e;
      from[o] = n;
      put(heap, q, o);
    };
    for (let e = n * 4; e < n * 4 + 4; e++) if (ends[e] >= 0) step(e, ends[e]);
    incoming(m, n, step);
  }
  return { ...w, meet: meet.sort((a, b) => a[0] - b[0]) };
}

export const bind = (m, lo, hi, side, here) => {
  const { wet, shut, kin, tie } = m,
    ok = (n) => n >= lo && n < hi && wet[n] < NEVER && !shut[n] && kin[n] === side;
  for (let n = lo; n < hi; n++) if (kin[n] === side) tie.fill(0, n * 4, n * 4 + 4);
  const { own, via, from, meet } = flood(m, lo, hi, ok, here),
    set = here.map((_, i) => i),
    root = (i) => {
      while (set[i] !== i) i = set[i];
      return i;
    },
    walk = (n) => {
      while (via[n] >= 0 && !tie[via[n]]) {
        tie[via[n]] = 1;
        n = from[n];
      }
    };
  for (const [, e, n, o] of meet) {
    const a = root(own[n]),
      c = root(own[o]);
    if (a === c) continue;
    set[a] = c;
    tie[e] = 1;
    walk(n);
    walk(o);
  }
};
