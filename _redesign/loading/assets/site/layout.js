/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground plan: the air and earth of each age, the floors in the letters, the joints between them and the sea.
import { TAU, clamp, smooth, probe, rng, mix } from './tube.js';
import { Yard, blank, beast, fish, STONE, EARTH, BARS } from './things.js';
import { CROWD, CELLS } from './cells.js';
import { LATER } from './ages.js';

// the air of each age: high, middle, low, sun. Written as light, so 1 is as bright as the paper
export const AIR = [
  [
    [0.2, 0.72, 0.74],
    [0.04, 0.45, 0.52],
    [0.01, 0.16, 0.27],
    [1.25, 1.1, 0.8],
  ],
  [
    [0.5, 0.74, 0.4],
    [0.22, 0.52, 0.28],
    [0.05, 0.24, 0.16],
    [1.3, 1.15, 0.7],
  ],
  [
    [0.93, 0.42, 0.12],
    [0.8, 0.2, 0.06],
    [0.22, 0.05, 0.06],
    [1.5, 0.72, 0.34],
  ],
  [
    [0.1, 0.42, 0.78],
    [0.36, 0.66, 0.8],
    [0.95, 0.7, 0.22],
    [1.6, 1.25, 0.75],
  ],
  [
    [0.93, 0.46, 0.34],
    [0.95, 0.62, 0.42],
    [0.7, 0.26, 0.16],
    [1.5, 1.1, 0.75],
  ],
  [
    [0.008, 0.022, 0.085],
    [0.016, 0.055, 0.16],
    [0.05, 0.11, 0.2],
    [0.2, 0.28, 0.46],
  ],
  [
    [0.1, 0.27, 0.4],
    [0.24, 0.44, 0.55],
    [0.5, 0.56, 0.55],
    [1.35, 1.2, 1.0],
  ],
  [
    [0.1, 0.5, 0.42],
    [0.2, 0.62, 0.34],
    [0.62, 0.78, 0.2],
    [1.5, 1.35, 0.85],
  ],
  [
    [0.9, 0.22, 0.24],
    [0.98, 0.4, 0.28],
    [1.0, 0.62, 0.3],
    [1.5, 1.05, 0.75],
  ],
  [
    [0.98, 0.62, 0.2],
    [1.1, 0.8, 0.4],
    [1.0, 0.46, 0.14],
    [1.55, 1.3, 0.95],
  ],
];
const GROUND = [
  ['#c9b083', '#8a7a5a'],
  ['#6f8f4a', '#5a4632'],
  ['#a8764a', '#5e3c2a'],
  ['#8fae4a', '#7a5a38'],
  ['#b9a68a', '#7d5f4a'],
  ['#5b6472', '#3a4150'],
  ['#a9b0b2', '#6d777c'],
  ['#79b35a', '#7a5c3c'],
  ['#dcb583', '#9a6a4a'],
  ['#e3bd7c', '#a8743c'],
];
export const CLOTH = [
  [],
  ['#8a6a48', '#6e5236'],
  ['#9a5a34', '#c08a4a', '#7a4028', '#d8b07a'],
  ['#d9c49a', '#4f7fae', '#b5532f', '#e9e2cc', '#6f8f4a'],
  ['#7a2f3f', '#2f5f7a', '#c98a2e', '#e8dcc0', '#4a6a3a', '#a84a2a'],
  ['#2e3f6e', '#8a2f3a', '#c9a24a', '#4a4a58', '#5f7f8f', '#e0d6c0'],
  ['#d9482b', '#2a3a4a', '#e8b23a', '#f0ede4', '#3f7fa0', '#5a6068'],
  ['#f0ede0', '#e8734a', '#4fae9a', '#f2c23a', '#6a8fd0'],
  ['#e8dcc0', '#d9482b', '#2f6f8f', '#f2b82a', '#4a7a4a', '#7a3f5a', '#f4f1e6'],
  ['#d9482b', '#2f6f8f', '#f6f1e2', '#4a7a4a', '#7a3f5a', '#2a3a4a', '#e8734a'],
];

