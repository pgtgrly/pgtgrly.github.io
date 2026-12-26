/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one box of bricks. Every build is a list of places, and every place takes a real brick of the right shape and colour from this box,
// so the box holds as many of each as the hungriest build needs, and no more. Fetch has bricks of his own: he is the only one who never gets rebuilt.
import { rng, TAU } from '../kit/shape.js';
import { Build, HALF, T11, TYPES, mulq, qy } from './pieces.js';
import { ORDER } from './order.js';
import { fetch } from './crew.js';
import name from './builds/name.js';
import rocket from './builds/rocket.js';
import stage from './builds/stage.js';
import writer from './builds/writer.js';
import studio from './builds/studio.js';
import { rainbow } from './builds/rainbow.js';

const make = (f, about) => {
  const o = new Build();
  f(o, about);
  return o;
};
// about: { tall, first, last, apps }, where apps says for each app what stands at Botch's feet
export function boxOfBricks(about) {
  const { tall, apps } = about,
    shown = apps.length ? apps : [null],
    front = [name, rocket, stage, writer].map((f) => make(f, about)),
    studios = shown.flatMap((app) => [false, true].map((wrong) => make(studio, { app, wrong }))),
    dog = make(fetch),
    outs = [...front, ...studios],
    key = (s) => s.t * 32 + s.c,
    need = new Map(),
    own = new Map();
  for (const o of outs) {
    const n = new Map();
    for (const s of o.s) n.set(key(s), (n.get(key(s)) || 0) + 1);
    for (const [k, v] of n) need.set(k, Math.max(need.get(k) || 0, v));
  }
  for (const s of dog.s) own.set(key(s), (own.get(key(s)) || 0) + 1);
  const keys = [...new Set([...need.keys(), ...own.keys()])].sort((a, b) => a - b),
    N = keys.reduce((a, k) => a + (need.get(k) || 0) + (own.get(k) || 0), 0),
    T = new Uint8Array(N),
    C = new Uint8Array(N),
    mine = new Uint8Array(N), // 1: this one is Fetch's
    first = new Map();
  let n = 0;
  for (const k of keys) {
    first.set(k, n);
    const m = need.get(k) || 0,
      all = m + (own.get(k) || 0);
    for (let i = 0; i < all; i++) {
      T[n] = k >> 5;
      C[n] = k & 31;
      mine[n++] = i >= m ? 1 : 0;
    }
  }
  const range = TYPES.map((_, t) => {
      let a = N,
        b = 0;
      for (let i = 0; i < N; i++)
        if (T[i] === t) {
          a = Math.min(a, i);
          b = Math.max(b, i + 1);
        }
      return [Math.min(a, b), b];
    }),
    box = { N, T, C, mine, range, tall };

  let ids = 0;
  const sheet = (o) => ({
      id: ids++,
      P: new Float32Array(N * 3), // where each brick belongs in this build
      Q: new Float32Array(N * 4),
      G: new Uint8Array(N), // the moving part it belongs to, 0 for none
      K: new Uint8Array(N), // what is printed on it
      up: new Float32Array(N), // how high it sits
      spare: new Uint8Array(N), // 1: not needed here, so it waits on the table
      groups: o?.groups || [null],
      box: o?.box || [-52, 52, 0, 44, -6, 8],
      mos: null,
      keys: o?.keys,
      head: o?.head,
      neck: o?.neck,
      whole: o?.head ? o.groups.map((g, i) => (i === o.head || g?.on === o.head ? 1 : 0)) : [], // what stays in one piece, whatever happens
      fizz: o?.fizz,
      letters: o?.letters,
      hole: -1,
    }),
    setter =
      (S) =>
      (i, x, y, z, q, g = 0, k = 0) => {
        S.P[i * 3] = x;
        S.P[i * 3 + 1] = S.up[i] = y;
        S.P[i * 3 + 2] = z;
        S.Q.set(q, i * 4);
        S.G[i] = g;
        S.K[i] = k;
      },
    sorted = (o) => {
      const by = new Map();
      for (const s of o.s) by.has(key(s)) ? by.get(key(s)).push(s) : by.set(key(s), [s]);
      return by;
    };
  const place = (o, seed) => {
    const S = sheet(o),
      set = setter(S),
      by = sorted(o),
      left = [];
    for (const k of keys) {
      const L = by.get(k) || [],
        a = first.get(k),
        m = need.get(k) || 0,
        taken = new Uint8Array(m);
      if (k >> 5 === T11) L.sort((p, q) => (p.m ?? 1e4) - (q.m ?? 1e4));
      else L.sort((p, q) => p.x - q.x || p.y - q.y);
      L.forEach((s, j) => {
        const i = a + Math.floor(j * (m / L.length));
        taken[i - a] = 1;
        set(i, s.x, s.y, s.z, s.q, s.g, s.k);
        if (s.m != null) (S.mos ||= { ...o.mos, id: [] }).id[s.m] = i;
        if (s === o.hole) S.hole = i;
      });
      for (let j = 0; j < m; j++) if (!taken[j]) left.push(a + j);
    }
    stacks(S, set, left, box, seed);
    return S;
  };
  const sets = front.map(place),
    studioSets = studios.map((o) => place(o, 4)),
    end = sheet(null);
  rainbow(end, setter(end), box);
  // Fetch: his bricks, standing about the middle of his own feet
  const D = sheet(dog),
    set = setter(D),
    by = sorted(dog);
  D.ids = [];
  for (const [k, L] of by)
    L.forEach((s, j) => {
      const i = first.get(k) + (need.get(k) || 0) + j;
      set(i, s.x, s.y, s.z, s.q, s.g, s.k);
      D.ids.push(i);
    });
  for (const S of [...sets, ...studioSets, end]) for (const i of D.ids) S.K[i] = D.K[i];
  // the studio's builds: one right and one wrong for every app
  box.studios = shown.map((_, i) => studioSets.slice(i * 2, i * 2 + 2));
  box.sets = [...sets, box.studios[0][0], end];
  box.dog = D;
  return box;
}

