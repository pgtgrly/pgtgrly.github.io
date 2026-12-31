/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three things that only the river itself brings along: the others of its kind, who all go the other way. A bamboo that fills
// with water, tips, and says so. And at dusk small lights that somebody lets go on the stream.
import {
  gather,
  box,
  peg,
  lathe,
  tube,
  at,
  on,
  spin,
  scaled,
  WOOD,
  LACQUER,
  THIN,
  LAMP,
  CLOTH,
  ROCK,
  X,
  Z,
} from './solids.js';
import { random, sin, cos, PI, TAU, clip, ease, mix, max, abs, hypot, min } from './paintbox.js';

export function* extras(shop, fish, full) {
  const make = function* (build) {
    const g = gather();
    build(g);
    yield;
    return yield* shop.build(g);
  };
  /* ---- the shoal ---- */
  const MANY = full ? 300 : 130,
    dice = random(808),
    herd = Array.from({ length: MANY }, () => ({ x: dice() * 2 - 1, z: dice(), y: dice(), v: 0.8 + 0.5 * dice(), l: 0.95 + 1.1 * dice() ** 1.5, dye: dice(), p: dice() * TAU })), // prettier-ignore
    rows = new Float32Array(MANY * 8);
  /* ---- bamboo ---- */
  const green = { dye: [0.5, 0.6, 0.26], kind: LACQUER, gloss: 0.55 },
    ringed = { dye: [0.72, 0.74, 0.46], kind: LACQUER, gloss: 0.4 },
    wood = { dye: [0.34, 0.25, 0.18], grain: 0.8, gloss: 0.3, kind: WOOD };
  const pipe = yield* make((g) => {
      // it lies along x, open and cut slantwise at its right end, and turns round 0
      const cane = (a, b, r) =>
        g.put(peg(r, b - a, 16, 0.04, r), on(at(a, 0, 0), spin(0, 0, -PI / 2)), green);
      cane(-1.25, -0.45, 0.225);
      cane(-0.45, 0.45, 0.22);
      cane(0.45, 1.35, 0.215);
      for (const x of [-1.25, -0.45, 0.45])
        g.put(peg(0.245, 0.07, 16, 0.3), on(at(x - 0.035, 0, 0), spin(0, 0, -PI / 2)), ringed);
      const mouth = lathe(
        [
          [0.17, 0.02],
          [0, 0.02],
        ],
        16,
      );
      g.put(mouth, on(at(1.35, 0, 0), spin(0, 0, -PI / 2)), { dye: [0.1, 0.1, 0.05], kind: CLOTH });
      g.put(
        tube(
          [
            [0, 0, -0.42],
            [0, 0, 0.42],
          ],
          0.045,
          8,
        ),
        at(0, 0, 0),
        wood,
      );
    }),
    stand = yield* make((g) => {
      for (const z of [-0.36, 0.36]) g.put(peg(0.085, 2.1, 12, 0.1), at(0, -0.9, z), wood);
      g.put(box(0.3, 0.14, 1.1, 0.03), at(0, 0.35, 0), { ...wood, along: Z });
      // where the water comes from
      g.put(peg(0.14, 3.4, 14, 0.06, 0.13), at(1.95, -0.9, -0.55), green);
      g.put(peg(0.1, 1.25, 14, 0.05), on(at(2.02, 2.2, -0.62), spin(0.35, 0, 1.36 + 0.2)), green);
      for (const y of [0.1, 1.2]) g.put(peg(0.16, 0.05, 14, 0.3), at(1.95, y, -0.55), ringed);
      g.put(tube(Array.from({ length: 30 }, (_, i) => [1.95 + 0.17 * cos(i * 0.63), 1.86 + i * 0.012, -0.55 + 0.17 * sin(i * 0.63)]), 0.03, 5), at(0, 0, 0), { dye: [0.75, 0.62, 0.42], kind: CLOTH }); // prettier-ignore
    }),
    knock = yield* make((g) => g.put(lathe([[0, 0.45], [0.3, 0.4], [0.52, 0.1], [0.5, -0.3], [0, -0.5]], 9), at(0, 0, 0), { dye: [0.45, 0.46, 0.47], kind: ROCK, flame: 0.8, gloss: 0.3 })), // prettier-ignore
    water = yield* make((g) =>
      g.put(peg(0.05, 1, 8, 0.01, 0.035), at(0, 0, 0), { dye: [0.9, 0.97, 1], kind: THIN, gloss: 1 }),
    );
  /* ---- wet leaves, right before the glass ---- */
  const sprigs = [];
  for (const [from, to, kind] of [
    [0.45, 0.6, 6],
    [1.53, 1.67, 2],
    [2.46, 2.6, 1],
    [3.36, 3.45, 1],
  ])
    // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1,
        all = [];
      for (let k = 0; k < (kind === 1 ? 4 : 7); k++) all.push([dice() * 0.34, (dice() - 0.5) * 0.5, 0.7 + 0.5 * dice(), (dice() - 0.5) * 1.5, dice(), dice()]); // prettier-ignore
      sprigs.push({ u: mix(from, to, (i + 0.5) / 4), side, kind, all, far: 2.7 + 0.9 * dice() });
    }
  /* ---- lights on the stream ---- */
  const boat = yield* make((g) => {
      const base = { dye: [0.55, 0.36, 0.2], grain: 0.6, gloss: 0.3, kind: WOOD, along: X };
      g.put(box(0.74, 0.1, 0.74, 0.03), at(0, 0.02, 0), base);
      for (const a of [0, 1, 2, 3]) g.put(box(0.035, 0.62, 0.035, 0.005), on(spin(0, (a * PI) / 2, 0), at(0.25, 0.38, 0.25)), { ...base, dye: [0.3, 0.16, 0.1] }); // prettier-ignore
      for (const y of [0.1, 0.68]) for (const a of [0, 1, 2, 3]) g.put(box(0.54, 0.03, 0.035, 0.005), on(spin(0, (a * PI) / 2, 0), at(0, y, 0.25)), { ...base, dye: [0.3, 0.16, 0.1] }); // prettier-ignore
    }),
    paper = yield* make((g) => {
      for (const a of [0, 1, 2, 3]) g.put(box(0.48, 0.55, 0.012, 0), on(spin(0, (a * PI) / 2, 0), at(0, 0.39, 0.245)), { dye: [1, 0.7, 0.36], kind: THIN }); // prettier-ignore
      g.put(peg(0.05, 0.3, 8), at(0, 0.08, 0), { dye: [1, 0.86, 0.6], kind: LAMP });
    });
  const fleet = Array.from({ length: full ? 15 : 9 }, (_, i) => ({
    x: dice() * 1.7 - 0.85,
    z: dice(),
    s: 0.85 + 0.4 * dice(),
    i,
  }));
  const sent = [];

  const e = {
    said: [],
    fill: 0.3, // of the bamboo
    angle: 0,
    tipped: 0,
    pipe: null, // where it stands
    from: 0,
    to: 0,
    size(river, zOf, box, wide) {
      e.river = river;
      e.from = zOf(2.22);
      e.to = zOf(2.82);
      e.lightFrom = zOf(2.72);
      e.lightTo = zOf(3.37);
      e.pipe = wide
        ? { x: box.x0 - 4.4, z: mix(box.z0, box.z1, 0.5) - 1.6, k: 1.3 }
        : { x: box.x0 + 1.9, z: box.z0 - 1.9, k: 1.05 };
    },
    // a push, or it was full anyway
    tip() {
      if (!e.tipped) e.fill = 1;
    },
    let() {
      sent.push({ x: 0, z: null, t: 0 });
      if (sent.length > 6) sent.shift();
    },
    step(dt, u) {
      e.said.length = 0;
      if (u > 1.5 && u < 2.5) {
        if (e.tipped > 0) {
          e.tipped -= dt;
          const p = 1.5 - e.tipped;
          const goal = p < 0.95 ? -0.62 : 0.2;
          e.angle += (goal - e.angle) * min(1, dt * (p < 0.95 ? 9 : 11));
          if (p > 0.25 && p < 0.9) e.said.push({ what: 'pour' });
          if (p > 1.1 && !e.hit) ((e.hit = true), e.said.push({ what: 'knock' }));
          if (e.tipped <= 0) e.tipped = 0;
        } else {
          e.fill += dt / 5.2;
          e.angle += (mix(0.2, 0.14, e.fill) - e.angle) * min(1, dt * 6);
          if (e.fill >= 1) ((e.fill = 0), (e.tipped = 1.5), (e.hit = false), e.said.push({ what: 'tip' }));
        }
      }
      for (const q of sent) q.t += dt;
      while (sent.length && sent[0].t > 40) sent.shift();
    },
    // everybody else goes with the stream. None of them runs into the one that doesn't
    shoal(u, t, mid, koi, near, far) {
      let n = 0;
      if (u > 2.05 && u < 2.98) {
        const length = 34;
        for (const f of herd) {
          const raw = f.z * length - t * f.v * 1.5,
            z = mid + 13 - ((((mid + 13 - raw) % length) + length) % length);
          if (z > near + 1 || z < far - 2) continue;
          const inside = ease((z - e.from) / 5) * ease((e.to - z) / 5);
          if (inside < 0.02) continue;
          const [c, w] = e.river.shape(z);
          let x = c + f.x * w * 0.74 + 0.25 * sin(t * 0.6 + f.p);
          const dx = x - koi.x,
            dz = z - koi.z - 0.3;
          x += (Math.sign(dx) || 1) * 1.15 * Math.exp(-(dx * dx) / 0.9 - (dz * dz) / 3.4);
          const y = -0.22 - 0.95 * f.y - (1 - inside) * 1.4;
          const head =
            0.16 * sin(t * 0.7 + f.p) + 0.35 * clip(1 - abs(dx)) * Math.sign(dx) * clip(1.4 - abs(dz + 1.2));
          rows.set(
            [x, y, z, head, t * (4.5 + 3 * f.v) + f.p, f.l * (0.4 + 0.6 * inside), f.dye, f.v],
            n++ * 8,
          );
        }
      }
      fish.shoal(rows, n);
      return n;
    },
    // they go by faster than all the rest, because they are so near
    glass(crowd, eye, u, t, W, H) {
      for (const { u: U, side, kind, all, far } of sprigs) {
        const y = 0.5 + (U - u) * 7.5;
        if (y < -0.35 || y > 1.35) continue;
        const wind = 0.05 * sin(t * 1.1 + U * 40);
        for (const [x, dy, size, turn, dye, seed] of all) {
          const p = eye.point(
              (side > 0 ? 1.03 - x * 0.6 : x * 0.6 - 0.03) * W,
              (y + dy * 0.42) * H,
              far + 0.3 * seed,
            ),
            k = far * eye.each * W * 0.17 * size * (kind === 2 ? 1.25 : 1);
          crowd.put(kind, ...p, k, [side * (PI / 2) + turn + wind, 0.25 * sin(t * 0.8 + seed * 9), side * 0.3 + wind], dye, seed, 0.06 + 0.07 * seed); // prettier-ignore
        }
      }
    },
    put(u, t, mid, near, far) {
      if (u > 1.45 && u < 2.55) {
        const { x, z, k } = e.pipe,
          m = at(x, 0, z, k);
        shop.put(stand, m);
        shop.put(pipe, on(m, at(0, 0.72, 0), spin(0, 0, e.angle)));
        shop.put(knock, on(m, at(-1.12, 0.02, 0)));
        // a thin string of water into it, and all of it out again
        if (!e.tipped || e.tipped < 0.4)
          shop.put(water, on(m, at(1.13, 0.98, -0.02), scaled(1, 1.42, 1)), { left: 0.75, dim: false });
        else
          shop.put(water, on(m, at(1.18, -0.05, 0), scaled(2.6 * clip((e.tipped - 0.5) * 3), 0.55, 2.6)), {
            left: 0.7,
            dim: false,
          });
      }
      if (u > 2.6 && u < 3.62) {
        const length = 26,
          glow = 0.55 + 0.75 * ease((u - 2.85) * 2);
        const show = (x, z, s, i) => {
          const m = on(
            at(x, 0.03 * sin(t * 1.3 + i), z, s),
            spin(0.05 * sin(t * 1.1 + i), i + t * 0.1, 0.05 * cos(t * 1.4 + i)),
          );
          shop.put(boat, m);
          shop.put(paper, m, {
            glow: glow * (0.85 + 0.15 * sin(t * 9 + i * 3) * sin(t * 5.3 + i)),
            dim: false,
          });
          e.lit.push([x, z, s]);
        };
        // never against anything with words on it
        const free = (x, z) => !(e.edges ?? []).some(([x0, x1, z0, z1]) => z > z0 - 0.8 && z < z1 + 0.8 && x > x0 - 0.7 && x < x1 + 0.7); // prettier-ignore
        for (const q of fleet) {
          const z = mid + 12 - ((((mid + 12 - (q.z * length - t * 0.55)) % length) + length) % length);
          if (z > near + 1 || z < far - 1 || z < e.lightFrom || z > e.lightTo) continue;
          const [c, w] = e.river.shape(z);
          const x = c + q.x * w;
          if (free(x, z)) show(x, z, q.s, q.i);
        }
        // one that was let go keeps to the open water beside the boats
        for (const q of sent) {
          const z = q.z - q.t * 0.9;
          let x = q.x + 0.3 * sin(q.t);
          for (const [x0, x1, z0, z1] of e.edges ?? []) if (z > z0 - 2.5 && z < z1 + 1) x = mix(x, x0 + x1 < 0 ? max(x, x1 + 0.75) : min(x, x0 - 0.75), ease(clip((z1 + 1 - z) / 1.4))); // prettier-ignore
          show(x, z, 1.1, q.x * 7);
        }
      }
    },
    lit: [],
    sent,
  };
  return e;
}
void [hypot, max];