export function build(pl, cells, W) {
  // W is the world being filled in: things that stay, lamps, movers, places to be and people to be there
  W.still = pl.L.map(blank);
  W.lamps = [];
  W.movers = [];
  W.fires = [];
  W.folk = [];
  W.cells = cells;
  const by = {};
  cells.forEach((c) => {
    by[c.id] = c;
    c.spots = [];
    c.r = rng(c.k * 97 + c.j * 13 + c.n * 7 + 5);
  });
  for (const L of pl.L) L.cells = cells.filter((c) => c.k === L.k);
  for (const c of cells) {
    if (!c.k) continue;
    const ctx = { lamps: W.lamps, fires: W.fires, cell: c, lo: c.y - 0.5, hi: c.y + 1.86 },
      a = Math.min(c.t, c.t0 + 0.02) + 0.0015,
      X = { x: c.x, y: c.y, z: 0, a, b: 0.007 },
      y = new Yard(W.still[c.k], X, c.r, ctx);
    c.a = a;
    const [top, soil] = GROUND[c.k],
      deep = c.w > 2.3 ? 0.6 : c.j ? 0.19 : 0.6;
    X.b = 0.003;
    y.box(0, -deep, 0, c.w + 0.7, deep - 0.03, 2, soil, { t: EARTH }).box(
      0,
      -0.035,
      0,
      c.w + 0.7,
      0.035,
      2,
      top,
      { t: c.k > 3 && c.k < 7 ? STONE : EARTH },
    );
    X.b = 0.007;
    y.k = 2;
    const S = {
      W,
      c,
      y,
      by,
      spot: (x, z, pose, o = {}) => {
        c.spots.push({
          x: c.x + x,
          z,
          y: c.y + (o.y || 0),
          pose,
          dur: o.dur ?? 5,
          face: o.face,
          item: o.item,
          give: o.give,
          role: o.role || 0,
          busy: 0,
        });
        return S;
      },
      many: (n, f) => {
        for (let i = 0; i < n; i++) f(i, n);
        return S;
      },
      folk: (n, o = {}) => {
        if (S.c.k > 4 && !o.role) n = Math.round(n * 1.35);
        for (let i = 0; i < n; i++) W.folk.push({ c, role: 0, hats: [0], cloth: CLOTH[c.k], ...o, i });
        return S;
      },
      move: (f) => {
        W.movers.push({ k: c.k, a: a + 0.006, X: { x: c.x, y: c.y, z: 0 }, f });
        return S;
      },
    };
    const F = CELLS[c.id] || LATER[c.id];
    if (F) F(y, S, c.w / 2, c);
  }
  sea(pl, W);
  joints(pl, W);
  return W;
}