// what a build does not need waits on the table behind it, in piles by colour, with a few lying about in front
function stacks(S, set, left, { T, C, tall }, seed) {
  const r = rng(seed * 31 + 5),
    W = tall ? 62 : 96;
  left.sort((a, b) => ORDER[C[a]] - ORDER[C[b]] || T[a] - T[b]);
  let lie = 0,
    x = -W,
    z = -27,
    y = 0,
    was = -1,
    deep = 0,
    n = 0;
  for (const i of left) {
    S.spare[i] = 1;
    const [w, d, h] = TYPES[T[i]],
      k = T[i] * 32 + C[i];
    if (lie < (tall ? 26 : 70) && r() < 0.03) {
      lie++;
      const s = r() < 0.5 ? -1 : 1,
        X = s * (34 + r() * 44),
        Z = s < 0 && seed && !tall ? 2 + r() * 6 : 6 + r() * 26,
        a = r() * TAU,
        side = r() < 0.25;
      set(i, X, -0.34 + (side ? d : h) / 2, Z, side ? mulq(qy(a), [HALF, 0, 0, HALF]) : qy(a));
      S.up[i] = 0;
      continue;
    }
    if (k !== was || n >= (h > 0.5 ? 7 : 16)) {
      if (was >= 0) x += deep;
      if (x + w > W) {
        x = -W;
        z -= 5;
      }
      y = -0.34;
      n = 0;
      was = k;
      deep = w + 1;
    }
    set(i, x + w / 2 + (r() - 0.5) * 0.16, y + h / 2, z + (r() - 0.5) * 0.16, qy((r() - 0.5) * 0.06));
    y += h;
    n++;
  }
}
