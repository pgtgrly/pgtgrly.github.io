// Ten letters, ten ages. Every floor of every letter is one small scene; "S" collects who lives there and what there is to do.
import { TAU, clamp, smooth, probe, rng, mix } from './tube.js';
import {
  Yard,
  blank,
  beast,
  fish,
  bird,
  PLANK,
  BRICK,
  GLOW,
  THATCH,
  WATER,
  STONE,
  LEAVES,
  STRIPE,
  TILE,
  EARTH,
  BARS,
} from './things.js';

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
const CLOTH = [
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
    const F = CELLS[c.id];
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

const CROWD = { hats: [0, 0, 2, 7, 1, 0, 6, 4], items: [0, 0, 0, 11, 0, 10, 0, 16] };
const CELLS = {
  /* R: reeds, and things that crawl out of them */
  '1.0.0'(y, S, h) {
    y.water(-0.15, 0, 1.5, 1.4, '#3f9a8a')
      .reeds(-0.55, -0.1, 0.5, 16, 1.2)
      .reeds(0.1, -0.35, 0.9, 14, 0.95)
      .rock(0.62, 0.1, 0.45)
      .rock(0.45, 0.35, 0.25);
    for (const x of [-0.3, 0, 0.15]) y.cyl(x, 0.035, 0.3 - x * 0.4, 0.17, 0.012, null, '#5fae5a');
    S.move((q, t) => {
      fish(q, 0.42 + 0.05 * Math.sin(t * 0.5), 0.2 + 0.02 * Math.sin(t * 7), 0.34, 0.34, 1, t, '#e59a3c', {
        legs: 1,
      });
      fish(q, -0.3 + 0.3 * Math.sin(t * 0.4), 0.02, 0.1, 0.22, Math.cos(t * 0.4), t, '#c8573c');
    });
  },
  '1.1.0'(y, S, h) {
    y.water(0, 0.1, 1.7, 1.2, '#4a9a78').reeds(-0.6, -0.2, 0.35, 9, 1.1).reeds(0.62, -0.1, 0.3, 9, 1.3);
    for (let i = 0; i < 7; i++)
      y.cyl(
        -0.45 + (i % 4) * 0.28,
        0.035,
        0.05 + (i % 3) * 0.19,
        0.2,
        0.014,
        null,
        i % 2 ? '#6fb84a' : '#4f9a4a',
      );
    y.ball(0.12, 0.05, 0.3, 0.1, '#f7c9d8', { h: 0.08 });
    S.move((q, t) => {
      [
        [-0.45, 0.05],
        [-0.17, 0.24],
        [0.39, 0.05],
        [0.11, 0.43],
      ].forEach(([x, z], i) => {
        const j = Math.max(0, Math.sin(t * 0.8 + i * 2.1) - 0.93) * 7;
        q.ball(x, 0.05 + j * 0.5, z, 0.12, i % 2 ? '#8fc83a' : '#d98a2e', { h: 0.08 })
          .ball(x + 0.03, 0.11 + j * 0.5, z + 0.03, 0.035, '#f4f0dc')
          .ball(x + 0.04, 0.115 + j * 0.5, z + 0.045, 0.018, '#111111')
          .ball(x, 0.045 + j * 0.5, z + 0.06, 0.1 * (0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))), '#f0e6a0', {
            h: 0.05,
          });
      });
      for (let i = 0; i < 3; i++) {
        const a = t * 0.7 + i * 2,
          x = Math.sin(a) * 0.5,
          yy = 1 + 0.25 * Math.sin(a * 1.7 + i);
        q.box(x, yy, 0.1, 0.2, 0.022, 0.022, i ? '#3fb0c8' : '#e0503c', { gl: 0.5 });
        for (const e of [-1, 1])
          q.box(x + 0.05, yy + 0.01, 0.1, 0.04, 0.008, 0.34, '#e8fbff', {
            rx: e * 0.3 * Math.sin(t * 40 + i),
            gl: 1,
          });
      }
    });
  },
  '1.3.0'(y, S, h) {
    y.fern(-0.45, 0.1, 0.8)
      .fern(0.4, -0.2, 1.0, '#3f7a3c')
      .fern(0.05, 0.35, 0.45, '#6aa84a')
      .rock(0.55, 0.35, 0.3)
      .tree(-0.1, -0.35, 1.5, '#4f8a3f', { t: '#4a3a28' });
    S.move((q, t) => {
      for (let i = 0; i < 7; i++)
        q.ball(
          -0.6 + i * 0.06 + ((t * 0.03) % 0.9),
          0.02 + 0.012 * Math.sin(t * 5 - i),
          0.45,
          0.075 - Math.abs(i - 3) * 0.006,
          i ? '#b5472e' : '#5a2418',
          { h: 0.06 },
        );
    });
  },
  '1.4.0'(y, S, h) {
    y.water(-1.3, 0.15, 1.7, 1.1, '#5aa58a')
      .reeds(-2.2, -0.2, 0.5, 10, 0.9)
      .fern(0.1, -0.35, 0.7)
      .palm(1.0, -0.3, 1.25)
      .fern(2.0, -0.1, 0.7, '#3f7a3c')
      .palm(-0.4, -0.35, 1.05)
      .rock(1.6, 0.35, 0.3)
      .grass(0.9, 0.2, 2.6, 0.8, 60, '#79a83e');
    S.move((q, t, p, w) => {
      const g = t * 0.12,
        x = -0.7 + 0.8 * Math.sin(g);
      q.at(x, 0, 0.05, Math.cos(g) > 0 ? 0 : Math.PI, 0.56, (z) => beast(z, 'long', t, x * 1.6));
      for (let i = 0; i < 4; i++) {
        const a = t * 0.5 + i * 0.5,
          X = 1.3 + 0.8 * Math.sin(a * 0.5 + i);
        q.at(X, 0, 0.3 - i * 0.08, Math.cos(a * 0.5 + i) > 0 ? 0 : Math.PI, 0.5 + i * 0.06, (z) =>
          beast(z, 'dino', t + i, X * 4),
        );
      }
    });
  },
  '1.3.1'(y, S) {
    y.rock(0, -0.1, 0.9, '#9a8f7a').rock(0.4, 0.2, 0.5, '#8a806c');
    for (let i = 0; i < 14; i++)
      y.cyl(
        -0.05 + 0.2 * Math.cos(i),
        0.58 + (i % 3) * 0.02,
        -0.05 + 0.2 * Math.sin(i),
        0.025,
        0.28,
        null,
        '#6a4a2e',
        { rz: 1.4, ry: i * 1.3 },
      );
    for (let i = 0; i < 4; i++) y.ball(-0.14 + i * 0.07, 0.62, 0.02, 0.1, '#efe6cc', { h: 0.13 });
    y.fern(-0.6, 0.2, 0.6);
    S.move((q, t) => {
      q.at(-0.02, 0.8 + 0.02 * Math.sin(t * 2), -0.05, 0, 1, (z) => {
        z.ball(0, -0.06, 0, 0.2, '#b5603a', { h: 0.16 })
          .cone(0.13, 0.07, 0, 0.07, 0.3, '#e0a04a', { rz: -1.7 + 0.2 * Math.sin(t) })
          .cone(-0.02, 0.1, 0, 0.06, 0.22, '#d0483a', { rz: 1.2 });
        for (const e of [-1, 1])
          z.box(0, 0.02, e * 0.02, 0.16, 0.015, 0.5, '#d98a5a', { rx: e * (0.5 + 0.4 * Math.sin(t * 1.3)) });
      });
    });
  },
  '1.2.0'(y, S, h) {
    for (const [x, z, k] of [
      [-2.0, -0.3, 1.5],
      [-0.9, -0.4, 1.35],
      [0.6, -0.4, 1.55],
      [1.9, -0.3, 1.3],
    ])
      y.tree(x, z, k, S.y.pick(['#4f8a3c', '#3f7a40', '#6a9a3a']), {
        fruit: x > 0 ? '#e8a03a' : 0,
        t: '#5a4230',
      });
    y.fern(-1.5, 0.25, 0.5).fern(0.1, 0.3, 0.45).bush(1.3, 0.3, 0.35).grass(0, 0.1, 4.6, 0.9, 70, '#6f9f3e');
    S.move((q, t) => {
      for (let i = 0; i < 4; i++) {
        const x = -1.7 + i * 1.1,
          a = Math.sin(t * 1.5 + i * 2) * 0.7;
        q.at(x, 0.92, 0.12, 0, 1, (z) => {
          z.box(0, 0.16, 0, 0.5, 0.03, 0.03, '#5a4230');
          z.at(Math.sin(a) * 0.12, 0.02 - 0.03 * Math.cos(a), 0, 0, 1, (m) =>
            m
              .ball(0, -0.12, 0, 0.15, '#5a3c28', { h: 0.19 })
              .ball(0.02, 0.03, 0.02, 0.11, '#7a5238')
              .box(0.03, 0.06, 0, 0.02, 0.13, 0.02, '#5a3c28', { rz: -a })
              .box(-0.05, -0.2, 0, 0.02, 0.12, 0.02, '#5a3c28', { rz: a }),
          );
        });
      }
      const X = Math.sin(t * 0.15) * 1.8;
      q.at(X, 0, 0.3, Math.cos(t * 0.15) > 0 ? 0 : Math.PI, 0.9, (z) => beast(z, 'ape', t, X * 3));
    });
  },
  '1.1.1'(y, S) {
    y.tree(-0.3, -0.25, 1.5, '#5f963e', { fruit: '#d9482b' })
      .bush(0.55, -0.1, 0.4)
      .grass(0, 0.1, 1.7, 0.9, 34)
      .rock(0.4, 0.35, 0.22);
    S.spot(-0.1, 0.25, 'stand', { dur: 3 })
      .spot(0.4, 0.1, 'point', { dur: 3 })
      .spot(-0.55, 0.3, 'eat', { dur: 5 })
      .folk(3, { hats: [0], cloth: ['#5a3c28', '#6a4a30'], bare: 1 });
  },
  '1.0.1'(y, S) {
    y.rock(-0.45, -0.15, 0.6, '#a09070').rock(0.5, 0.1, 0.35).grass(0, 0.1, 1.5, 1, 40).fern(-0.6, 0.3, 0.5);
    S.spot(0.35, 0.3, 'look', { dur: 6, face: 1.4 })
      .spot(0, 0.2, 'point', { dur: 4, face: 1.2 })
      .spot(-0.2, 0.4, 'stand', { dur: 4, face: 1.4 })
      .spot(0.55, 0.1, 'sit', { dur: 7, face: 1 })
      .folk(5, { cloth: ['#8a5c38', '#a87848', '#6a4a30'], bare: 1 });
  },

  /* A: fires and huts */
  '2.0.0'(y, S) {
    y.hut(-0.38, -0.2, 0.75, 1.0).fire(0.34, 0.28, 0.75).rock(0.62, 0, 0.22).barrel(0.6, -0.3, 0.16);
    S.spot(0.1, 0.3, 'sit', { face: 1.4 })
      .spot(0.36, 0.5, 'sit', { face: 3.1 })
      .spot(0.55, 0.3, 'stir', { face: -1.4, dur: 8 })
      .spot(-0.35, 0.35, 'hammer', { face: 0, item: 3 })
      .folk(5, { hats: [0, 5, 0] })
      .move((q, t) => q.at(0.08, 0, 0.48, -0.6, 0.9, (z) => beast(z, 'dog', t, 0)));
  },
  '2.2.0'(y, S, h) {
    // the wall where they keep what happened
    y.ball(-0.1, -0.2, -0.5, 2.1, '#a8764f', { h: 1.9, d: 0.8, t: STONE }).box(
      -0.05,
      0.1,
      -0.16,
      1.25,
      1.1,
      0.1,
      '#c08e62',
      { t: 0 },
    );
    const ink = '#5a1c10',
      w = (x, yy, a, b, r = 0, c = ink) => y.box(-0.05 + x, yy, -0.1, a, b, 0.015, c, { rz: r });
    w(-0.42, 0.5, 0.3, 0.13);
    w(-0.55, 0.42, 0.03, 0.12);
    w(-0.33, 0.42, 0.03, 0.12);
    w(-0.24, 0.58, 0.12, 0.09);
    w(-0.2, 0.66, 0.02, 0.12, -0.4);
    for (let i = 0; i < 3; i++) {
      w(-0.05 + i * 0.11, 0.38, 0.02, 0.12);
      w(-0.05 + i * 0.11, 0.5, 0.06, 0.05);
      w(-0.02 + i * 0.11, 0.44, 0.1, 0.015, 0.4);
    }
    y.fire(0.5, 0.3, 0.55, 0.95);
    S.spot(-0.35, 0.08, 'paint', { face: 3.14, dur: 9 })
      .spot(0.2, 0.1, 'paint', { face: 3.14, dur: 7 })
      .spot(0.1, 0.45, 'point', { face: 2.6 })
      .spot(-0.5, 0.4, 'sit', { face: 2.8 })
      .folk(4, { hats: [0, 5] })
      .move((q, t, p, w0) => {
        const n = w0.told(S.c.t),
          g = w0.memory(S.c.t);
        if (g < 0.01) return;
        q.X.g = g;
        q.cyl(0.32, 0.62, -0.085, 0.11, 0.34, 0.02, '#8a2412').ball(0.32, 0.9, -0.085, 0.11, '#8a2412', {
          d: 0.02,
        });
        for (let i = 0; i < 7; i++)
          q.box(
            0.32 + Math.cos((i / 6) * Math.PI) * 0.13,
            0.55 - Math.sin((i / 6) * Math.PI) * 0.1,
            -0.08,
            0.015,
            0.09,
            0.01,
            '#e8a03a',
            { rz: Math.PI / 2 - (i / 6) * Math.PI },
          );
        for (let i = 0; i < Math.min(n, 12); i++)
          q.box(0.12 + i * 0.035, 0.24, -0.08, 0.012, 0.08, 0.01, '#8a2412', { rz: i % 5 === 4 ? 0.9 : 0 });
        q.X.g = 1;
      });
  },
  '2.3.0'(y, S, h) {
    y.pine(-1.45, -0.2, 1.15)
      .pine(1.4, -0.3, 1.3)
      .rock(1.0, 0.35, 0.25)
      .grass(0, 0.1, 3, 0.8, 40, '#b0944a')
      .tent(0.95, -0.15, 0.5, 0.5, '#8a5a3a', 0.3);
    S.spot(-0.9, 0.35, 'cheer', { face: 0.8 })
      .spot(0.6, 0.4, 'point', { face: -1 })
      .spot(1.3, 0.2, 'eat')
      .spot(-0.3, 0.5, 'wave')
      .folk(6, { hats: [5, 0] })
      .move((q, t) => {
        const g = t * 0.16,
          x = -0.35 + 0.55 * Math.sin(g),
          d = Math.cos(g) > 0;
        q.at(x, 0, -0.02, d ? 0 : Math.PI, 1.02, (z) => {
          beast(z, 'mammoth', t, x * 1.6);
          z.box(0, 0.66, 0, 0.3, 0.05, 0.3, '#c9452e', { t: BARS })
            .ball(0, 0.69, 0, 0.15, '#9a5a34', { h: 0.24 })
            .ball(0, 0.9, 0, 0.13, '#d9a57a')
            .box(0.1, 0.8, 0.04, 0.2, 0.03, 0.03, '#d9a57a', { rz: 0.3 + 0.2 * Math.sin(t * 2) });
        });
      });
  },
  '2.4.0'(y, S) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3,
        x = Math.cos(a) * 0.62,
        z = Math.sin(a) * 0.42 - 0.05;
      y.box(x, 0, z, 0.16, 0.62, 0.12, '#8f8a80', { t: STONE, ry: -a });
      if (i % 2 === 0) y.box(x * 0.92, 0.62, z, 0.42, 0.1, 0.14, '#9c968a', { t: STONE, ry: -a + 1.4 });
    }
    y.fire(0, 0, 0.6, 1.3);
    S.spot(-0.2, 0.3, 'dance', { dur: 9 })
      .spot(0.22, 0.3, 'dance', { dur: 9 })
      .spot(0, 0.42, 'dance', { dur: 9 })
      .spot(-0.3, -0.1, 'dance', { dur: 9 })
      .spot(0.32, -0.05, 'pray', { dur: 9, face: -1.5 })
      .folk(6, { hats: [5, 0, 5] });
  },
  '2.2.1'(y, S) {
    // the wheel, second attempt
    y.box(-0.5, 0, -0.3, 0.04, 0.8, 0.04, '#6a4630')
      .box(0.1, 0, -0.3, 0.04, 0.8, 0.04, '#6a4630')
      .box(-0.2, 0.74, -0.3, 0.7, 0.03, 0.03, '#6a4630');
    for (let i = 0; i < 4; i++)
      y.box(-0.42 + i * 0.15, 0.42, -0.29, 0.1, 0.32, 0.02, i % 2 ? '#c98a5a' : '#a8643c', { sway: 0.1 });
    y.box(0.5, 0, -0.25, 0.34, 0.34, 0.08, '#a08660', { t: PLANK, rz: 0.2 }).rock(-0.6, 0.3, 0.25);
    S.spot(0.05, 0.3, 'push', { face: 1.57, dur: 7 })
      .spot(-0.35, 0.25, 'hammer', { item: 3, dur: 6 })
      .spot(0.62, 0.35, 'laugh', { face: -1.3 })
      .folk(4, { hats: [0, 5] })
      .move((q, t) => {
        const u = (t * 0.25) % 1,
          a = Math.min(u * 1.6, 1),
          e = (a * a * (3 - 2 * a) * Math.PI) / 2;
        q.at(0.28, 0, 0.28, 0, 1, (z) =>
          z.box(
            Math.sin(e * 2) * 0.07,
            0.02 + Math.abs(Math.sin(e * 2)) * 0.05,
            0,
            0.26,
            0.26,
            0.07,
            '#9a7a4c',
            { t: PLANK, rz: -e },
          ),
        );
      });
  },
  '2.0.1'(y, S) {
    y.water(0.25, 0, 1.2, 1.6, '#c0603a').rock(-0.55, 0.3, 0.3);
    for (let i = 0; i < 6; i++)
      y.cyl(0.05 + i * 0.09, 0.06, -0.35, 0.085, 0.7, null, '#8a5c38', { rx: 1.57, t: PLANK });
    y.box(0.28, 0.1, 0, 0.025, 0.85, 0.025, '#6a4630')
      .p(4, 0.28, 0.3, 0.0, 0.44, 0.55, 0.02, '#e8d3a8', { rz: 0, sway: 0.06 })
      .reeds(-0.55, -0.3, 0.3, 7, 0.9, '#b08a3c');
    S.spot(0.1, 0.15, 'sit', { y: 0.13, face: 1.5, dur: 9 })
      .spot(0.45, 0.1, 'fish', { y: 0.13, face: 0.4, item: 15, dur: 12 })
      .spot(-0.5, 0.1, 'wave', { face: 1.2 })
      .folk(4);
  },
  '2.1.0'(y, S, h) {
    // three fires, three tellers
    [-2.05, 0.05, 2.1].forEach((x, i) => {
      y.fire(x, 0.1, 1.05, 1.9);
      W0(S).talks.push({ x: S.c.x + x, y: S.c.y, z: 0.1 });
      for (let j = 0; j < 9; j++) {
        const a = 0.35 + (j / 9) * TAU,
          d = j % 2 ? 0.62 : 0.45;
        S.spot(x + Math.cos(a) * d, 0.1 + Math.sin(a) * d * 0.7, j === 6 ? 'tell' : 'sit', {
          face: Math.atan2(-Math.cos(a), -Math.sin(a) * 0.7),
          dur: 14,
          role: 10 + i,
        });
      }
    });
    y.tent(-1.05, -0.4, 0.6, 0.75, '#a8643c', 0.2)
      .tent(1.1, -0.42, 0.65, 0.8, '#8a4a30', -0.15)
      .hut(-2.95, -0.25, 0.6, 0.85)
      .hut(3.0, -0.2, 0.6, 0.85, '#8a5c3c', '#b98a4a');
    for (const x of [-1.05, 1.1]) y.barrel(x + 0.35, 0.2, 0.14);
    for (let i = 0; i < 3; i++) S.folk(8, { role: 10 + i, hats: [0, 5, 0, 0] });
  },

  /* N: fields and boats */
  '3.0.0'(y, S) {
    y.water(0, 0, 1.8, 1.9, '#7fc0c8', 0.02);
    for (let i = 0; i < 3; i++) y.box(0, 0, -0.5 + i * 0.45, 1.9, 0.07, 0.05, '#9a7a4a', { t: EARTH });
    S.many(34, (i) =>
      y.cone(-0.7 + (i % 9) * 0.17, 0.02, -0.32 + Math.floor(i / 9) * 0.2, 0.04, 0.16, '#8fc83c', {
        sway: 0.06,
      }),
    );
    for (let i = 0; i < 6; i++)
      S.spot(-0.55 + i * 0.22, 0.05 + (i % 2) * 0.3, 'hoe', { face: i % 2 ? 0.5 : -0.5, dur: 6 });
    S.folk(6, { hats: [1] });
  },
  '3.1.0'(y, S) {
    y.tree(-0.45, -0.2, 1.15, '#6fa03a', { fruit: '#d9402b' })
      .tree(0.4, -0.3, 1.25, '#5f963a', { fruit: '#d9402b' })
      .grass(0, 0.1, 1.7, 1, 46, '#8fbf4a', 0.08)
      .ladder(0.32, 0.02, 0.7);
    for (const x of [-0.1, 0.12])
      y.cut(x, 0, 0.42, 0.15, 0.2, '#e0b050', { t: THATCH }).box(x, 0.02, 0.5, 0.04, 0.03, 0.02, '#2a1a10');
    S.spot(-0.35, 0.2, 'pick', { item: 4 })
      .spot(0.35, 0.12, 'pick', { y: 0.45, dur: 8, face: 3.1 })
      .spot(0.6, 0.3, 'eat')
      .folk(4, { hats: [1, 4, 0] })
      .move((q, t) => {
        for (let i = 0; i < 9; i++)
          q.ball(
            Math.sin(t * 2 + i * 1.7) * 0.3,
            0.28 + 0.14 * Math.sin(t * 3.1 + i),
            0.4 + 0.1 * Math.cos(t * 2.6 + i * 2),
            0.025,
            '#3a2a10',
          );
      });
  },
  '3.2.0'(y, S) {
    y.grass(0, 0.05, 1.7, 1.1, 80, '#7fb84a', 0.07)
      .fence(-0.8, 0.8, -0.42)
      .flowers(0, 0.2, 1.4, 0.5, 12)
      .rock(0.6, 0.35, 0.2);
    S.spot(0.5, 0.15, 'sit', { face: -1.2, item: 1, dur: 14 })
      .spot(-0.1, 0.45, 'sleep', { dur: 20 })
      .folk(2, { hats: [1] })
      .move((q, t) => {
        for (let i = 0; i < 6; i++) {
          const x = -0.6 + i * 0.2 + 0.06 * Math.sin(t * 0.4 + i),
            z = -0.2 + ((i * 0.37) % 1) * 0.5;
          q.at(x, 0, z, i % 2 ? 0 : 2.6, 0.95, (k) => beast(k, 'sheep', t + i, t * 0.05));
        }
        q.at(0.15 + 0.5 * Math.sin(t * 0.9), 0, 0.42, Math.cos(t * 0.9) > 0 ? 0 : Math.PI, 0.8, (k) =>
          beast(k, 'dog', t, t * 0.8),
        );
      });
  },
  '3.3.0'(y, S, h) {
    S.many(5, (j) =>
      S.many(24, (i) =>
        y
          .box(
            -1.35 + i * 0.085 + (j % 2) * 0.04,
            0,
            -0.55 + j * 0.13,
            0.018,
            0.34 * y.n(0.8, 1.1),
            0.018,
            '#e0a83a',
            { sway: 0.13, seed: i / 24 },
          )
          .ball(-1.35 + i * 0.085 + (j % 2) * 0.04, 0.3, -0.55 + j * 0.13, 0.05, '#f0c050', {
            h: 0.1,
            sway: 0.13,
            seed: i / 24,
          }),
      ),
    );
    y.box(-0.2, 0, 0.3, 0.03, 0.6, 0.03, '#6a4a30')
      .box(-0.2, 0.4, 0.3, 0.5, 0.03, 0.03, '#6a4a30')
      .box(-0.2, 0.22, 0.3, 0.2, 0.24, 0.08, '#4f7fae')
      .ball(-0.2, 0.56, 0.3, 0.16, '#e8c890')
      .cone(-0.2, 0.67, 0.3, 0.3, 0.16, '#c9a24a', { t: THATCH });
    for (let i = 0; i < 3; i++)
      y.cone(0.95 + (i % 2) * 0.22, 0, -0.2 + i * 0.2, 0.22, 0.36, '#e8bc58', { t: THATCH });
    for (let i = 0; i < 6; i++)
      S.spot(-1.2 + i * 0.3, 0.28 + (i % 2) * 0.14, 'hoe', { item: 2, face: 3.1, dur: 5, give: 5 });
    S.spot(1.0, 0.4, 'stack', { role: 0, dur: 2, take: 1 })
      .spot(1.3, 0.3, 'drink')
      .folk(9, { hats: [1, 1, 0] })
      .move((q, t) => {
        for (let i = 0; i < 3; i++) {
          const a = t * 0.5 + i * 2;
          q.at(-0.2 + 0.5 * Math.cos(a), 0.8 + 0.15 * Math.sin(a * 2), 0.2 + 0.2 * Math.sin(a), 0, 1, (k) =>
            bird(k, 0, 0, 0, 0.16, -Math.sin(a), t + i, '#2a2a2e'),
          );
        }
        q.at(1.3 + 0.1 * Math.sin(t * 0.3), 0, 0.1, 0, 0.85, (k) => beast(k, 'ox', t, 0));
      });
  },
  '3.4.0'(y, S) {
    // where the river starts
    y.rock(-0.3, -0.35, 1.2, '#8f9488')
      .rock(0.35, -0.4, 0.9, '#a0a498')
      .rock(0.1, -0.1, 0.5, '#8f9488')
      .water(0.4, 0.25, 0.9, 0.5, '#4fa8d0', 0.03)
      .box(0.12, 0.05, -0.02, 0.24, 0.62, 0.06, '#a8e0f0', { t: WATER, gl: 1, em: 0.25 })
      .pine(-0.6, 0.1, 0.8)
      .pine(0.68, -0.1, 0.7)
      .flowers(-0.35, 0.35, 0.7, 0.3, 10);
    S.spot(-0.1, 0.4, 'drink', { dur: 6, face: 1 })
      .spot(-0.5, 0.35, 'sit', { dur: 9 })
      .folk(2, { hats: [1, 4] })
      .move((q, t) => q.at(-0.32, 0.62, -0.1, 0, 0.8, (k) => beast(k, 'goat', t, 0)));
  },
  '3.2.1'(y, S) {
    y.water(-0.45, 0.2, 0.8, 0.8, '#4fa8d0', 0.03)
      .box(-0.82, -0.1, 0.1, 0.2, 1.8, 0.5, '#9fdcf0', { t: WATER, gl: 1, em: 0.2 })
      .house(0.35, -0.15, 0.75, 0.7, 0.7, { wall: '#d9c8a4', roof: '#a86a3c', rt: THATCH, t: STONE })
      .barrel(0.72, 0.36, 0.15);
    S.spot(0.1, 0.35, 'carry', { give: 6, dur: 2 })
      .spot(0.6, 0.3, 'stack', { dur: 3 })
      .spot(-0.1, 0.45, 'fish', { item: 15, face: -1.2, dur: 14 })
      .folk(4, { hats: [1, 0] })
      .move((q, t) => {
        q.at(-0.16, 0.42, 0.22, 0, 1, (k) => {
          for (let i = 0; i < 8; i++) {
            const a = t * -0.9 + (i / 8) * TAU;
            k.box(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, 0.4, 0.03, 0.05, '#7a5232', { rz: a }).box(
              Math.cos(a) * 0.37,
              Math.sin(a) * 0.37 - 0.05,
              0.04,
              0.03,
              0.12,
              0.2,
              '#8f6440',
              { rz: a },
            );
          }
          k.ring(0, -0.36, 0, 0.72, '#6a4428').cyl(0, 0, 0.1, 0.08, 0.1, null, '#3a2a1c', { rx: -1.57 });
        });
      });
  },
  '3.1.1'(y, S, h) {
    y.water(-0.35, 0, 2.4, 1.9, '#3f9fd0', 0.03)
      .box(1.1, 0, -0.1, 0.9, 0.14, 1, '#a07a4c', { t: PLANK })
      .stall(1.05, -0.1, '#3f7fae', '#e8703a')
      .crate(1.35, 0.3)
      .crate(0.95, 0.38, 0.14)
      .box(-1.42, -0.1, 0.1, 0.2, 1.9, 0.5, '#9fdcf0', { t: WATER, gl: 1, em: 0.2 });
    S.spot(0.8, 0.3, 'stack', { y: 0.14, face: -1.5, dur: 3 })
      .spot(1.2, 0.45, 'carry', { y: 0.14, give: 6, dur: 2 })
      .spot(1.4, 0.1, 'wave', { y: 0.14, face: -1.3 })
      .folk(5, { hats: [1, 0, 4] })
      .move((q, t) => {
        for (let i = 0; i < 2; i++) {
          const a = t * 0.14 + i * 3.1,
            x = -0.45 + 0.62 * Math.sin(a),
            d = Math.cos(a) > 0 ? 0 : Math.PI,
            yy = 0.06 + 0.015 * Math.sin(t * 1.4 + i);
          q.at(x, yy, -0.3 + i * 0.55, d, 0.9, (k) => {
            k.p(6, 0, 0.12, 0, 0.8, -0.13, 0.3, '#8a5232', { t: PLANK })
              .box(0, 0.11, 0, 0.84, 0.03, 0.32, '#c98a4c')
              .box(0, 0.1, 0, 0.03, 0.95, 0.03, '#6a4630')
              .p(4, 0.02, 0.3, 0, 0.62, 0.6, 0.03, i ? '#f2ead6' : '#d9583a', { t: i ? 0 : BARS, sway: 0.05 })
              .ball(-0.25, 0.12, 0, 0.13, '#4f7fae', { h: 0.22 })
              .ball(-0.25, 0.3, 0, 0.12, '#c98f68')
              .cone(-0.25, 0.37, 0, 0.22, 0.1, '#e0c070', { t: THATCH });
          });
        }
      });
  },
  '3.0.1'(y, S) {
    y.at(-0.35, 0, -0.2, 0, 1, (k) =>
      k
        .ball(0, -0.2, 0, 0.85, '#b0663c', { h: 0.95, t: STONE })
        .box(0.05, 0, 0.38, 0.22, 0.22, 0.1, '#ff8a2c', { em: 0.8 })
        .cyl(0, 0.6, 0, 0.16, 0.35, null, '#8a4a30'),
    ).lamp(-0.3, 0.2, 0.35, 0.9, '#ff8a3c', 0.3);
    for (let i = 0; i < 9; i++)
      y.cut(
        0.25 + (i % 3) * 0.2,
        Math.floor(i / 3) * 0.0,
        0.05 + Math.floor(i / 3) * 0.2 - 0.2,
        0.14,
        0.16 + (i % 2) * 0.06,
        ['#c8623a', '#d98a4a', '#3f7fae'][i % 3],
        { rz: Math.PI * 0 },
      );
    S.spot(-0.1, 0.42, 'stir', { face: 0, dur: 12 })
      .spot(0.4, 0.5, 'hammer', { face: 0.4, dur: 6 })
      .spot(-0.55, 0.4, 'carry', { give: 4 })
      .folk(4, { hats: [0, 4] });
  },
  '3.2.2'(y, S) {
    y.at(-0.05, 0, -0.15, 0, 1, (k) => {
      for (const a of [-0.4, 0.4]) for (const b of [-0.25, 0.25]) k.box(a, 0, b, 0.06, 0.3, 0.06, '#6a4a30');
      k.box(0, 0.3, 0, 0.95, 0.5, 0.62, '#a87a48', { t: PLANK })
        .roof(0, 0.8, 0, 1.15, 0.5, 0.85, '#d0a850', { t: THATCH })
        .ladder(0, 0.36, 0.34);
    }).barrel(0.68, 0.3, 0.15);
    S.spot(0.3, 0.4, 'carry', { give: 5 })
      .spot(0, 0.45, 'stack')
      .spot(-0.55, 0.4, 'sit', { dur: 8 })
      .folk(4, { hats: [1] })
      .move((q, t) => {
        for (let i = 0; i < 4; i++) {
          const x = -0.5 + i * 0.3 + 0.05 * Math.sin(t + i),
            n = Math.max(0, Math.sin(t * 3 + i * 2));
          q.ball(x, 0.05, 0.52 - (i % 2) * 0.1, 0.1, '#f2eee0', { h: 0.09 })
            .ball(x + 0.05, 0.12 - n * 0.08, 0.53 - (i % 2) * 0.1, 0.05, '#f2eee0')
            .cone(x + 0.08, 0.14 - n * 0.08, 0.53 - (i % 2) * 0.1, 0.02, 0.05, '#e8902c', { rz: -1.57 });
        }
      });
  },
  '3.3.1'(y, S) {
    for (let i = 0; i < 4; i++) {
      const x = -0.6 + i * 0.4;
      y.box(x, 0, -0.35, 0.03, 0.8, 0.03, '#7a5a3a').leaf(x + 0.1, 0.45, -0.3, 0.4, '#5f8f3a');
      for (let j = 0; j < 3; j++) y.ball(x + 0.1 + j * 0.06, 0.42 - (j % 2) * 0.07, -0.14, 0.09, '#5a2a5e');
    }
    y.cyl(0.1, 0, 0.2, 0.7, 0.22, null, '#8a5c34', { t: PLANK })
      .cyl(0.1, 0.16, 0.2, 0.6, 0.07, null, '#6a2450', { gl: 0.6 })
      .barrel(-0.6, 0.3, 0.2);
    S.spot(0, 0.2, 'dance', { y: 0.14, dur: 20 })
      .spot(0.22, 0.24, 'dance', { y: 0.14, dur: 20 })
      .spot(-0.35, 0.42, 'drink', { dur: 7 })
      .spot(0.65, 0.35, 'laugh')
      .folk(4, { hats: [4, 1, 0] });
  },
  '3.4.1'(y, S) {
    // the stone for the day the sky knocked
    y.steps(-0.02, -0.1, 1, 0.8, '#a8a294')
      .cyl(0, 0, -0.1, 0.95, 0.08, null, '#a8a294', { t: STONE })
      .flowers(0, 0.32, 1.3, 0.3, 12)
      .grass(0, 0, 1.6, 1, 30);
    S.spot(-0.45, 0.25, 'pray', { face: 2.4, dur: 8 })
      .spot(0.45, 0.25, 'pray', { face: -2.4, dur: 8 })
      .spot(0, 0.45, 'dance', { face: 3.1, dur: 8 })
      .spot(-0.25, 0.42, 'dance', { dur: 8 })
      .folk(5, { hats: [1, 4, 0] })
      .move((q, t, p, w) => {
        const g = w.memory(S.c.t);
        q.box(0, 0.08, -0.1, 0.3, 0.7 * (1 - g * 0.9), 0.2, '#8f8a7c', { t: STONE });
        if (g > 0.01) {
          q.X.g = g;
          finger(q, 0, 0.08, -0.1, 1.12, '#b9ae97', '#d8ccb2', 0);
          for (let i = 0; i < 8; i++)
            q.ball(
              Math.cos((i / 8) * TAU) * 0.42,
              0.09,
              -0.1 + Math.sin((i / 8) * TAU) * 0.36,
              0.08,
              i % 2 ? '#e8582c' : '#f4c23a',
            );
          q.X.g = 1;
        }
      });
  },
};
const W0 = (S) => S.W;
Object.assign(CELLS, {
  /* A: towns and mills. Five printers live here, one for each post */
  '4.0.0'(y, S) {
    y.house(-0.25, -0.2, 1.05, 0.8, 0.7, { wall: '#ecd6ac', roof: '#b8472c', sign: '#e8b23a' })
      .crate(0.6, 0.3)
      .at(0.52, 0, -0.05, 0, 1, (k) =>
        k.box(0, 0, 0, 0.3, 0.26, 0.3, '#8a5c38', { t: PLANK }).ball(0, 0.24, 0, 0.2, '#e0b070', { h: 0.1 }),
      );
    post(y, S, -0.25, 0.5);
    S.spot(0.35, 0.4, 'carry', { give: 4 })
      .spot(-0.1, 0.4, 'read', { item: 8, face: 0, dur: 8 })
      .spot(0.65, 0.5, 'stand')
      .folk(5, { hats: [4, 7, 0] });
  },
  '4.2.0'(y, S) {
    y.house(-0.3, -0.25, 0.9, 0.75, 0.6, { wall: '#d8a88a', roof: '#7a3a2c', t: BRICK, sign: '#3a3a40' })
      .box(0.35, 0, 0.15, 0.16, 0.2, 0.12, '#3a3c42')
      .box(0.35, 0.2, 0.15, 0.32, 0.08, 0.14, '#55585e', { gl: 0.5 })
      .box(0.68, 0, -0.2, 0.3, 0.4, 0.3, '#6a4a40', { t: BRICK })
      .box(0.62, 0.14, -0.04, 0.18, 0.14, 0.03, '#ff7a2a', { em: 0.9 });
    y.lamp(0.6, 0.25, 0.1, 0.85, '#ff7a2a', 0.4);
    post(y, S, -0.3, 0.5);
    S.spot(0.18, 0.2, 'hammer', { item: 3, face: 1.5, dur: 9 })
      .spot(0.6, 0.35, 'push', { face: 3, dur: 5 })
      .spot(-0.35, 0.4, 'read', { item: 8, dur: 7 })
      .folk(4, { hats: [0, 2] })
      .move((q, t) => {
        const u = (t * 1.6) % 1;
        for (let i = 0; i < 6; i++)
          q.box(
            0.35 + (i - 2.5) * 0.09 * u,
            0.3 + 0.25 * u - u * u * 0.3 * (1 + (i % 2)),
            0.2,
            0.018,
            0.018,
            0.018,
            '#ffd070',
            { em: 1 - u },
          );
      });
  },
  '4.3.0'(y, S, h) {
    y.box(-0.1, 0, -0.2, 0.5, 1.05, 0.5, '#ead9b8', { t: STONE })
      .cone(-0.1, 1.05, -0.2, 0.66, 0.55, '#8a3f34', { t: TILE })
      .cyl(-0.1, 0.72, 0.04, 0.3, 0.04, null, '#f6f0dc', { rx: 1.57 })
      .box(0.62, 0, -0.2, 1.0, 0.55, 0.55, '#e4cfa6', { t: STONE })
      .roof(0.62, 0.55, -0.2, 1.1, 0.42, 0.68, '#8a3f34', { t: TILE })
      .box(0.45, 0, 0.09, 0.2, 0.36, 0.03, '#5a3420', { t: PLANK })
      .house(-1.05, -0.2, 0.7, 0.7, 0.5, { wall: '#e8c49a', roof: '#a8502f', sign: '#c04030' })
      .bunting(-1.3, 1.0, -0.3, 1.15, 0.25, 9, ['#d9482b', '#f2c23a', '#2f6f8f', '#f4f1e6'])
      .bunting(0.1, 1.1, 1.25, 0.8, 0.25, 9, ['#d9482b', '#f2c23a', '#2f6f8f', '#f4f1e6']);
    post(y, S, -1.05, 0.45);
    S.spot(0.4, 0.35, 'stand', { face: 0.3, dur: 20, role: 5 })
      .spot(0.55, 0.35, 'kiss', { face: -0.3, dur: 20, role: 5 })
      .folk(1, { role: 5, cloth: ['#f8f5ec'], skirt: 1 })
      .folk(1, { role: 5, cloth: ['#23262c'], hats: [2] });
    S.many(7, (i) =>
      S.spot(-0.4 + i * 0.28, 0.5, i % 2 ? 'cheer' : 'clap', { face: i < 3 ? 1.2 : -1.2, dur: 6 }),
    )
      .folk(9, { hats: [4, 2, 0, 7] })
      .move((q, t) => {
        const m = t * 0.3;
        q.box(-0.1, 0.7, 0.07, 0.018, 0.12, 0.012, '#2a1c14', { rz: -m * 0.3 }).box(
          -0.1,
          0.7,
          0.07,
          0.014,
          0.15,
          0.012,
          '#2a1c14',
          { rz: -m },
        );
        for (let i = 0; i < 5; i++) {
          const a = t * 0.7 + i * 1.3;
          bird(
            q,
            -0.1 + Math.cos(a) * 0.5,
            1.25 + 0.1 * Math.sin(a * 2 + i),
            0.1 + 0.3 * Math.sin(a),
            0.12,
            -Math.sin(a),
            t + i,
          );
        }
      });
  },
  '4.4.0'(y, S) {
    y.cut(0, 0, -0.1, 0.85, 0.95, '#f0e4c8', { t: BRICK })
      .ball(0, 0.85, -0.1, 0.54, '#9a4a34', { h: 0.42 })
      .box(0, 0, 0.3, 0.18, 0.32, 0.04, '#5a3420', { t: PLANK })
      .box(-0.12, 0.5, 0.22, 0.1, 0.12, 0.03, '#ffc870', { em: 0.5 })
      .crate(0.55, 0.25)
      .barrel(-0.6, 0.2, 0.16);
    S.spot(0.4, 0.4, 'carry', { give: 6 })
      .spot(-0.35, 0.45, 'stack')
      .folk(3, { hats: [4, 1] })
      .move((q, t) =>
        q.at(0, 1.0, 0.34, 0, 1, (k) => {
          k.cyl(0, 0, -0.2, 0.07, 0.26, null, '#4a3020', { rx: 1.57 });
          for (let i = 0; i < 4; i++) {
            const a = t * 0.7 + (i * TAU) / 4;
            k.box(-Math.sin(a) * 0.0, 0, 0.06, 0.03, 0.74, 0.02, '#5a3a24', { rz: a }).box(
              -Math.sin(a) * 0.16 + Math.cos(a) * 0.07,
              Math.cos(a) * 0.16 + Math.sin(a) * 0.07,
              0.06,
              0.14,
              0.56,
              0.012,
              '#f6efdc',
              { rz: a, t: BARS },
            );
          }
        }),
      );
  },
  '4.2.1'(y, S) {
    y.house(0.15, -0.25, 0.95, 0.85, 0.6, { wall: '#c9d2c0', roof: '#5a4a4a', sign: '#2f6f8f' })
      .box(-0.55, 0, 0, 0.3, 0.3, 0.3, '#5a4030', { t: PLANK })
      .box(-0.55, 0.3, 0, 0.06, 0.3, 0.06, '#3a2c22')
      .box(-0.55, 0.55, 0, 0.34, 0.06, 0.24, '#4a3428');
    post(y, S, 0.15, 0.5);
    for (let i = 0; i < 5; i++) y.box(0.62, i * 0.035, 0.3, 0.22, 0.03, 0.16, '#f6f1e2', { ry: i * 0.2 });
    S.spot(-0.52, 0.32, 'push', { face: 3, dur: 8 })
      .spot(0.4, 0.4, 'stack')
      .spot(-0.15, 0.45, 'read', { item: 8, dur: 9 })
      .spot(0.6, 0.5, 'shout', { item: 8, dur: 8, face: 0.3 })
      .folk(5, { hats: [7, 2, 0] });
  },
  '4.0.1'(y, S) {
    y.house(0.05, -0.25, 1.1, 0.8, 0.6, { wall: '#e8b8a0', roof: '#8a4a30', sign: '#d9a03a' })
      .barrel(-0.62, 0.1, 0.2)
      .barrel(-0.6, 0.38, 0.18)
      .box(0.45, 0, 0.32, 0.36, 0.2, 0.2, '#7a5236', { t: PLANK });
    post(y, S, 0.05, 0.5);
    S.spot(0.28, 0.45, 'sit', { face: 1.2, dur: 10 })
      .spot(0.66, 0.42, 'drink', { face: -1.2, dur: 10 })
      .spot(-0.3, 0.42, 'play', { item: 12, dur: 14 })
      .spot(0, 0.52, 'dance', { dur: 10 })
      .folk(5, { hats: [7, 2, 4] });
  },
  '4.1.0'(y, S, h) {
    // market day
    y.water(0.0, 0, 1.0, 1.9, '#4f9aa8', -0.12)
      .box(-2.0, 0, 0, 2.9, 0.03, 1.9, '#c8b596', { t: STONE })
      .box(2.0, 0, 0, 2.9, 0.03, 1.9, '#c8b596', { t: STONE });
    for (let i = 0; i < 13; i++) {
      const u = (i / 12) * 2 - 1;
      y.box(u * 0.72, 0.0 + 0.26 * (1 - u * u), 0.0, 0.14, 0.07, 0.55, '#b8a890', { t: STONE });
      if (i % 2 === 0)
        for (const z of [-0.25, 0.25])
          y.box(u * 0.72, 0.06 + 0.26 * (1 - u * u), z, 0.05, 0.12, 0.05, '#cabda6');
    }
    for (const [x, z, c, g] of [
      [-2.7, -0.3, '#c4412f', '#e9a13a'],
      [-2.1, -0.35, '#2f6f8f', '#7fae3a'],
      [-1.45, -0.3, '#e0a02c', '#c8402f'],
      [1.4, -0.3, '#4a7a4a', '#f0d060'],
      [2.05, -0.35, '#c4412f', '#8a4a8a'],
      [2.7, -0.25, '#2f6f8f', '#e8b080'],
    ])
      y.stall(x, z, c, g);
    y.house(-3.1, -0.45, 0.5, 0.8, 0.4, {})
      .house(3.15, -0.42, 0.5, 0.75, 0.4, { roof: '#7a3a2c' })
      .post(-0.85, 0.35, 0.66)
      .post(0.85, 0.35, 0.66)
      .crate(-1.75, 0.3)
      .crate(1.75, 0.35)
      .crate(2.4, 0.3, 0.13);
    for (const [x, c] of [
      [-2.7, 1],
      [-2.1, 0],
      [-1.45, 1],
      [1.4, 0],
      [2.05, 1],
      [2.7, 0],
    ])
      S.spot(x, -0.45, 'sell', { dur: 30, role: 7 })
        .spot(x, 0.12, 'point', { face: 3.1, dur: 4 })
        .spot(x + 0.22, 0.2, 'carry', { face: 3.1, give: 4, dur: 2 });
    for (let i = 0; i < 8; i++)
      S.spot(-2.6 + i * 0.72, 0.45, i % 3 ? 'stand' : 'talk', { dur: 4, face: i % 2 ? 0.9 : -0.9 });
    S.folk(6, { role: 7, hats: [4, 7, 0] })
      .folk(17, { hats: [4, 7, 2, 0, 1] })
      .move((q, t, p, w) => {
        const g = w.memory(S.c.t);
        if (g > 0.01) {
          q.X.g = g;
          finger(q, 1.02, 0.03, -0.36, 1.12, '#d8a137', '#f4d48a', 0.7);
          for (let i = 0; i < 6; i++)
            q.ball(
              1.02 + Math.cos(i) * 0.27,
              0.03,
              -0.2 + Math.sin(i) * 0.16,
              0.07,
              i % 2 ? '#e8582c' : '#f7f2e4',
            );
          q.X.g = 1;
        }
        const a = t * 0.1,
          x = 0.1 * Math.sin(a);
        q.at(x, -0.1 + 0.01 * Math.sin(t), 0.62, 0, 0.7, (k) =>
          k
            .cut(0, 0.1, 0, 0.6, -0.1, '#7a4a30', { d: 0.22 })
            .ball(-0.1, 0.06, 0, 0.14, '#c98a2e', { h: 0.22 }),
        );
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.06 + i / 3) % 1;
          q.at(
            -3 + u * 6,
            0.02 + (Math.abs(-3 + u * 6) < 0.72 ? 0.3 * (1 - ((-3 + u * 6) / 0.72) ** 2) : 0),
            0.3,
            0,
            i === 1 ? 0.7 : 0.8,
            (k) => beast(k, i === 1 ? 'dog' : i ? 'pig' : 'horse', t, u * 14),
          );
        }
      });
  },

  /* V: a city that stays up late */
  '5.0.0'(y, S) {
    y.water(0, 0, 1.8, 1.9, '#14365e', 0.03)
      .cyl(-0.3, 0, -0.2, 0.5, 0.1, null, '#6a7078', { t: STONE })
      .cut(-0.3, 0.1, -0.2, 0.34, 0.95, '#f0ede2', { t: STRIPE })
      .cyl(-0.3, 1.05, -0.2, 0.16, 0.16, null, '#fff0b0', { em: 1 })
      .cone(-0.3, 1.21, -0.2, 0.26, 0.16, '#a83a2c')
      .lamp(-0.3, 1.1, 0.1, 1.7, '#ffe09a')
      .box(0.55, 0, -0.1, 0.5, 0.12, 0.9, '#5a4a3a', { t: PLANK })
      .post(0.62, 0.3, 0.55);
    S.spot(0.5, 0.15, 'wave', { y: 0.12, face: -0.8 })
      .spot(0.6, -0.1, 'fish', { y: 0.12, item: 15, face: -0.9, dur: 14 })
      .folk(3, { hats: [2, 6] })
      .move((q, t) => {
        const a = t * 0.5;
        q.at(-0.3, 1.13, -0.2, -a, 1, (k) =>
          k.cone(0, 0, 0, 0.22, 1.2, '#fff2c0', { rz: 1.57, em: 0.32, d: 0.1 }),
        );
        q.at(0.05 + 0.12 * Math.sin(t * 0.2), 0.05 + 0.012 * Math.sin(t), 0.45, 0, 0.8, (k) =>
          k
            .cut(0, 0.12, 0, 0.7, -0.12, '#8a3a30', { d: 0.28 })
            .box(0.05, 0.12, 0, 0.2, 0.14, 0.16, '#f0e6d0')
            .cyl(0.05, 0.26, 0, 0.06, 0.12, null, '#2a2a2e')
            .ball(-0.22, 0.12, 0, 0.1, '#ffd890', { em: 0.9 }),
        );
      });
  },
  '5.1.0'(y, S, h) {
    y.water(0, 0.35, 3.4, 0.75, '#123258', 0.02);
    [
      [-1.15, 1.1, 0.55],
      [-0.55, 1.35, 0.5],
      [0.05, 1.15, 0.5],
      [0.62, 1.4, 0.5],
      [1.2, 1.05, 0.5],
    ].forEach(([x, H, w], i) =>
      y
        .box(x, 0, -0.35, w, H, 0.5, ['#a85a48', '#c98a5a', '#6a6f8a', '#b06a4a', '#8a7a6a'][i], { t: GLOW })
        .roof(x, H, -0.35, w * 1.05, 0.24, 0.56, '#3a3440', { t: TILE }),
    );
    for (const x of [-0.85, 0.3, 1.0]) y.post(x, 0.02, 0.5);
    y.box(0, 0, 0.02, 3.2, 0.05, 0.16, '#7a7f88', { t: STONE });
    for (let i = 0; i < 7; i++)
      S.spot(-1.2 + i * 0.4, 0.04, i % 2 ? 'stand' : 'talk', { y: 0.05, face: i % 2 ? 1 : -1, dur: 5 });
    S.folk(9, { hats: [2, 7, 0, 4] }).move((q, t) => {
      for (let i = 0; i < 2; i++) {
        const u = Math.sin(t * 0.1 + i * 2.4);
        q.at(u * 1.1, 0.03, 0.32 + i * 0.2, Math.cos(t * 0.1 + i * 2.4) > 0 ? 0 : Math.PI, 0.85, (k) =>
          k
            .cut(0, 0.09, 0, 0.75, -0.1, '#23262e', { d: 0.17 })
            .cone(0.36, 0.06, 0, 0.05, 0.2, '#c9a24a', { rz: -0.3 })
            .ball(-0.05, 0.07, 0, 0.11, '#a83a3a', { h: 0.18 })
            .ball(-0.05, 0.22, 0, 0.1, '#e0b08a')
            .box(-0.28, 0.06, 0.02, 0.06, 0.3, 0.06, '#2e3f6e')
            .ball(-0.28, 0.35, 0.02, 0.1, '#d9a57a')
            .box(-0.3, -0.1, 0.1, 0.02, 0.75, 0.02, '#8a6a40', { rz: 0.2 + 0.1 * Math.sin(t) })
            .ball(0.25, 0.1, 0, 0.06, '#ffd080', { em: 1 }),
        );
      }
    });
    y.lamp(0, 0.3, 0.3, 1.6, '#ffb060');
  },
  '5.2.0'(y, S) {
    // tonight: a play about weather
    y.box(0, 0, -0.35, 1.5, 0.16, 0.6, '#6a4630', { t: PLANK }).box(
      0,
      0.1,
      -0.62,
      1.5,
      1.25,
      0.05,
      '#1c2c54',
    );
    for (const x of [-0.62, 0.62]) y.box(x, 0.16, -0.2, 0.2, 1.15, 0.08, '#a82a2c', { t: BARS, sway: 0.02 });
    y.box(0, 1.2, -0.18, 1.5, 0.18, 0.1, '#a82a2c', { t: BARS })
      .ball(0.25, 0.85, -0.55, 0.2, '#ffe6a0', { em: 0.8, d: 0.04 })
      .lamp(0, 0.6, -0.1, 1.0, '#ffe0b0');
    for (let i = 0; i < 5; i++) y.ball(-0.5 + i * 0.25, 0.16, 0.0, 0.05, '#fff0c0', { em: 1 });
    S.spot(-0.2, -0.25, 'tell', { y: 0.16, dur: 12, role: 3 })
      .spot(0.2, -0.3, 'faint', { y: 0.16, dur: 12, role: 3 })
      .folk(2, { role: 3, cloth: ['#f0e8d0', '#c8402f'], skirt: 1 });
    for (let i = 0; i < 9; i++)
      S.spot(
        -0.6 + (i % 5) * 0.3 + (i > 4 ? 0.15 : 0),
        0.22 + (i > 4 ? 0.26 : 0),
        i % 4 === 3 ? 'clap' : 'sit',
        { face: 3.14, dur: 16 },
      );
    S.folk(9, { hats: [0, 2, 4, 0] });
  },
  '5.2.1'(y, S) {
    for (const [x, H, c] of [
      [-0.5, 0.7, '#8a5a50'],
      [0.0, 1.0, '#5f6a85'],
      [0.52, 0.8, '#a87058'],
    ])
      y.box(x, 0, -0.2, 0.5, H, 0.65, c, { t: GLOW }).roof(x, H, -0.2, 0.54, 0.22, 0.72, '#2f2b38', {
        t: TILE,
      });
    y.post(-0.25, 0.35, 0.55).box(0.25, 0, 0.4, 0.3, 0.16, 0.2, '#4a4038', { t: PLANK });
    S.spot(0.05, 0.4, 'play', { item: 12, dur: 20 })
      .spot(0.45, 0.5, 'dance', { dur: 9 })
      .spot(-0.5, 0.45, 'talk', { dur: 7 })
      .folk(5, { hats: [2, 7, 0] })
      .move((q, t) => {
        q.at(0.0 + 0.1 * Math.sin(t * 0.3), 1.21, -0.2, Math.cos(t * 0.3) > 0 ? 0 : Math.PI, 0.85, (k) =>
          beast(k, 'cat', t, t * 0.1),
        );
        q.at(-0.5, 0.91, -0.2, 0, 0.8, (k) => beast(k, 'cat', t + 2, 0));
      });
  },
  '5.3.0'(y, S) {
    y.box(0, 0, -0.55, 1.7, 1.4, 0.05, '#7a2f3a', { t: BARS }).box(0, 0, 0, 1.7, 0.02, 1.3, '#c98a4a', {
      t: PLANK,
    });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      y.ball(Math.cos(a) * 0.2, 0.98 + 0.02 * Math.sin(a * 3), Math.sin(a) * 0.16, 0.05, '#fff0c0', {
        em: 1,
      });
    }
    y.ring(0, 0.82, 0, 0.4, '#c9a24a', { rx: 1.57, d: 0.4 })
      .box(0, 1.05, 0, 0.015, 0.7, 0.015, '#c9a24a')
      .lamp(0, 0.9, 0.1, 1.25, '#ffd8a0');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      S.spot(Math.cos(a) * 0.45, Math.sin(a) * 0.32, 'waltz', { dur: 30, face: a });
    }
    S.folk(4, { cloth: ['#e8e0f0', '#c84a5a', '#4fae9a', '#f0c050'], skirt: 1 }).folk(4, {
      cloth: ['#1c2028'],
      hats: [0, 2],
    });
  },
  '5.3.1'(y, S) {
    // they are looking at you
    y.cyl(0, 0, -0.1, 0.95, 0.35, null, '#8a8478', { t: STONE })
      .ball(0, 0.0, -0.1, 0.92, '#4a7a74', { h: 0.95, gl: 0.3 })
      .box(0, 0.42, 0.2, 0.22, 0.5, 0.4, '#0c1424');
    S.spot(-0.5, 0.35, 'read', { item: 8, dur: 9, face: 0.5 })
      .spot(0.5, 0.38, 'point', { face: 0, dur: 6 })
      .spot(0.2, 0.5, 'write', { item: 8, dur: 10 })
      .folk(4, { hats: [2, 7, 0] })
      .move((q, t, p, w) => {
        const [hx, hy] = w.hand,
          on = w.hand[2],
          dx = clamp((hx - S.c.x) * 0.25, -0.6, 0.6) * on + (1 - on) * 0.4 * Math.sin(t * 0.2),
          dy = clamp((hy - S.c.y - 0.7) * 0.25, -0.4, 0.6) * on + (1 - on) * 0.25;
        q.at(0, 0.62, 0.1, 0, 1, (k) => {
          k.p(1, 0, 0, 0, 0.17, 0.55, 0.17, '#c9a24a', { rx: 1.57 - dy, rz: 0, ry: dx, gl: 0.8 });
          const L = 0.55,
            x = Math.sin(dx) * Math.cos(dy) * L,
            z = Math.cos(dx) * Math.cos(dy) * L,
            yy = Math.sin(dy) * L;
          k.ball(x, yy - 0.09, z, 0.18, '#bfe0ee', { gl: 1, em: 0.25, d: 0.06 });
        });
      });
  },
  '5.4.0'(y, S) {
    y.box(0, 0, 0, 0.9, 0.04, 0.8, '#6a5a48', { t: PLANK })
      .post(-0.6, 0.2, 0.5)
      .post(0.65, 0.1, 0.5)
      .crate(0.5, 0.35);
    S.spot(-0.35, 0.35, 'wave', { face: 0.5 })
      .spot(0.35, 0.4, 'point', { dur: 4 })
      .spot(0, 0.5, 'cheer', { dur: 5 })
      .folk(5, { hats: [2, 7, 4] })
      .move((q, t) => {
        const b = 0.16 + 0.1 * Math.sin(t * 0.5);
        q.at(0.02, b, -0.05, 0.3 * Math.sin(t * 0.2), 1, (k) => {
          k.box(0, 0.05, 0, 0.2, 0.16, 0.2, '#a87a48', { t: THATCH })
            .ball(0, 0.45, 0, 0.72, '#d9482b', { t: STRIPE, h: 0.82, em: 0.12 })
            .ball(0.04, 0.15, 0, 0.1, '#2e3f6e', { h: 0.18 })
            .ball(0.04, 0.3, 0, 0.09, '#e0b08a');
          for (const a of [-1, 1])
            for (const c of [-1, 1]) k.box(a * 0.09, 0.2, c * 0.09, 0.01, 0.3, 0.01, '#3a2c20');
          k.ball(0, 0.36, 0, 0.1, '#ffb040', { em: 1 });
        });
      });
    y.lamp(0, 0.7, 0.2, 0.9, '#ff9a4a', 0.5);
  },
  '5.4.1'(y, S) {
    y.box(0, 0, -0.35, 1.5, 0.3, 0.5, '#5a6078', { t: GLOW })
      .fence(-0.7, 0.7, 0.45, '#8a9098')
      .post(0.6, 0.2, 0.5);
    for (let i = 0; i < 6; i++)
      S.spot(-0.6 + i * 0.24, 0.1 + (i % 2) * 0.22, i % 2 ? 'dance' : 'cheer', { dur: 8 });
    S.folk(8, { hats: [8, 0, 2, 0], items: [0, 14, 0, 16] }).move((q, t, p, w) => {
      const g = w.memory(S.c.t),
        n = 5 + Math.round(g * 9);
      for (let i = 0; i < n; i++) {
        const u = (t * 0.05 + i * 0.37) % 1;
        q.ball(
          -0.6 + ((i * 0.41) % 1.25) + 0.08 * Math.sin(t + i),
          0.35 + u * 1.15,
          -0.1 + (i % 3) * 0.15,
          0.13 * Math.sin(Math.min(1, u * 4) * 1.57) * (1 - smooth(0.85, 1, u)),
          i % 2 ? '#ff9a3a' : '#ffcf6a',
          { em: 0.85, h: 0.17 },
        );
      }
    });
    y.lamp(0, 0.8, 0.2, 1.1, '#ffb060', 0.2);
  },

  /* G: trains and glass towers, and the thing they built a museum round */
  '6.0.0'(y, S, h) {
    const w = S.W; // the hall
    y.box(0, 0, 0, 3.6, 0.03, 1.9, '#ece6d8', { t: STONE });
    for (const x of [-1.42, 1.42]) y.box(x, 0, -0.2, 0.5, 0.1, 0.7, '#d8d0be');
    for (const x of [-1.35, -0.95, 0.95, 1.35])
      y.cyl(x, 0.03, -0.42, 0.13, 1.0, null, '#f2ede0').box(x, 1.03, -0.42, 0.2, 0.07, 0.2, '#e0d8c6');
    y.box(0, 1.1, -0.45, 3.0, 0.08, 0.3, '#e8e0ce');
    y.cyl(0, 0.03, -0.1, 0.8, 0.13, null, '#2a2f38', { gl: 0.4 });
    for (let i = 0; i < 8; i++) {
      const a = -0.35 + (i / 7) * 3.85;
      y.cyl(Math.cos(a) * 0.72, 0.03, -0.05 + Math.sin(a) * 0.5, 0.035, 0.22, null, '#c9a24a', { gl: 0.7 });
      if (i < 7) {
        const b = a + 0.55 / 1;
        y.box(
          (Math.cos(a) + Math.cos(b)) * 0.36,
          0.19,
          -0.05 + (Math.sin(a) + Math.sin(b)) * 0.25,
          0.4,
          0.022,
          0.022,
          '#a82a2c',
          { ry: -(a + b) / 2 + 1.57 },
        );
      }
    }
    y.lamp(0, 0.8, 0.5, 1.6, '#fff0d8');
    for (let i = 0; i < 12; i++) {
      const a = -0.5 + (i / 11) * 4.1;
      S.spot(Math.cos(a) * 1.02, 0.05 + Math.sin(a) * 0.5, ['stand', 'point', 'read', 'photo'][i % 4], {
        item: i % 4 === 2 ? 8 : i % 4 === 3 ? 9 : 0,
        face: Math.atan2(-Math.cos(a), -Math.sin(a)),
        dur: 6,
      });
    }
    S.spot(-1.15, 0.2, 'stand', { face: 0, dur: 60, role: 6 })
      .spot(1.15, 0.2, 'sleep2', { face: 0, dur: 60, role: 6 })
      .folk(2, { role: 6, cloth: ['#23304a'], hats: [2] })
      .folk(15, { hats: [0, 7, 0, 4] });
    w.bomb = { x: S.c.x, y: S.c.y + 0.16, z: -0.1, c: S.c };
    S.move((q, t, p, W) => W.show.paint(q, t, p));
  },
  '6.2.1'(y, S, h) {
    const w = S.W;
    y.box(-0.2, 0, -0.2, 3.9, 0.1, 0.9, '#c8ccd0', { t: STONE });
    for (let i = 0; i < 5; i++)
      y.box(-1.5 + i * 0.62, 0.1, -0.24, 0.5, 0.26, 0.42, i > 2 ? '#e8c050' : '#f4f1e8');
    w.word = { x: S.c.x, y: S.c.y + 0.36, z: -0.24, x0: -1.5, step: 0.62, c: S.c };
    for (const x of [-1.6, -0.75, 0.1]) y.bench(x, 0.42, Math.PI, '#4a6a7a');
    for (let i = 0; i < 6; i++)
      S.spot(-1.72 + i * 0.38, 0.42, i % 3 === 1 ? 'photo' : 'sit', {
        y: 0.02,
        item: i % 3 === 1 ? 9 : i % 3 === 2 ? 8 : 0,
        face: 3.0,
        dur: 15,
      });
    S.spot(0.75, 0.35, 'watch', { face: -0.3, dur: 8 })
      .spot(1.2, 0.3, 'point', { face: -1.8, dur: 6 })
      .spot(1.55, 0.2, 'shrug', { dur: 6 })
      .folk(12, { hats: [0, 7, 6, 0], items: [0, 11, 0] });
  },
  '6.1.0'(y, S) {
    y.tower(-0.35, -0.15, 0.5, 1.35, 0.5, '#6f8fa3')
      .tower(0.28, -0.25, 0.45, 1.0, 0.45, '#88a6b4')
      .box(0.62, 0, 0.1, 0.2, 0.12, 0.5, '#d9482b');
    lift(y, S, 0.62, -0.15);
    for (let i = 0; i < 4; i++)
      S.spot(-0.3 + i * 0.22, 0.4, i % 2 ? 'photo' : 'stand', { item: i % 2 ? 9 : 0, face: i - 1, dur: 5 });
    S.folk(7, { hats: [0, 7], items: [0, 11, 9] });
  },
  '6.1.1'(y, S) {
    y.box(-0.2, 0, -0.2, 1.0, 0.5, 0.6, '#b0a48c', { t: BRICK });
    for (let i = 0; i < 4; i++) y.box(-0.6 + i * 0.28, 0.5, -0.2, 0.03, 0.55, 0.5, '#c8602c');
    for (const h of [0.72, 0.98]) y.box(-0.2, h, -0.2, 1.0, 0.03, 0.5, '#c8602c');
    y.cone(0.6, 0, 0.35, 0.12, 0.2, '#f07a2a').cone(0.42, 0, 0.48, 0.12, 0.2, '#f07a2a');
    S.spot(-0.4, 0.3, 'hammer', { item: 3, face: 3, dur: 7 })
      .spot(0, -0.1, 'hammer', { y: 0.5, item: 3, dur: 9 })
      .spot(-0.4, -0.1, 'eat', { y: 0.75, dur: 9 })
      .spot(0.45, 0.25, 'point', { face: -1.5 })
      .folk(5, { hats: [6], cloth: ['#e8902c', '#d9d040'] })
      .move((q, t) => {
        q.at(0.55, 0, -0.2, 0.5 * Math.sin(t * 0.2), 1, (k) => {
          k.box(0, 0, 0, 0.07, 1.35, 0.07, '#f0b82a', { t: BARS })
            .box(-0.3, 1.3, 0, 1.0, 0.06, 0.06, '#f0b82a', { t: BARS })
            .box(0.18, 1.2, 0, 0.12, 0.14, 0.12, '#5a6068')
            .box(
              -0.65,
              0.75 + 0.15 * Math.sin(t * 0.4),
              0,
              0.012,
              0.55 - 0.15 * Math.sin(t * 0.4),
              0.012,
              '#2a2a2e',
            )
            .box(-0.65, 0.62 + 0.15 * Math.sin(t * 0.4), 0, 0.24, 0.12, 0.14, '#c8602c');
        });
      });
  },
  '6.2.0'(y, S) {
    y.tower(-0.3, -0.2, 0.55, 1.4, 0.5, '#7f9fb0')
      .tower(0.3, -0.3, 0.4, 0.75, 0.4, '#a8bcc4')
      .post(0.1, 0.3, 0.5, '#fff4e0');
    lift(y, S, 0.64, -0.05);
    S.spot(-0.2, 0.4, 'talk', { item: 9, dur: 7 })
      .spot(0.3, 0.42, 'photo', { item: 9, dur: 7 })
      .spot(-0.55, 0.35, 'stand')
      .folk(6, { hats: [0], items: [11, 0, 9] });
  },
  '6.3.0'(y, S) {
    y.tower(0.1, -0.2, 0.6, 1.25, 0.5, '#5f8398').tower(-0.45, -0.25, 0.4, 0.9, 0.4, '#94aeb8');
    lift(y, S, 0.6, 0.05);
    y.stall(-0.4, 0.3, '#d9482b', '#e8c08a');
    S.spot(-0.4, 0.05, 'sell', { role: 7, dur: 30 })
      .spot(-0.35, 0.52, 'eat')
      .spot(0.2, 0.4, 'stand', { item: 9 })
      .folk(1, { role: 7 })
      .folk(5, { hats: [0, 7], items: [0, 9, 11] });
  },
  '6.4.0'(y, S, h) {
    y.box(0, 0, -0.12, 4.8, 0.035, 0.5, '#5a5f63', { t: EARTH });
    for (let i = 0; i < 30; i++) y.box(-2.3 + i * 0.16, 0.03, -0.12, 0.06, 0.025, 0.42, '#6a4c36');
    for (const z of [-0.24, 0]) y.box(0, 0.055, z, 4.8, 0.025, 0.03, '#c0c6ca', { gl: 0.7 });
    y.box(0.2, 0, 0.38, 3.4, 0.12, 0.4, '#c9c4b8', { t: STONE });
    for (let i = 0; i < 4; i++) y.box(-1.0 + i * 0.8, 0.12, 0.3, 0.035, 0.62, 0.035, '#3f6a5a');
    y.box(0.2, 0.74, 0.3, 3.0, 0.04, 0.46, '#3f6a5a').cyl(0.6, 0.6, 0.5, 0.16, 0.03, null, '#f6f3e8', {
      rx: 1.57,
    });
    for (let i = 0; i < 9; i++)
      S.spot(-1.3 + i * 0.36, 0.4 + (i % 2) * 0.08, i % 3 ? 'stand' : 'photo', {
        y: 0.12,
        item: i % 3 ? 11 : 9,
        face: 3,
        dur: 6,
      });
    S.folk(13, { hats: [0, 7, 0, 2], items: [11, 0, 9] }).move((q, t) => {
      const T = t % 22,
        x = T < 7 ? 4 - 4 * (1 - (1 - T / 7) ** 2) : T < 13 ? 0 : -6 * ((T - 13) / 7) ** 2;
      for (let i = 0; i < 4; i++)
        q.at(x + i * 0.82 - 1.0, 0.07, -0.12, 0, 1, (k) => {
          k.box(0, 0.06, 0, 0.78, 0.44, 0.36, '#d9482b')
            .box(0, 0.3, 0, 0.7, 0.14, 0.37, '#ffe6b0', { em: 0.5 })
            .box(0, 0.5, 0, 0.74, 0.05, 0.3, '#e8e2d4')
            .box(0, 0.16, 0, 0.785, 0.04, 0.365, '#f4f0e4');
          for (const e of [-0.25, 0.25]) k.cyl(e, 0.07, -0.17, 0.12, 0.34, null, '#23262a', { rx: 1.57 });
          if (!i) k.ball(-0.4, 0.12, 0.1, 0.06, '#fff6d0', { em: 1 });
        });
    });
  },

  /* A: gardens and quiet machines */
  '7.0.0'(y, S) {
    y.water(0, 0.05, 1.6, 1.3, '#4fc8d8', 0.03)
      .box(-0.7, 0, -0.1, 0.2, 0.1, 1.2, '#f0e8d8')
      .palm(-0.6, -0.3, 1.0)
      .ladder(0.5, -0.35, 0.7)
      .box(0.38, 0.68, -0.2, 0.34, 0.03, 0.14, '#f0e8d8');
    S.spot(-0.2, 0.1, 'swim', { y: -0.18, dur: 14 })
      .spot(0.25, 0.35, 'swim', { y: -0.18, dur: 12, face: 1 })
      .spot(0.42, -0.2, 'cheer', { y: 0.7, dur: 8, face: 0.4 })
      .spot(-0.66, 0.3, 'sleep', { y: 0.08, dur: 20 })
      .folk(5, { hats: [0, 0, 1], cloth: ['#e8734a', '#f2c23a', '#4f7fd0'] })
      .move((q, t) =>
        q
          .ring(0.05 + 0.1 * Math.sin(t * 0.4), -0.12, 0.42, 0.3, '#f2c23a', { d: 0.3, rx: 1.57 })
          .at(-0.35 + 0.1 * Math.sin(t * 0.3), 0.03, 0.5, 0, 0.8, (k) =>
            k
              .ball(0, 0, 0, 0.14, '#f6d83a', { h: 0.1 })
              .ball(0.06, 0.07, 0, 0.08, '#f6d83a')
              .cone(0.1, 0.11, 0, 0.03, 0.05, '#f0802a', { rz: -1.57 }),
          ),
      );
  },
  '7.2.0'(y, S) {
    y.at(0, 0, -0.1, 0, 1, (k) => {
      k.box(0, 0, 0, 1.2, 0.2, 0.8, '#b8623c', { t: BRICK });
      for (let i = 0; i < 6; i++) {
        const a = (i / 5) * Math.PI;
        k.box(Math.cos(a) * 0.6, 0.2 + Math.sin(a) * 0.62, 0, 0.02, 0.02, 0.8, '#f4f4ee');
      }
      for (const z of [-0.38, 0.38])
        for (let i = 0; i < 9; i++) {
          const a = (i / 8) * Math.PI;
          k.box(Math.cos(a) * 0.6, 0.2 + Math.sin(a) * 0.62, z, 0.24, 0.02, 0.02, '#f4f4ee', {
            rz: a + 1.57,
          });
        }
    })
      .bush(-0.35, -0.1, 0.38, '#5fae4a')
      .palm(0.1, -0.2, 0.75)
      .flowers(0.3, 0.1, 0.4, 0.4, 16, ['#f0603c', '#f6c83a', '#f2a0c0', '#ffffff']);
    robot(S, -0.15, 0.42, 0);
    S.spot(0.5, 0.45, 'pick', { dur: 7 })
      .spot(-0.6, 0.4, 'sit', { dur: 9 })
      .folk(3, { hats: [1, 0] });
  },
  '7.3.0'(y, S, h) {
    y.tree(-1.2, -0.2, 1.4, '#4faa4a', { fruit: '#f0a030' })
      .tree(0.15, -0.3, 1.5, '#6abf4a', { fruit: '#f05a3c' })
      .tree(1.35, -0.2, 1.35, '#3f9a5a')
      .grass(0, 0.15, 3.2, 0.9, 60, '#7fc84a', 0.07)
      .flowers(0.6, 0.35, 1.4, 0.3, 14);
    y.at(-0.55, 0, 0.1, 0, 1, (k) => {
      for (let i = 0; i < 9; i++) {
        const u = (i / 8) * 2 - 1;
        k.box(u * 0.5, 0.46 - 0.22 * (1 - u * u), 0, 0.13, 0.025, 0.24, i % 2 ? '#e8734a' : '#f6efe0', {
          rz: u * 0.8,
        });
      }
    });
    S.spot(-0.55, 0.1, 'sleep', { y: 0.16, dur: 40, face: 1.57 })
      .spot(0.65, 0.3, 'read', { item: 8, dur: 12 })
      .spot(1.0, 0.4, 'sit', { dur: 9 })
      .spot(-1.2, 0.3, 'pick', { dur: 6 })
      .folk(5, { hats: [1, 0] });
    robot(S, 0.2, 0.4, 1.4);
  },
  '7.4.0'(y, S) {
    y.cut(0, 0, -0.2, 0.14, 1.05, '#f4f3ee')
      .grass(0, 0.1, 1.6, 0.9, 40, '#8fd05a', 0.07)
      .flowers(-0.4, 0.3, 0.7, 0.4, 12);
    S.spot(-0.35, 0.35, 'kite', { dur: 20, face: 0.6 })
      .spot(0.4, 0.35, 'wave', { dur: 5 })
      .folk(3)
      .move((q, t) => {
        q.ball(0, 0.98, -0.12, 0.12, '#f4f3ee');
        for (let i = 0; i < 3; i++) {
          const a = t * 0.8 + (i * TAU) / 3;
          q.p(2, 0, 1.04, -0.04, 0.08, 0.56, 0.03, '#ffffff', { rz: a });
        }
        const x = 0.35 + 0.18 * Math.sin(t * 0.8),
          yy = 0.95 + 0.1 * Math.sin(t * 1.3);
        q.box(x, yy, 0.3, 0.16, 0.16, 0.012, '#e8483a', { rz: 0.78 + 0.2 * Math.sin(t * 2) });
        for (let i = 0; i < 4; i++)
          q.box(x - 0.05 - i * 0.03, yy - 0.06 - i * 0.06, 0.3, 0.04, 0.03, 0.01, '#f2c23a', { rz: i });
      });
  },
  '7.2.1'(y, S) {
    y.cyl(0, 0, 0.1, 0.4, 0.3, null, '#f0e8d8')
      .cyl(0, 0.3, 0.1, 0.6, 0.03, null, '#ffffff', { t: 0 })
      .tree(-0.45, -0.3, 1.2, '#58b04a')
      .bush(0.6, -0.2, 0.4, '#4a9a4a')
      .cut(-0.08, 0.33, 0.1, 0.09, 0.1, '#4f9ad0')
      .cyl(0.12, 0.33, 0.15, 0.06, 0.05, null, '#f0603c')
      .cyl(-0.2, 0.33, 0.2, 0.06, 0.05, null, '#f0603c');
    robot(S, -0.42, 0.15, 0.0, 1);
    S.spot(0.42, 0.12, 'drink', { face: -1.5, dur: 14 })
      .spot(0.0, 0.5, 'sit', { face: 3.1, dur: 14 })
      .folk(3, { hats: [0, 4] });
  },
  '7.0.1'(y, S) {
    y.box(-0.1, 0, -0.35, 1.2, 0.95, 0.3, '#c08a58', { t: PLANK });
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 13; i++)
        y.box(
          -0.62 + i * 0.085,
          0.06 + j * 0.22,
          -0.18,
          0.06,
          0.17 * y.n(0.8, 1.1),
          0.06,
          y.pick(['#d9482b', '#2f6f8f', '#f2c23a', '#4a7a4a', '#f4f1e6', '#7a3f5a']),
        );
    y.flowers(0.5, 0.35, 0.4, 0.3, 9).grass(0, 0.3, 1.5, 0.5, 24, '#8fd05a', 0.06);
    S.spot(-0.4, 0.2, 'read', { item: 8, dur: 12 })
      .spot(0.1, 0.35, 'read', { item: 8, dur: 14, face: 0.4 })
      .spot(0.45, 0.1, 'pick', { face: 3.1 })
      .folk(4, { hats: [0, 1] });
    robot(S, 0.5, 0.3, -1);
  },
  '7.1.0'(y, S, h) {
    y.grass(0, 0.1, 6.6, 1.2, 130, '#79c84a', 0.07).water(0, 0.2, 1.4, 0.7, '#4fc0d0', 0.03);
    for (const [x, k] of [
      [-2.9, 1.2],
      [-1.9, 1.0],
      [2.0, 1.15],
      [3.0, 1.0],
    ])
      y.tree(x, -0.35, k, y.pick(['#58b04a', '#3f9a5a', '#7ac04a']), { fruit: '#f0a030' });
    y.flowers(-1.2, 0.3, 1.0, 0.5, 24).flowers(1.4, 0.3, 1.0, 0.5, 24, ['#f6c83a', '#f2f0ff', '#f07a9a']);
    for (let i = 0; i < 3; i++)
      y.at(-0.9 + i * 0.3, 0, -0.4, 0, 1, (k) =>
        k
          .box(0, 0, 0, 0.2, 0.16, 0.2, '#f4ecd0')
          .box(0, 0.16, 0, 0.2, 0.14, 0.2, '#e8d090')
          .roof(0, 0.3, 0, 0.24, 0.08, 0.24, '#5a8aa0'),
      );
    y.box(1.1, 0, -0.35, 0.04, 0.8, 0.04, '#f0e8d8')
      .box(1.75, 0, -0.35, 0.04, 0.8, 0.04, '#f0e8d8')
      .box(1.42, 0.78, -0.35, 0.7, 0.04, 0.04, '#f0e8d8')
      .steps(-0.05, -0.35, 1, 0.3, '#f0e8d8');
    for (let i = 0; i < 6; i++)
      y.box(-0.55 + i * 0.22, 0.05 + 0.14 * Math.sin((i / 5) * Math.PI), 0.2, 0.24, 0.04, 0.34, '#d9583a', {
        rz: 0.5 * Math.cos((i / 5) * Math.PI),
      });
    for (let i = 0; i < 9; i++)
      S.spot(
        -2.8 + i * 0.68,
        0.1 + (i % 3) * 0.18,
        ['sit', 'pick', 'read', 'wave', 'sleep', 'talk', 'dance', 'kite', 'stand'][i],
        { item: i === 2 ? 8 : 0, dur: 9 },
      );
    S.folk(13, { hats: [1, 0, 0, 4] }).move((q, t) => {
      const a = Math.sin(t * 1.8) * 0.7;
      q.at(1.42, 0.78, -0.35, 0, 1, (k) => {
        for (const e of [-0.12, 0.12])
          k.box(e + Math.sin(a) * 0.0, 0, 0, 0.012, -0.5, 0.012, '#8a8a80', { rx: a });
        k.box(0, -0.5 * Math.cos(a), -0.5 * Math.sin(a), 0.28, 0.03, 0.12, '#d9583a')
          .ball(0, -0.48 * Math.cos(a), -0.5 * Math.sin(a), 0.14, '#f2c23a', { h: 0.22 })
          .ball(0, -0.48 * Math.cos(a) + 0.2, -0.5 * Math.sin(a), 0.12, '#c98f68');
      });
      for (let i = 0; i < 8; i++)
        q.ball(
          -0.6 + Math.sin(t * 1.3 + i * 1.9) * 0.7,
          0.4 + 0.16 * Math.sin(t * 2.3 + i),
          -0.2 + 0.2 * Math.cos(t * 1.7 + i),
          0.025,
          '#3a2a10',
        );
    });
    robot(S, -2.3, 0.4, 0.8);
    robot(S, 2.4, 0.35, -0.6);
    S.move((q, t, p, w) => {
      const g = w.memory(S.c.t);
      if (g < 0.01) return;
      q.X.g = g;
      q.cyl(-1.45, 0, -0.3, 0.62, 0.14, null, '#c0703c', { t: PLANK });
      for (const [y0, d] of [
        [0.1, 0.5],
        [0.34, 0.46],
        [0.58, 0.45],
        [0.8, 0.42],
      ])
        q.leaf(-1.45, y0, -0.3, d, '#4f9a3f', { h: 0.4 });
      q.ball(-1.45, 0.92, -0.13, 0.24, '#f2a0c0', { h: 0.28, d: 0.12, t: LEAVES });
      q.X.g = 1;
    });
  },

  /* R: everybody, going to see */
  '8.0.0'(y, S) {
    y.tent(-0.4, -0.2, 0.6, 0.6, '#f0b03a', 0.2)
      .fire(0.3, 0.25, 0.55)
      .box(0.62, 0, -0.25, 0.03, 0.8, 0.03, '#6a4a30')
      .box(0.68, 0.58, -0.24, 0.34, 0.14, 0.02, '#f6efdc', { rz: 0.05 })
      .cone(0.86, 0.65, -0.24, 0.14, 0.1, '#f6efdc', { rz: -1.57, d: 0.02 });
    S.spot(0.05, 0.3, 'sit', { face: 1.3 })
      .spot(0.5, 0.45, 'eat', { face: -1 })
      .spot(0.4, 0, 'point', { face: 1.4 })
      .folk(4, CROWD);
    march(S, 3);
  },
  '8.1.0'(y, S) {
    y.box(0.42, 0, -0.25, 0.34, 0.75, 0.34, '#3f8fb0')
      .roof(0.42, 0.75, -0.25, 0.4, 0.1, 0.4, '#2f6f8f')
      .box(0.42, 0.05, -0.07, 0.24, 0.55, 0.02, '#e8e4d8')
      .ball(0.42, 0.45, -0.055, 0.08, '#3f8fb0', { d: 0.02 });
    for (let i = 0; i < 6; i++)
      S.spot(0.18 - i * 0.17, -0.02 + (i % 2) * 0.05, i === 1 ? 'hold' : i === 4 ? 'read' : 'stand', {
        face: 1.4,
        item: i === 4 ? 8 : 0,
        dur: 30,
      });
    S.folk(6, { ...CROWD, items: [0, 0, 0] });
    march(S, 3);
  },
  '8.3.0'(y, S) {
    y.stall(-0.25, -0.15, '#f07a9a', '#fff0e0')
      .cone(-0.25, 0.62, -0.1, 0.14, -0.2, '#e0a860', { t: BARS })
      .ball(-0.25, 0.6, -0.1, 0.18, '#f8d0da')
      .ball(-0.2, 0.7, -0.1, 0.15, '#f6f0dc')
      .post(0.6, -0.2, 0.5);
    S.spot(-0.25, -0.4, 'sell', { role: 7, dur: 30 })
      .spot(-0.2, 0.2, 'eat', { face: 3 })
      .spot(0.15, 0.3, 'eat')
      .spot(0.4, 0.1, 'cry', { dur: 9 })
      .folk(1, { role: 7, cloth: ['#ffffff'], hats: [8] })
      .folk(4, CROWD);
    march(S, 3);
  },
  '8.4.0'(y, S, h) {
    y.bunting(-2.4, 1.0, -0.6, 1.1, -0.2, 12, ['#d9482b', '#f2c23a', '#2f6f8f', '#f6f1e2'])
      .bunting(-0.6, 1.1, 1.3, 1.1, -0.2, 12, ['#d9482b', '#f2c23a', '#2f6f8f', '#f6f1e2'])
      .bunting(1.3, 1.1, 2.5, 0.9, -0.2, 9, ['#d9482b', '#f2c23a', '#2f6f8f', '#f6f1e2']);
    for (let i = 0; i < 8; i++) y.box(-2.3 + i * 0.66, 0, -0.5, 0.03, 0.5, 0.03, '#8a5a3a');
    march(S, 9, 'play', 12);
    march(S, 14, 0, 10);
    S.move((q, t, p, w) => {
      const u = (t * 0.055) % 1,
        x = -2.6 + u * 5.2,
        g = w.memory(S.c.t);
      if (g > 0.01) {
        const x2 = -2.6 + ((u + 0.42) % 1) * 5.2;
        q.at(x2, 0, -0.24, 0, g, (k) => {
          k.box(0, 0.12, 0, 0.8, 0.12, 0.4, '#2f6f8f', { t: STRIPE });
          for (const e of [-0.26, 0.26]) k.cyl(e, 0.1, 0.24, 0.2, 0.05, null, '#3a2a1c', { rx: 1.57 });
          finger(k, 0, 0.24, 0, 0.86, '#f0a884', '#ffe0d0', 0.2);
        });
      }
      q.at(x, 0, -0.28, 0, 0.72, (k) => {
        beast(k, 'mammoth', t, x * 2);
        k.box(0, 0.66, 0, 0.4, 0.1, 0.4, '#d9482b', { t: STRIPE });
        for (let i = 0; i < 3; i++)
          k.ball(-0.12 + i * 0.12, 0.74, 0, 0.14, ['#f2c23a', '#2f6f8f', '#f6f1e2'][i], { h: 0.22 }).ball(
            -0.12 + i * 0.12,
            0.94,
            0,
            0.12,
            '#d0986c',
          );
      });
    });
  },
  '8.3.1'(y, S) {
    for (let i = 0; i < 4; i++)
      y.box(
        -0.5 + i * 0.3,
        0.01,
        -0.15 + (i % 2) * 0.1,
        0.22,
        0.07,
        0.55,
        ['#2f6f8f', '#d9482b', '#4a7a4a', '#f2b82a'][i],
      );
    for (let i = 0; i < 4; i++)
      S.spot(-0.5 + i * 0.3, 0.0 + (i % 2) * 0.1, i === 2 ? 'sit' : 'sleep', { y: 0.02, dur: 40, face: 0 });
    y.lamp(0.5, 0.4, 0.3, 0.7, '#ffd090').ball(0.6, 0.0, 0.35, 0.12, '#ffd890', { em: 0.9, h: 0.18 });
    S.folk(4, { ...CROWD, items: [0] });
    march(S, 2);
  },
  '8.2.0'(y, S, h) {
    y.box(-1.9, 0, -0.4, 0.035, 1.1, 0.035, '#6a4a30');
    for (const [h0, c, r] of [
      [0.9, '#f6efdc', 0.06],
      [0.72, '#f2c23a', -0.05],
      [0.55, '#f6efdc', 0.1],
    ])
      y.box(-1.75, h0, -0.38, 0.5, 0.13, 0.025, c, { rz: r });
    y.rock(1.7, -0.4, 0.4).stall(0.9, -0.38, '#4a7a4a', '#f0d060');
    march(S, 8, 0, 13);
    march(S, 9, 0, 9);
    S.move((q, t) => {
      for (const [i, kind, s, z] of [
        [0, 'camel', 1, -0.15],
        [1, 'horse', 0.95, 0.05],
        [2, 'camel', 0.9, -0.2],
        [3, 'pig', 0.8, 0.5],
        [4, 'dino', 0.8, 0.45],
      ]) {
        const u = (t * 0.045 + i * 0.21) % 1,
          x = -2.5 + u * 5;
        q.at(x, 0, z, 0, s, (k) => {
          beast(k, kind, t + i, x * 2.4);
          if (kind === 'camel')
            k.box(0, 0.4, 0, 0.2, 0.16, 0.34, '#c8402f', { t: BARS }).crate(0, 0.24, 0.12);
          if (kind === 'horse')
            k.ball(0, 0.36, 0, 0.15, '#a8b0b8', { h: 0.26, gl: 0.8 })
              .ball(0, 0.6, 0, 0.13, '#a8b0b8', { gl: 0.8 })
              .box(0.05, 0.5, 0.1, 0.03, 0.8, 0.03, '#8a5a3a', { rz: -0.15 });
        });
      }
    });
  },
  '8.1.1'(y, S) {
    y.box(0, 0, -0.15, 0.8, 0.22, 0.5, '#8a5a3a', { t: PLANK })
      .box(0, 0.22, -0.15, 0.72, 0.015, 0.44, '#f6e8c0')
      .box(-0.1, 0.236, -0.1, 0.3, 0.006, 0.02, '#c8402f', { ry: 0.4 })
      .box(0.12, 0.236, -0.2, 0.24, 0.006, 0.02, '#c8402f', { ry: -0.5 })
      .ball(0.28, 0.23, -0.05, 0.1, '#4f9ad0');
    S.spot(-0.5, 0.0, 'point', { face: 1.2, dur: 9 })
      .spot(0.52, 0.0, 'shrug', { face: -1.2, dur: 9 })
      .spot(0, 0.28, 'write', { item: 8, face: 3.1, dur: 9 })
      .folk(4, { ...CROWD, items: [0] });
    march(S, 3);
  },
  '8.0.1'(y, S) {
    y.box(0.1, 0.0, -0.4, 1.2, 0.5, 0.06, '#f6efdc', { rz: 0.02 }).grass(
      -0.4,
      0.4,
      0.7,
      0.3,
      14,
      '#c8a040',
      0.08,
    );
    march(S, 4);
    S.move((q, t) => {
      for (let i = 0; i < 2; i++) {
        const u = (t * 0.14 + i * 0.5) % 1,
          x = -0.9 + u * 1.8;
        q.at(x, 0.0, 0.3 - i * 0.25, 0, 0.85, (k) => {
          for (const e of [-0.16, 0.16]) k.ring(e, 0, 0, 0.24, '#2a2a2e', { d: 0.12, rz: -t * 5 });
          k.box(0, 0.12, 0, 0.34, 0.02, 0.02, i ? '#d9482b' : '#2f6f8f', { rz: 0.15 })
            .box(-0.05, 0.1, 0, 0.02, 0.2, 0.02, '#5a6068')
            .ball(-0.03, 0.28, 0, 0.14, i ? '#f2c23a' : '#4a7a4a', { h: 0.22 })
            .ball(0.02, 0.48, 0, 0.12, '#d9a57a')
            .box(0.06, 0.36, 0.05, 0.17, 0.025, 0.025, '#d9a57a', { rz: -0.4 });
        });
      }
    });
  },

  /* G: the last wall */
  '9.0.0'(y, S, h) {
    y.stall(-1.0, -0.4, '#d9482b', '#f0d060')
      .stall(1.0, -0.4, '#2f6f8f', '#e8a060')
      .post(-0.4, -0.4, 0.6)
      .post(0.5, -0.4, 0.6);
    march(S, 12, 0, 10);
    march(S, 12, 0, 8);
  },
  '9.1.0'(y, S) {
    y.post(-0.5, -0.3, 0.55);
    march(S, 5);
    lift(y, S, -0.6, -0.05);
    S.spot(0.2, 0.3, 'point', { face: 0.5 }).spot(-0.2, 0.4, 'wave').folk(5, CROWD);
  },
  '9.2.0'(y, S) {
    y.bench(-0.3, -0.1).rock(0.6, -0.3, 0.3);
    lift(y, S, 0.62, -0.05);
    S.spot(-0.35, -0.05, 'sit', { dur: 15 })
      .spot(-0.2, 0.3, 'talk')
      .spot(0.2, 0.35, 'point', { face: 1 })
      .spot(0, 0.5, 'photo', { item: 9 })
      .folk(6, CROWD);
    march(S, 3);
  },
  '9.3.0'(y, S) {
    y.post(-0.4, -0.3, 0.55).crate(0.5, 0.3).crate(0.62, 0.1);
    lift(y, S, 0.66, -0.1);
    S.spot(-0.2, 0.3, 'point', { face: 1.3 }).spot(0.2, 0.4, 'cheer').folk(6, CROWD);
    march(S, 3);
  },
  '9.1.1'(y, S) {
    y.steps(-0.6, -0.3, 5, 0.5, '#c89a60').post(0.55, -0.3, 0.5);
    march(S, 5);
    lift(y, S, 0.5, 0);
    S.spot(-0.4, 0.35, 'cheer').spot(0, 0.3, 'point', { face: -0.5 }).folk(8, CROWD);
  },
  '9.4.0'(y, S, h) {
    // the wrong way, and they know it by now
    y.bunting(-1.8, 1.05, 1.2, 1.15, -0.2, 16, ['#d9482b', '#f6f1e2', '#2f6f8f', '#4a7a4a'])
      .box(1.55, 0, -0.1, 0.04, 0.75, 0.04, '#6a4a30')
      .box(1.55, 0.5, -0.07, 0.5, 0.26, 0.03, '#f6efdc')
      .box(1.55, 0.55, -0.05, 0.3, 0.05, 0.015, '#d9482b')
      .box(-0.4, 0, -0.35, 1.0, 0.24, 0.3, '#8a5a3a', { t: PLANK })
      .cyl(-0.6, 0.24, -0.35, 0.2, 0.18, null, '#f8f0e0')
      .cone(-0.6, 0.42, -0.35, 0.2, 0.14, '#f07a9a');
    for (let i = 0; i < 12; i++)
      S.spot(
        -1.7 + i * 0.28,
        0.05 + (i % 3) * 0.2,
        ['dance', 'shrug', 'drink', 'dance', 'laugh', 'eat'][i % 6],
        { dur: 8 },
      );
    S.folk(20, { ...CROWD, hats: [8, 0, 8, 7] });
    y.lamp(0, 0.8, 0.3, 1.4, '#ffd8a0');
  },
  '9.2.1'(y, S, h) {
    const x0 = -h;
    S.W.door = { x0: S.c.x - h, y: S.c.y, c: S.c };
    for (let i = 0; i < 26; i++) {
      const r = Math.floor(i / 4);
      S.spot(
        x0 + 0.22 + r * 0.17 + (i % 2) * 0.05,
        -0.42 + (i % 4) * 0.27,
        r < 1 ? 'push' : r < 2 ? 'cheer' : ['point', 'stand', 'cheer', 'hold'][i % 4],
        { face: -1.57, dur: 30, role: 9 },
      );
    }
    y.box(x0 + 1.9, 0, -0.4, 0.5, 0.3, 0.3, '#f6efdc')
      .box(x0 + 1.9, 0.3, -0.4, 0.44, 0.01, 0.24, '#2f6f8f')
      .ladder(x0 + 0.5, -0.45, 0.9);
    S.spot(x0 + 1.9, -0.08, 'write', { face: 3.1, item: 8, dur: 14, role: 1 })
      .spot(x0 + 2.2, 0.3, 'sit', { role: 1, dur: 20 })
      .spot(x0 + 2.5, 0.4, 'sit', { role: 1, dur: 20 });
    y.crate(x0 + 2.2, 0.3, 0.15).crate(x0 + 2.5, 0.4, 0.15);
    S.folk(26, { ...CROWD, role: 9, items: [0, 0, 11, 0, 16] }).folk(4, { ...CROWD, role: 1, items: [0] });
    march(S, 12, 0, 11);
  },
});
// what they think you look like
function finger(q, x, y, z, h, c, nail, gl) {
  q.cyl(x, y, z, h * 0.46, h * 0.12, null, '#a89a84', { t: STONE })
    .cut(x, y + h * 0.12, z, h * 0.36, h * 0.4, c, { gl })
    .cyl(x, y + h * 0.5, z, h * 0.3, h * 0.26, null, c, { gl })
    .ball(x, y + h * 0.6, z, h * 0.31, c, { h: h * 0.36, gl })
    .ball(x, y + h * 0.7, z + h * 0.1, h * 0.19, nail, { h: h * 0.23, d: h * 0.13, gl: gl + 0.2 });
  for (const e of [0.46, 0.52]) q.cyl(x, y + h * e, z, h * 0.325, h * 0.018, null, c, { gl });
}
// a post box each: a house that lights up when its title is pointed at
function post(y, S, x, z) {
  S.W.posts.push({ x: S.c.x + x, y: S.c.y, z });
}
// people walking through, left to right, for ever
function march(S, n, pose, items) {
  n = Math.round(n * (S.c.k > 7 ? 1.7 : 1));
  for (let i = 0; i < n; i++)
    S.W.folk.push({
      c: S.c,
      role: 20,
      walk: 1,
      i,
      n,
      pose,
      cloth: CLOTH[S.c.k],
      hats: pose === 'play' ? [2] : CROWD.hats,
      items: pose === 'play' ? [items] : [0, 10, 0, 11, 0, 16, 0],
      seed: S.c.r(),
    });
}
function lift(y, S, x, z) {
  y.box(x - 0.13, 0, z, 0.02, 1.8, 0.02, '#c8d0d4').box(x + 0.13, 0, z, 0.02, 1.8, 0.02, '#c8d0d4');
  S.move((q, t) => {
    const h = 0.8 + 0.8 * Math.sin(t * 0.35 + S.c.j * 1.7);
    q.box(x, h * 0.85, z, 0.24, 0.42, 0.22, '#dfeef2', { gl: 0.8, em: 0.14 })
      .ball(x, h * 0.85 + 0.04, z + 0.1, 0.12, '#d9482b', { h: 0.22 })
      .ball(x, h * 0.85 + 0.23, z + 0.1, 0.1, '#e0b08a');
  });
}
// a quiet machine that waters things. It is polite
function robot(S, x, z, f, tea) {
  S.move((q, t, p, w) => {
    const a = tea ? 0 : t * 0.25 + x * 3,
      X = x + (tea ? 0 : 0.25 * Math.sin(a)),
      n = w.scare(S.c.x + X, S.c.y + 0.3);
    q.at(X, 0.01 + 0.01 * Math.sin(t * 2), z, f + 0.5 * Math.sin(t * 0.4 + x), 0.95, (k) => {
      k.ball(0, 0, 0, 0.24, '#f2f0ea', { h: 0.26, gl: 0.4 })
        .ball(0, 0.24 + n * 0.06, 0, 0.2, '#f2f0ea', { h: 0.17, gl: 0.4 })
        .box(0, 0.29 + n * 0.06, 0.085, 0.12, 0.05, 0.03, '#1c2a30')
        .ball(-0.03, 0.3 + n * 0.06, 0.1, 0.022, '#7af0d8', { em: 1 })
        .ball(0.03, 0.3 + n * 0.06, 0.1, 0.022, '#7af0d8', { em: 1 })
        .box(0, 0.4 + n * 0.06, 0, 0.01, 0.08, 0.01, '#8a9090')
        .ball(0, 0.47 + n * 0.06, 0, 0.03, '#f07a3a', { em: 0.6 });
      if (tea) k.box(0.13, 0.16, 0.08, 0.14, 0.03, 0.03, '#c8ccd0', { rz: 0.3 + 0.3 * Math.sin(t) });
      else {
        k.cut(0.16, 0.1, 0.06, 0.09, 0.1, '#4fae9a').box(0.22, 0.14, 0.06, 0.1, 0.02, 0.02, '#4fae9a', {
          rz: -0.4,
        });
        for (let i = 0; i < 5; i++) {
          const u = (t * 1.6 + i / 5) % 1;
          k.ball(0.27 + u * 0.08, 0.13 - u * 0.12, 0.06, 0.016, '#a8e8f8', { em: 0.3 });
        }
      }
    });
  });
}