/* the thin joints between the letters: one at a time, please */
function joints(pl, W) {
  for (const l of pl.links) {
    if (!l.k) continue;
    const [a, b] = l.P.length > 2 ? [l.P[l.P.length - 2], l.P[l.P.length - 1]] : l.P,
      x0 = a[0],
      x1 = b[0],
      y = a[1] - 0.25,
      len = x1 - x0,
      k = l.k,
      T = l.T[l.T.length - 1],
      y0 = new Yard(W.still[k], { x: (x0 + x1) / 2, y, z: 0, a: l.T[0] }, rng(k), null);
    y0.box(0, -0.12, 0, len + 0.6, 0.12, 0.6, GROUND[k][0], { t: k > 3 && k < 7 ? STONE : EARTH });
    const X = { x: x0, y, z: 0 };
    if (k === 1)
      W.movers.push({
        k,
        a: l.T[0],
        X,
        f: (q, t) => {
          // the long walk out of the sea. The last one has second thoughts
          const n = 6,
            s = t * 0.16;
          for (let i = 0; i < n; i++) {
            const u = (s / len + i / n) % 1,
              x = u * len,
              e = Math.sin(Math.min(1, u * 9, (1 - u) * 9) * 1.57),
              st = Math.min(5, Math.floor(u * 6)),
              back = st === 5 && u > 0.9,
              c = ['#e59a3c', '#d98a4a', '#b5703c', '#8a5a38', '#7a4a34', '#9a5a3a'][st],
              g = Math.sin(t * 7 + i);
            q.at(x, 0, 0.04, back ? Math.PI : 0, 0.92 * e, (z) => {
              if (st === 0) fish(z, 0, 0.1, 0, 0.3, 1, t, c, { legs: 1 });
              else if (st === 1) {
                fish(z, 0, 0.13, 0, 0.32, 1, t, c, { legs: 1 });
              } else if (st === 2) z.at(0, 0, 0, 0, 0.7, (m) => beast(m, 'dino', t, x * 5));
              else {
                const h = [0.0, 0.0, 0.0, 0.22, 0.3, 0.36][st],
                  ln = [0, 0, 0, 0.8, 0.4, 0.02][st];
                z.ball(Math.sin(ln) * h * 0.45, h * 0.38, 0, h * 0.42, c, { h: h * 0.55 })
                  .ball(Math.sin(ln) * h * 0.95, h * 0.82, 0, h * 0.32, st === 5 ? '#c98f68' : c)
                  .box(-0.03, 0, 0.04, 0.05, h * 0.45, 0.05, c, { rz: g * 0.5 })
                  .box(0.03, 0, -0.04, 0.05, h * 0.45, 0.05, c, { rz: -g * 0.5 })
                  .box(Math.sin(ln) * h * 0.7, h * 0.72, 0.1, 0.045, -h * 0.5, 0.045, c, {
                    rz: st === 5 ? -g * 0.5 : 0.5,
                  });
              }
            });
          }
        },
      });
    else if (k === 6)
      W.movers.push({
        k: 6,
        a: l.T[0],
        X,
        f: (q, t) => {
          const T0 = t % 17,
            dir = Math.floor(t / 17) % 2 ? -1 : 1,
            x = (dir > 0 ? 0 : len) + dir * (T0 * 1.3 - 5);
          for (let i = 0; i < 4; i++) {
            const X0 = x + i * 0.92 * -dir;
            const e = Math.min(smooth(-0.1, 0.5, X0), smooth(len + 0.1, len - 0.5, X0));
            if (e > 0.02)
              q.at(X0, 0.015, 0, 0, e, (z) =>
                z
                  .box(0, 0.05, 0, 0.86, 0.3, 0.3, '#8fa3ad', { gl: 0.4 })
                  .box(-0.28, 0.17, 0, 0.2, 0.13, 0.31, '#ffdf9a', { em: 0.42 })
                  .box(0, 0.17, 0, 0.2, 0.13, 0.31, '#ffdf9a', { em: 0.42 })
                  .box(0.28, 0.17, 0, 0.2, 0.13, 0.31, '#ffdf9a', { em: 0.42 })
                  .box(0, 0.1, 0, 0.87, 0.04, 0.31, '#d9482b')
                  .cyl(-0.3, 0.05, -0.1, 0.08, 0.2, null, '#23262a', { rx: 1.57 })
                  .cyl(0.3, 0.05, -0.1, 0.08, 0.2, null, '#23262a', { rx: 1.57 }),
              );
          }
        },
      });
    else {
      const n = Math.max(1, Math.round(len / 0.8));
      for (let i = 0; i < n; i++)
        W.folk.push({
          c: { k, id: 'j' + k, x0: x0 + 0.1, x1: x1 - 0.1, w: len, y, a: T - 0.002, spots: [], lane: 0 },
          role: 20,
          walk: 1,
          i,
          n,
          cloth: CLOTH[k],
          hats: CROWD.hats,
          items: [0, 10, 11, 0],
          z: 0.03,
          seed: 0.5,
        });
    }
  }
}
/* P: warm sea. Nobody is anybody yet */
function sea(pl, W) {
  const L = pl.L[0],
    r = rng(12),
    y = new Yard(W.still[0], { x: L.x, y: L.y, z: 0, a: 0, b: 0.012 }, r, {
      lamps: W.lamps,
      fires: [],
      cell: { k: 0 },
    }),
    REEF = ['#e8604a', '#f0a03c', '#d94f7a', '#f2d9b0', '#8f5fc0', '#4fc0a8', '#f4746a'],
    X = y.X;
  const plant = (x, yy, z, s, dir = 0) => {
    X.a = Math.max(0.001, probe(pl, L.x + x, L.y + yy + 0.1, 0).t) + 0.004;
    y.k = 0;
    y.at(x, yy, z, r() * 6, s, (q) => {
      const c = q.pick(REEF),
        c2 = q.pick(REEF),
        k = Math.floor(r() * 6);
      if (k === 0)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            d = 0.04 * Math.sqrt(i) * 2.4;
          q.cyl(Math.cos(a) * d, 0, Math.sin(a) * d, 0.07, q.n(0.2, 0.5), null, c, { sway: 0.02 }).ball(
            Math.cos(a) * d,
            q.n(0.2, 0.42),
            Math.sin(a) * d,
            0.1,
            c2,
            { em: 0.12 },
          );
        }
      else if (k === 1)
        for (let i = 0; i < 7; i++)
          q.cone(0, 0, 0, 0.1, q.n(0.4, 0.7), c, { ry: i, rz: q.n(-0.7, 0.7), sway: 0.05 });
      else if (k === 2) {
        q.ball(0, 0, 0, 0.42, c, { h: 0.3, t: STONE });
        for (let i = 0; i < 6; i++) q.ball(q.n(-0.16, 0.16), 0.2, q.n(-0.1, 0.16), 0.07, c2, { em: 0.2 });
      } else if (k === 3)
        for (let i = 0; i < 6; i++)
          q.box(q.n(-0.14, 0.14), 0, q.n(-0.1, 0.1), 0.05, q.n(0.5, 1.15), 0.012, '#4f9a5a', {
            sway: 0.28,
            seed: i / 6,
          });
      else if (k === 4) {
        q.cut(0, 0, 0, 0.1, 0.22, c);
        for (let i = 0; i < 12; i++)
          q.cone(0, 0.2, 0, 0.04, 0.26, c2, { ry: (i / 12) * TAU, rz: 0.9, sway: 0.12, em: 0.15 });
      } else {
        q.p(4, 0, 0, 0, 0.5, 0.5, 0.04, c, { t: BARS, sway: 0.03 });
        q.ball(0.2, 0, 0.1, 0.14, c2);
      }
    });
  };
  for (let i = 0; i < 26; i++)
    plant(r() * 1.5 - 0.75, -0.93 + Math.abs(r() - 0.5) * 0.25, r() * 1.1 - 0.55, 0.5 + r() * 0.5); // the floor of the stem
  for (let i = 0; i < 34; i++) {
    const u = r() * 2.7 + 0.7,
      z = r() * 1.0 - 0.5;
    plant(u, 3.03 + z * z * 0.5, z, 0.35 + r() * 0.45);
  }
  for (let i = 0; i < 16; i++) {
    const u = r() * 1.9 + 0.8,
      z = r() * 1 - 0.5;
    plant(u, 7.03 + z * z * 0.5, z, 0.35 + r() * 0.5);
  }
  for (let j = 0; j < 9; j++) {
    const s = j % 2 ? 1 : -1,
      yy = 0.5 + j * 0.82;
    X.a = probe(pl, L.x, L.y + yy, 0).t + 0.002;
    y.ball(s * 0.92, yy, -0.25, 0.7, '#7a8a80', { t: STONE, h: 0.34 });
    plant(s * 0.66, yy + 0.27, -0.1, 0.34 + r() * 0.3);
    plant(s * 0.74, yy + 0.25, 0.12, 0.3);
  }
  for (let j = 0; j < 7; j++) {
    const a = -1.2 + j * 0.4;
    X.a = probe(pl, L.x + 2.6 + 2.8 * Math.cos(a), L.y + 6 + 2.8 * Math.sin(a), 0).t + 0.002;
    y.ball(2.6 + 2.84 * Math.cos(a), 5.85 + 2.84 * Math.sin(a), -0.2, 0.6, '#7a8a80', { t: STONE, h: 0.4 });
    plant(2.6 + 2.62 * Math.cos(a), 6.1 + 2.62 * Math.sin(a), 0, 0.36);
  }
  // creatures ride the current. The further along, the more there is to them
  const S0 = L.strokes[0],
    S1 = L.strokes[1],
    way = (u) => {
      const s = u < 0.42 ? S0 : S1,
        t = L.t0 + (L.t1 - L.t0) * u;
      let i = 0;
      while (i < s.T.length - 2 && s.T[i + 1] < t) i++;
      const h = clamp((t - s.T[i]) / (s.T[i + 1] - s.T[i])),
        a = s.P[i],
        b = s.P[i + 1],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [mix(a[0], b[0], h) - L.x, mix(a[1], b[1], h) - L.y, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
  const who = [];
  for (let i = 0; i < 150; i++) {
    const u = Math.pow(r(), 1.05);
    who.push({
      u,
      kind:
        u < 0.13
          ? 'speck'
          : u < 0.24
            ? 'cell'
            : u < 0.42
              ? r() < 0.55
                ? 'jelly'
                : 'worm'
              : u < 0.62
                ? r() < 0.5
                  ? 'jelly'
                  : 'shell'
                : r() < 0.8
                  ? 'fish'
                  : 'shell',
      o: r() * 1.3 - 0.65,
      z: r() * 1.1 - 0.55,
      s: 0.6 + r() * 0.8,
      f: r() * 9,
      c: REEF[i % 7],
    });
  }
  for (let i = 0; i < 90; i++)
    who.push({
      u: r() * 0.2,
      kind: 'speck',
      o: r() * 1.5 - 0.75,
      z: r() - 0.5,
      s: 0.4 + r(),
      f: r() * 9,
      c: '#fff0b0',
    });
  W.movers.push({
    k: 0,
    a: -1,
    X: { x: L.x, y: L.y, z: 0 },
    f: (q, t, p, w) => {
      for (const b of who) {
        const T = L.t0 + (L.t1 - L.t0) * b.u,
          g = smooth(T, T + 0.006, p);
        if (g <= 0.01) continue;
        const u = clamp(b.u + 0.035 * Math.sin(t * 0.11 * b.s + b.f)),
          [x, yy, dx, dy] = way(u),
          sc = w.scare(L.x + x, L.y + yy),
          o = b.o * 0.95 + 0.1 * Math.sin(t * 0.6 + b.f) + sc * 0.5 * Math.sign(b.o),
          X = x - dy * o,
          Y = yy + dx * o + 0.06 * Math.sin(t * 0.9 + b.f * 2),
          s = b.s * g,
          dir = Math.cos(t * 0.11 * b.s + b.f) > 0 ? 1 : -1;
        if (b.kind === 'speck') q.ball(X, Y, b.z, 0.055 * s, b.c, { em: 0.55 });
        else if (b.kind === 'cell') {
          const d = 0.5 + 0.5 * Math.sin(t * 0.5 + b.f);
          for (const e of [-1, 1])
            q.ball(X + e * d * 0.06 * s, Y, b.z, 0.13 * s, '#bff0dc', { gl: 0.6, em: 0.18 }).ball(
              X + e * d * 0.06 * s,
              Y + 0.045 * s,
              b.z + 0.05 * s,
              0.045 * s,
              b.c,
              { em: 0.4 },
            );
        } else if (b.kind === 'jelly') {
          const b1 = Math.sin(t * 2.2 + b.f),
            w0 = 0.26 * s * (1 + 0.16 * b1);
          q.ball(X, Y, b.z, w0, b.c, { h: 0.2 * s * (1 - 0.15 * b1), em: 0.32, gl: 0.5 });
          for (let i = 0; i < 5; i++)
            q.box(X + (i - 2) * 0.045 * s, Y - 0.26 * s, b.z, 0.012 * s, 0.32 * s, 0.012 * s, '#ffe3d0', {
              em: 0.3,
              rz: Math.sin(t * 2.2 + b.f + i) * 0.16,
            });
        } else if (b.kind === 'worm') {
          for (let i = 0; i < 6; i++)
            q.ball(
              X - dir * i * 0.045 * s,
              Y + 0.035 * Math.sin(t * 4 + i * 0.9 + b.f),
              b.z,
              0.06 * s * (1 - i * 0.07),
              b.c,
              { gl: 0.3 },
            );
          q.ball(X + dir * 0.03 * s, Y + 0.03, b.z + 0.02, 0.02, '#1a1a1a');
        } else if (b.kind === 'shell') {
          const w = 0.22 * s,
            r = 0.35 * Math.sin(t * 0.7 + b.f);
          q.at(X, Y, b.z, dir < 0 ? Math.PI : 0, w, (z) => {
            z.p(3, 0, 0, 0, 1, 1, 0.62, b.c, { t: 12, gl: 0.5, rz: r })
              .p(3, -0.05, 0.2, 0.1, 0.55, 0.55, 0.5, '#f9ead0', { gl: 0.4 })
              .ball(-0.02, 0.36, 0.3, 0.2, b.c);
            for (let i = 0; i < 5; i++)
              z.box(0.42, 0.1 + i * 0.07, (i % 2) * 0.1 - 0.05, 0.5, 0.05, 0.05, '#ffd9b8', {
                rz: -0.5 + i * 0.16 + 0.25 * Math.sin(t * 3 + i + b.f),
              });
          });
        } else fish(q, X, Y, b.z, 0.22 * s, dir * (sc > 0.1 ? -1 : 1), t + b.f, b.c);
      }
      // the first one with somewhere to go
      const g = smooth(0.06, 0.066, p);
      if (g > 0.01)
        fish(
          q,
          0.9 + 0.25 * Math.sin(t * 0.3),
          3.32 + 0.03 * Math.sin(t * 6),
          0.3,
          0.42 * g,
          -1,
          t,
          '#f2b03c',
          { legs: 1, c2: '#e8604a' },
        );
    },
  });
  for (const [u, x] of [
    [0.02, 0],
    [0.12, 0.2],
    [0.25, -0.2],
    [0.42, 0],
    [0.6, 0],
    [0.8, 0],
  ]) {
    const [a, b] = way(u);
    W.lamps.push(L.x + a + x, L.y + b, 0.3, 1.5, 0.5, 0.8, 0.62, 0.15, L.t0 + (L.t1 - L.t0) * u, -99, 99, 0);
  }
}
