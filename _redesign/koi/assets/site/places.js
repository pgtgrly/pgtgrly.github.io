/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands and hangs along the river: stones, trees, the gate that holds it back, a bridge, bamboo. All of it is cut once
// and then stands in many places. Where, is thrown with dice that fall the same way each time, but never where words are, and
// never in the koi's way.
//
//   const p = yield* places(shop, thin, full);
//   p.size(river, frames, edges, at)         after a layout. at(u): which z that is
//   p.rocks(mid)                             [x, z, r, foam] of the stones that part the stream here, nearest first
//   p.put(near, far, s)                      each picture. s: { t, gate, u }
//   p.canopy                                 the crowd of leaves that hangs over all this
import { gather, box, ball, lathe, tube, peg, at, on, spin, scaled, smooth, WOOD, ROCK, METAL, LACQUER, CLOTH, LAMP, X, Y, Z } from './solids.js'; // prettier-ignore
import { random, hypot, sin, cos, TAU, PI, max, min, abs, clip } from './paintbox.js';
import { BLOOM } from './leaves.js';

const KINDS = 6;
/* ---- stones ---- */
// a ball made of triangles of about the same size
function round(n) {
  const g = (1 + Math.sqrt(5)) / 2,
    p = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]]; // prettier-ignore
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; // prettier-ignore
  for (let k = 0; k < n; k++) {
    const mid = new Map(),
      m = (a, b) => {
        const key = a < b ? a * 1e5 + b : b * 1e5 + a;
        if (!mid.has(key)) (mid.set(key, p.length), p.push(p[a].map((v, i) => v + p[b][i])));
        return mid.get(key);
      };
    f = f.flatMap(([a, b, c]) => {
      const [x, y, z] = [m(a, b), m(b, c), m(c, a)];
      return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; // prettier-ignore
    });
  }
  return { p: p.map((v) => v.map((q) => q / hypot(...v))), f: f.flat() };
}
function stone(ball, seed) {
  const dice = random(seed * 7919 + 11),
    flats = Array.from({ length: 9 }, () => {
      const a = dice() * TAU,
        y = dice() * 1.7 - 0.7,
        r = Math.sqrt(max(0, 1 - y * y));
      return [r * cos(a), y, r * sin(a), 0.62 + 0.3 * dice()];
    }),
    turn = Array.from({ length: 6 }, () => dice() * 9);
  const p = [];
  for (const [x, y, z] of ball.p) {
    let r = 1;
    // knocked flat, with an edge that the water has rounded
    for (const [a, b, c, d] of flats) {
      const k = x * a + y * b + z * c;
      if (k > 0.05) r = -Math.log(Math.exp(-14 * r) + Math.exp((-14 * d) / k)) / 14;
    }
    r *= 1 + 0.05 * sin(x * 3.1 + turn[0]) * sin(z * 3.7 + turn[1]) + 0.03 * sin(y * 7 + turn[2]) * sin(x * 6 + turn[3]) + 0.018 * sin(z * 13 + turn[4]) * sin(y * 11 + turn[5]); // prettier-ignore
    p.push(x * r, y * r, z * r);
  }
  return { p, n: smooth(p, ball.f), f: ball.f };
}

export function* places(shop, thin, full) {
  const make = function* (build) {
    const g = gather();
    build(g);
    yield;
    return yield* shop.build(g);
  };
  const fine = round(full ? 4 : 3),
    kinds = [];
  yield;
  for (let i = 0; i < KINDS; i++)
    kinds.push(yield* make((g) => g.put(stone(fine, i), at(0, 0, 0), { dye: [0.5, 0.5, 0.49], gloss: 0.2, flame: 1, kind: ROCK, from: [i, i * 3, i * 5] }))); // prettier-ignore

  /* ---- trees: a trunk that leans over the water, and boughs. Where they end, blossom or leaves hang ---- */
  const trees = [];
  for (let k = 0; k < 3; k++) {
    const dice = random(311 + k * 97),
      tips = [];
    const wood = yield* make((g) => {
      const bark = { dye: [0.3, 0.22, 0.19], grain: 0.9, gloss: 0.12, kind: WOOD, fine: 2 };
      const grow = (from, dir, long, r, deep) => {
        const p = [from];
        let [x, y, z] = from,
          d = dir;
        const n = deep ? 5 : 8;
        for (let i = 0; i < n; i++) {
          // boughs reach for the water, and bend up again
          d = [
            d[0] + (dice() - 0.5) * 0.35,
            d[1] + (dice() - 0.45) * 0.3 - (deep ? 0.02 : 0.055),
            d[2] + (dice() - 0.5) * 0.5,
          ];
          const l = hypot(...d);
          d = d.map((v) => v / l);
          [x, y, z] = [x + (d[0] * long) / n, y + (d[1] * long) / n, z + (d[2] * long) / n];
          p.push([x, y, z]);
          if (deep < 2 && i > (deep ? 1 : 2) && dice() < (deep ? 0.75 : 0.95)) {
            const a = dice() * TAU;
            grow([x, y, z], [d[0] * 0.55 + 0.6 * cos(a), d[1] * 0.3 + 0.25 + 0.25 * dice(), d[2] * 0.5 + 0.85 * sin(a)], long * (0.42 + 0.22 * dice()), r * (1 - i / n) * 0.62 + 0.012, deep + 1); // prettier-ignore
          }
          if (deep && i > 1) tips.push([x, y, z, deep]);
        }
        tips.push([x, y, z, deep + 1]);
        g.put(tube(p, (t) => r * (1 - 0.86 * t) + (deep ? 0 : 0.16 * Math.exp(-t * 16)), deep > 1 ? 4 : deep ? 6 : 10), at(0, 0, 0), bark); // prettier-ignore
      };
      grow([0, -0.4, 0], [0.5, 0.95, 0.1], 6.4, 0.32, 0);
    });
    trees.push({ wood, tips });
  }

  /* ---- the gate. Two posts, a beam, and a board that goes up between them ---- */
  const old = { dye: [0.36, 0.25, 0.17], grain: 0.9, gloss: 0.25, kind: WOOD, fine: 1.4 },
    iron = { dye: [0.3, 0.3, 0.33], kind: METAL };
  const post = yield* make((g) => {
    g.put(box(0.55, 7.2, 0.6, 0.05), at(0, 0.9, 0), old);
    for (const y of [1.6, 3.6]) g.put(box(0.6, 0.12, 0.66, 0.02), at(0, y, 0), iron);
    // a little roof on each post
    g.put(box(0.95, 0.1, 1, 0.03), at(0, 4.56, 0), { ...old, dye: [0.26, 0.19, 0.15] });
  });
  const beam = yield* make((g) => {
    g.put(box(1, 0.42, 0.5, 0.05), at(0, 3.9, 0), { ...old, along: X, dye: [0.66, 0.13, 0.08], kind: LACQUER, gloss: 0.6 }); // prettier-ignore
    g.put(peg(0.17, 1, 14), on(at(0.5, 3.35, 0.1), spin(0, 0, PI / 2)), { ...old, along: Y });
  });
  const board = yield* make((g) => {
    for (let i = 0; i < 5; i++) g.put(box(1, 0.6, 0.16, 0.03), at(0, 0.3 + i * 0.62, 0.02 * (i % 2)), { ...old, along: X, dye: [0.31, 0.23, 0.17], from: [i, i * 2, 3] }); // prettier-ignore
    for (const s of [-0.36, 0.36]) g.put(box(0.05, 3.1, 0.06, 0.01), at(s, 1.55, 0.12), iron);
  });
  const rope = yield* make((g) =>
      g.put(peg(0.035, 1, 6), at(0, 0, 0), { dye: [0.75, 0.62, 0.42], kind: CLOTH }),
    ),
    wheel = yield* make((g) => {
      const c = Array.from({ length: 24 }, (_, i) => [
        0.62 * cos((i / 24) * TAU),
        0.62 * sin((i / 24) * TAU),
        0,
      ]);
      g.put(tube(c, 0.06, 8, { closed: true, up: Z }), at(0, 0, 0), { dye: [0.95, 0.72, 0.32], kind: METAL });
      for (let i = 0; i < 6; i++) g.put(peg(0.045, 0.82, 8), on(spin(0, 0, (i / 6) * TAU), at(0, 0, 0)), { dye: [0.95, 0.72, 0.32], kind: METAL }); // prettier-ignore
      g.put(ball(0.14, 12, 8), at(0, 0, 0), iron);
    });

  /* ---- a bridge, seen from below and above: one bow of red lacquer ---- */
  const bridge = yield* make((g) => {
    const bow = (x) => 1.15 * (1 - (x / 5.4) ** 2),
      red = { dye: [0.86, 0.15, 0.09], kind: LACQUER, gloss: 0.75 },
      floor = { dye: [0.5, 0.36, 0.25], grain: 0.8, gloss: 0.25, kind: WOOD, along: Z };
    for (let i = 0; i < 27; i++) {
      const x = -5.3 + (i * 10.6) / 26;
      g.put(box(0.38, 0.1, 2.1, 0.02), on(at(x, bow(x), 0), spin(0, 0, -0.43 * (x / 5.4))), {
        ...floor,
        from: [i, i * 1.7, 2],
      });
    }
    for (const z of [-1, 1]) {
      const rail = (h, r, look) => g.put(tube(Array.from({ length: 23 }, (_, i) => [-5.6 + (i * 11.2) / 22, bow(-5.6 + (i * 11.2) / 22) + h, z * 1.0]), r, 8), at(0, 0, 0), look); // prettier-ignore
      rail(-0.14, 0.17, red);
      rail(0.62, 0.06, red);
      rail(1.05, 0.1, red);
      for (let i = 0; i < 9; i++) {
        const x = -5.2 + (i * 10.4) / 8;
        g.put(peg(0.09, i % 2 ? 1.1 : 1.32, 10), at(x, bow(x) - 0.05, z), red);
        if (!(i % 2))
          g.put(ball(0.15, 12, 8), at(x, bow(x) + 1.36, z), { dye: [0.95, 0.72, 0.32], kind: METAL });
      }
    }
    for (const x of [-3.2, 3.2])
      for (const z of [-0.8, 0.8]) g.put(peg(0.15, 5, 10), at(x, bow(x) - 5, z), red);
  });

  /* ---- bamboo ---- */
  const cane = yield* make((g) => {
    const green = { dye: [0.42, 0.55, 0.24], kind: LACQUER, gloss: 0.5 };
    for (let i = 0; i < 9; i++) {
      g.put(peg(0.105, 0.98, 10, 0.05, 0.1), at(0, i, 0), {
        ...green,
        dye: [0.42 + 0.03 * (i % 3), 0.55, 0.24],
      });
      g.put(peg(0.125, 0.05, 10, 0.3), at(0, i + 0.97, 0), { ...green, dye: [0.62, 0.68, 0.42] });
    }
  });
  const lantern = yield* make((g) => {
    const grey = { dye: [0.55, 0.56, 0.54], kind: ROCK, flame: 1.4, gloss: 0.15 };
    g.put(peg(0.55, 0.22, 8), at(0, 0, 0), grey).put(peg(0.2, 1.15, 10), at(0, 0.2, 0), grey).put(peg(0.52, 0.2, 8), at(0, 1.35, 0), grey); // prettier-ignore
    for (let i = 0; i < 6; i++)
      g.put(box(0.1, 0.55, 0.1, 0.02), on(spin(0, (i / 6) * TAU, 0), at(0.36, 1.8, 0)), grey);
    g.put(lathe([[0, 0.62], [0.12, 0.5], [0.85, 0.02], [0.86, -0.08, 1], [0, -0.06]], 6), at(0, 2.12, 0), grey); // prettier-ignore
    g.put(ball(0.12, 10, 8), at(0, 2.78, 0), grey);
  });
  const flame = yield* make((g) =>
    g.put(ball(0.24, 12, 8, 1.25), at(0, 1.8, 0), { dye: [1, 0.62, 0.22], kind: LAMP }),
  );

  /* ---- where all of it is ---- */
  const MOST = full ? 900 : 520;
  const standing = Array.from({ length: KINDS }, () => new Float32Array(MOST * 16)),
    canes = new Float32Array(260 * 16);
  let stones = [],
    grove = [],
    stalks = [],
    lamps = [],
    parts = [],
    gate = null,
    span = null,
    shape = null;
  const canopy = thin.crowd(full ? 5200 : 1900);
  let shown = '';

  const lying = (x, y, z, r, a, flat, wide) => {
    const c = cos(a) * r,
      n = sin(a) * r;
    return [c * wide, 0, n, x, 0, r * flat, 0, y, -n * wide, 0, c, z];
  };
  return {
    canopy,
    get gate() {
      return gate;
    },
    get span() {
      return span;
    },
    get trees() {
      return grove;
    },
    size(river, frames, edges, at0) {
      shape = river.shape;
      const dice = random(29),
        from = river.z(-600) - 14,
        to = river.z(frames.at(-1).end) + 12;
      stones = [];
      parts = [];
      grove = [];
      stalks = [];
      lamps = [];
      gate = { z: at0(0.4), wide: river.shape(at0(0.4))[1] * 0.98 };
      span = { z: at0(1.52) };
      const free = (x, z, r) => {
        if (abs(x - river.mood(z)[2]) < r + 0.75) return false;
        if (abs(z - gate.z) < 2.2 && abs(x) < gate.wide + r) return false;
        return !edges.some(
          ([x0, x1, z0, z1]) => x > x0 - r - 0.1 && x < x1 + r + 0.1 && z > z0 - r - 0.1 && z < z1 + r + 0.1,
        );
      };
      const add = (x, z, r, sink, tall = 0.6 + 0.25 * dice()) => {
        const wide = 0.85 + 0.45 * dice(),
          turn = dice() * TAU,
          s = river.shape(z),
          y = sink;
        // nothing behind the links at the very top
        if (z < -5 && abs(x) < 3.6) return;
        stones.push({
          z,
          kind: Math.floor(dice() * KINDS),
          r,
          m: lying(x, y, z, r, turn, tall, wide),
          seed: dice(),
        });
        // only what comes out of the water in midstream parts it
        const out = y + r * tall * 0.75;
        if (out > 0.02 && y < r * tall && abs(x - s[0]) < s[1] * 0.98)
          parts.push([x, z, r * (0.93 + 0.08 * wide), river.mood(z)[3]]);
      };
      for (let z = from; z < to;) {
        const U = river.mood(z)[3],
          [c, w, deep] = river.shape(z),
          wild = river.mood(z)[0];
        const still = U < 0.12 || U > 3.74;
        z += (still ? 1.5 : 0.62) * (0.5 + dice()) * (full ? 0.72 : 1);
        // along the banks they lie close together, half in the water
        for (const s of [-1, 1]) {
          if (dice() < 0.3) continue;
          const r = (still ? 0.45 : 0.3) + 0.85 * dice() ** 2.2 + 0.7 * wild * dice(),
            x = c + s * w * (0.9 + 0.22 * dice()) + s * r * 0.35;
          if (free(x, z, r)) add(x, z, r, -0.1 - 0.15 * r);
        }
        // a few stand in the stream, more of them where it is wild. Others never come up
        const a = dice();
        if (a < (still ? 0.02 : 0.1 + 0.42 * clip(wild))) {
          const r = 0.34 + 0.4 * dice() + 0.35 * wild,
            x = c + (dice() * 2 - 1) * w * 0.86;
          if (free(x, z, r) && !parts.some((p) => hypot(p[0] - x, p[1] - z) < p[2] + r + 0.55))
            add(x, z, r, -0.12 * r, 0.7);
        } else if (a < 0.45) {
          const r = 0.2 + 0.4 * dice(),
            x = c + (dice() * 2 - 1) * w * 0.8;
          if (free(x, z, r)) add(x, z, r, -deep * (0.5 + 0.2 * dice()), 0.6);
        }
      }
      // trees: one now on this side and now on that, never over words
      let side = 1;
      for (let z = from + 4; z < to; z += 3.4 + 2.6 * dice()) {
        const U = river.mood(z)[3],
          part = U % 1;
        side = -side;
        if (U < 0.36 || U > 3.3 || part < 0.17 || part > 0.8) continue;
        if (U > 1.22 && U < 1.72) continue;
        const [c, w] = river.shape(z);
        const kind = U < 1.3 ? 0 : U < 2.2 ? 2 : 1;
        // on a narrow screen they only reach in from the side
        grove.push({
          x: c + side * (w * 1.1 + (river.half < 5 ? 2.5 : 1.0) + dice()),
          z,
          side,
          k: Math.floor(dice() * 3),
          size: 0.8 + 0.4 * dice(),
          turn: (dice() - 0.5) * 0.9,
          kind,
          seed: dice(),
        });
      }
      for (let i = 0; i < 230; i++) {
        const U = i < 120 ? 1.6 + 0.3 * dice() : 1.16 + 0.3 * dice(),
          z = at0(U) + (dice() - 0.5) * 3,
          s = dice() < 0.5 ? -1 : 1,
          [c, w, , b] = river.shape(z);
        stalks.push({
          z,
          m: on(
            at(c + s * (w * 1.1 + 0.5 + 2.6 * dice()), min(b, 2) - 1.4, z),
            spin((dice() - 0.5) * 0.2, 0, (dice() - 0.5) * 0.2 + s * 0.06),
            scaled(1, 1.05, 1),
          ),
        });
      }
      for (const U of [2.32, 2.52, 2.7, 3.2, 3.34, 0.2])
        for (const s of [-1, 1]) {
          const z = at0(U) + s * 0.9,
            [c, w] = river.shape(z);
          lamps.push({ z, m: at(c + s * (w * 1.02 + 0.5), 0.3, z, 0.9) });
        }
      shown = '';
    },
    rocks: (mid, reach) =>
      parts.filter((p) => abs(p[1] - mid) < reach).sort((a, b) => abs(a[1] - mid) - abs(b[1] - mid)),
    // the leaves are sent only when other trees have come into sight
    hang(near, far) {
      const seen = grove.filter((t) => t.z < near + 5 && t.z > far - 3),
        key = seen.map((t) => t.z.toFixed(1)).join();
      if (key === shown) return;
      shown = key;
      canopy.start();
      const each = seen.length ? Math.floor((full ? 5200 : 1900) / Math.max(4, seen.length)) : 0;
      for (const t of seen) {
        const { tips } = trees[t.k],
          m = placed(t),
          dice = random(Math.floor(t.seed * 1e6) + 7);
        for (let i = 0; i < each; i++) {
          const q = tips[Math.floor((i / each) * tips.length)],
            o = 0.42;
          const x = q[0] + (dice() - 0.5) * o * 2,
            y = q[1] + (dice() - 0.35) * o * 1.5,
            z = q[2] + (dice() - 0.5) * o * 2;
          canopy.put(BLOOM, m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11], (0.2 + 0.17 * dice()) * (full ? 1 : 1.5), [dice() * TAU, 0.35 + (dice() - 0.5) * 1.2, (dice() - 0.5) * 1.2], t.kind + 0.98 * dice(), dice()); // prettier-ignore
        }
      }
      canopy.send();
    },
    put(near, far, { gate: open = 1, turned = 0, u = 0 }) {
      const n = new Array(KINDS).fill(0);
      for (const s of stones) {
        if (s.z > near + 1.5 || s.z < far - 1.5) continue;
        const k = s.kind,
          o = n[k]++ * 16;
        standing[k].set(s.m, o);
        standing[k][o + 12] = 1;
        standing[k][o + 13] = 0;
        standing[k][o + 14] = 0;
        standing[k][o + 15] = s.seed;
      }
      n.forEach((many, k) => shop.crowd(kinds[k], standing[k], many));
      for (const t of grove) if (t.z < near + 5 && t.z > far - 4) shop.put(trees[t.k].wood, placed(t));
      let c = 0;
      for (const s of stalks)
        if (s.z < near + 1 && s.z > far) (canes.set(s.m, c * 16), canes.set([1, 0, 0, 0], c++ * 16 + 12));
      shop.crowd(cane, canes, c);
      for (const l of lamps)
        if (l.z < near + 2 && l.z > far)
          (shop.put(lantern, l.m),
            shop.put(flame, l.m, { glow: clip((u - 1.9) * 1.5) + (u < 0.4 ? 0.6 : 0), dim: false }));
      if (gate.z < near + 3 && gate.z > far - 2) {
        const w = gate.wide,
          m = at(0, 0, gate.z);
        for (const s of [-1, 1]) shop.put(post, on(m, at(s * w, 0, 0)));
        shop.put(beam, on(m, scaled(w * 2 + 0.6, 1, 1)));
        shop.put(board, on(m, at(0, -2.9 + 3.05 * open, 0), scaled(w * 2 - 0.5, 1, 1)));
        for (const s of [-1, 1])
          shop.put(
            rope,
            on(m, at(s * w * 0.6, 0.2 + 3.05 * open, 0.1), scaled(1, max(0.05, 3.15 - 3.05 * open), 1)),
          );
        shop.put(wheel, on(m, at(w - 0.75, 3.35, 0.62), spin(0, 0, -turned)));
      }
      if (span.z < near + 3 && span.z > far - 3) shop.put(bridge, at(shape(span.z)[0], 2.5, span.z));
    },
  };
  function placed(t) {
    return on(at(t.x, 0.35, t.z, t.size), spin(0, (t.side > 0 ? PI : 0) + t.turn, 0));
  }
}
