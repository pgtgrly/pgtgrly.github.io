/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played on the sheet while it sings. Whatever comes down on the wood makes the sand leap.
//   letters   tiles of mother of pearl fall on the wood
//   a crowd   people turned like tuning pegs run through bridges of a violin, and hang on a horseshoe magnet
//   a ball    a pearl in a ring of inlay, a plectrum that is always there in time, and lumps of rosin
//   sand      is poured from a paper cone, heaps up, and runs into a figure as soon as the wood sings
//
//   const g = games(shop, full, sand);
//   g.change(app);  g.step(dt, progress, speed, said);  g.tap(x, z, far);  g.put(shop);  g.loud: how much the wood shakes from it
import { toyFor } from './toys/toy.js';
import { gather, box, ball, lathe, peg, tube, pill, card, cutout, cutting, at, on, spin, scaled, METAL, LAMP, PRINT, THIN, Z } from './solids.js'; // prettier-ignore
import { sin, cos, PI, TAU, mix, max, abs, clip, ease } from './paintbox.js';
import { font } from './faces.js';

const CELL = 1 / 16, // of the sheet of pictures, for one letter
  ROW = 8, // the letters stand in this row of cells, the gates in the next
  STAGE = { x: 0, z: -3.2, w: 15, high: 12.5 }; // where letters fall: an upright room over the sheet
const PEARL = { dye: [0.93, 0.92, 0.88], gloss: 1 },
  EBONY = { dye: [0.16, 0.12, 0.15], gloss: 0.8, grain: 0.3 },
  AMBER = { dye: [1, 0.55, 0.1], gloss: 1, kind: THIN },
  MAPLE = { dye: [0.96, 0.74, 0.42], grain: 0.4, flame: 0.5, gloss: 0.5 };

// a square of the sheet of pictures, as corners for a card
export const cellOf = (column, row, wide = 1, high = 1) => {
  const [a, b] = [column * CELL, row * CELL],
    [c, d] = [a + wide * CELL, b + high * CELL];
  return [a, d, c, d, a, b, c, b];
};

export function* games(shop, full, sand) {
  let app = null,
    toy = null,
    kind = '',
    said = null,
    pouring = 0,
    clock = 0;
  const lumps = new Float32Array(260 * 16),
    // one piece after another, with a breath in between
    make = function* (build) {
      const g = gather();
      build(g);
      yield;
      return yield* shop.build(g);
    };

  /* ---- the pieces ---- */
  // a tile with a letter on it. The tile is 1 by 1, its letter comes from its own square of the sheet
  const tiles = [];
  for (let i = 0; i < 8; i++)
    tiles[i] = yield* make((g) => {
      g.put(box(0.94, 0.94, 0.3, 0.07), at(0, 0, 0), PEARL);
      g.put(box(0.99, 0.99, 0.2, 0.05), at(0, 0, -0.08), EBONY);
      const face = card(0.8, 0.8);
      face.uv = cellOf(i, ROW);
      g.put(face, at(0, 0, 0.156), { dye: [1, 1, 1], kind: PRINT, gloss: 0.8 });
    });
  const hand = yield* make((g) => {
    const L = { dye: [1, 0.86, 0.45], kind: LAMP };
    g.put(pill(0.2, 0.42, 12, 0.24), at(0, 0, 0), L).put(
      pill(0.075, 0.5, 8),
      on(at(0, 0.46, 0), spin(0, 0, 0)),
      L,
    );
    for (const x of [-0.17, 0.15, 0.27]) g.put(pill(0.07, 0.2, 8), at(x, 0.42 - abs(x) * 0.3, 0.04), L);
  });
  const bird = yield* make((g) => {
    g.put(ball(0.5, 18, 12, 1.15), at(0, 0.58, 0), { dye: [0.12, 0.15, 0.24], gloss: 0.8 });
    g.put(ball(0.4, 16, 10, 1.12), at(0, 0.52, 0.16), { dye: [0.98, 0.97, 0.92], gloss: 0.6 });
    for (const s of [-1, 1]) {
      g.put(ball(0.085, 10, 8), at(s * 0.17, 0.86, 0.44), { dye: [0.06, 0.06, 0.1], gloss: 1 });
      g.put(ball(0.2, 12, 8), on(at(s * 0.5, 0.56, 0), spin(0, 0, s * 0.35), scaled(0.35, 1.5, 0.8)), { dye: [0.12, 0.15, 0.24], gloss: 0.8 }); // prettier-ignore
      g.put(ball(0.16, 10, 8), on(at(s * 0.2, 0.02, 0.16), scaled(1, 0.45, 1.5)), { dye: [1, 0.55, 0.1] });
    }
    g.put(ball(0.11, 10, 8), on(at(0, 0.74, 0.56), scaled(1.2, 0.7, 1.4)), {
      dye: [1, 0.55, 0.1],
      gloss: 0.7,
    });
  });
  // somebody turned on the lathe, one high
  const runner = yield* make((g) => {
    g.put(lathe([[0, 0.66], [0.13, 0.64], [0.1, 0.56], [0.2, 0.44], [0.24, 0.26], [0.12, 0.08], [0.17, 0]], full ? 12 : 8), at(0, 0, 0), { dye: [0.72, 0.24, 0.08], gloss: 0.85 }); // prettier-ignore
    g.put(ball(0.19, full ? 12 : 8, 6), at(0, 0.8, 0), { dye: [1, 0.86, 0.6], gloss: 0.7 });
  });
  const coin = yield* make(
    (g) =>
    g.put(peg(0.3, 0.09, 16, 0.02), on(at(0, 0.32, -0.04), spin(PI / 2, 0, 0)), { dye: [1, 0.76, 0.26], kind: METAL, gloss: 0.8 }), // prettier-ignore
  );
  // a gate is the bridge of a violin, one wide, 0.62 high. The number stands where the heart would be
  const gates = [];
  for (let i = 0; i < 4; i++) {
    const g = gather();
    const far = (x, z) => {
      const y = -z,
        a = abs(x),
        half = mix(0.5, 0.44, clip(y / 0.6)) + 0.06 * ease((0.08 - y) / 0.08);
      let d = max(a - half, y - 0.66 + x * x * 0.4, -y);
      d = max(d, -max(a - 0.33 - 0.02 * cos(y * 20), y - 0.36)); // they run through here
      return d;
    };
    const cut = yield* cutting({ x0: -0.6, x1: 0.6, z0: -0.7, z1: 0.02, step: 0.045, far, thick: 0.1 });
    g.put(cut, on(at(0, 0, 0.05), spin(PI / 2, 0, 0)), MAPLE);
    const face = card(0.6, 0.3);
    face.uv = cellOf(i * 2, ROW + 1, 2, 1);
    g.put(face, at(0, 0.49, 0.062), { dye: [1, 1, 1], kind: PRINT, gloss: 0.3 });
    gates[i] = yield* shop.build(g);
  }
  const magnet = yield* make((g) => {
    const arc = Array.from({ length: 21 }, (_, i) => {
      const a = (i / 20) * PI;
      return [0.62 * cos(a), 0.62 * sin(a) + 0.5, 0];
    });
    g.put(tube([[0.62, 0.1, 0], ...arc, [-0.62, 0.1, 0]], 0.24, 10, { up: Z }), at(0, 0, 0), { dye: [0.86, 0.1, 0.07], gloss: 0.8 }); // prettier-ignore
    for (const s of [-1, 1]) g.put(peg(0.25, 0.34, 12, 0.1), at(s * 0.62, -0.2, 0), { dye: [0.85, 0.87, 0.92], kind: METAL, gloss: 0.7 }); // prettier-ignore
  });
  // the ring of the game, inlaid: r is 1
  const ring = yield* make((g) => {
    const round = (r) =>
      Array.from({ length: 72 }, (_, i) => [r * sin((i / 72) * TAU), 0, r * cos((i / 72) * TAU)]);
    g.put(tube(round(1.05), 0.05, 6, { closed: true, flat: 0.5 }), at(0, 0.01, 0), EBONY);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      g.put(box(0.115, 0.03, 0.05, 0.008), on(spin(0, a, 0), at(0, 0.035, 1.05)), i % 2 ? PEARL : { dye: [0.1, 0.5, 0.5], gloss: 0.9 }); // prettier-ignore
    }
  });
  const pearl = yield* make((g) => g.put(ball(1, 20, 14), at(0, 0, 0), PEARL)),
    rosin = yield* make((g) => g.put(ball(1, 6, 3, 1.15), at(0, 0, 0), AMBER)),
    pick = yield* make((g) => {
      // three sides with round corners, the long tip looks to the middle
      const side = (v) => Math.exp(8 * v),
        far = (x, z) => Math.log(side(z - 0.34) + side(0.92 * abs(x) - 0.4 * z - 0.4)) / 8;
      g.put(cutout({ x0: -0.8, x1: 0.8, z0: -0.8, z1: 0.8, step: 0.08, far, thick: 0.16 }), at(0, 0.18, 0), { dye: [0.9, 0.35, 0.08], gloss: 1, kind: THIN }); // prettier-ignore
    });
  // the paper cone that sand runs out of
  const cone = yield* make((g) => {
    g.put(
      lathe(
        [
          [1.9, 3.6],
          [0.14, 0],
        ],
        22,
      ),
      at(0, 0, 0),
      { dye: [0.95, 0.88, 0.72], kind: THIN, gloss: 0 },
    );
    g.put(
      lathe(
        [
          [0.14, 0],
          [1.88, 3.6],
        ],
        22,
      ),
      at(0, 0, 0),
      { dye: [0.95, 0.88, 0.72], kind: THIN, gloss: 0 },
    );
    g.put(
      lathe(
        [
          [0, 3.35],
          [1.7, 3.1],
        ],
        20,
      ),
      at(0, 0, 0),
      { dye: [0.1, 0.16, 0.72], gloss: 0.3 },
    );
  });

  /* ---- where the toy's places are on the sheet ---- */
  const upright = (x, y) => [STAGE.x + (x - 0.5) * STAGE.w, (1 - y) * STAGE.high, STAGE.z];
  const flat = (x, y) => [(x - 0.5) * 15, 0, (y - 0.5) * 15 - 5.2];
  // the road of the crowd: its size tells how far somebody is
  const HIGH = 1 / 14;
  const deep = (far) => mix(3.2, -13, far ** 0.62);
  const road = (x, size) => {
    const far = clip((HIGH / max(1e-3, size) - 1) / 6),
      side = (x - 0.5) / (size / HIGH);
    return [side * 13.5, 0, deep(far), far];
  };
  const small = document.createElement('canvas');
  function letter(text, wide, column, row, ink, high) {
    const n = shop.wide * CELL;
    Object.assign(small, { width: n * wide, height: n });
    const c = small.getContext('2d');
    c.clearRect(0, 0, n * wide, n);
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = font(n * high);
    c.fillText(text, (n * wide) / 2, n * (0.5 + high * 0.34));
    shop.picture(small, column * n, row * n);
  }

  const g = {
    get kind() {
      return kind;
    },
    get app() {
      return app;
    },
    change(next) {
      if (!next) return void ((toy = null), (kind = ''));
      const room = next.motion === 'orbit' || !['pop', 'attract', 'pour'].includes(next.motion) ? [1, 1] : next.motion === 'pop' ? [STAGE.w, STAGE.high] : [1, 1]; // prettier-ignore
      toy = toyFor(next, { room, level: full ? 'full' : 'light', seed: 7, start: 3, gates: ['+10', 'x3'] });
      app = next;
      kind = { pop: 'fall', attract: 'crowd', pour: 'grains' }[next.motion] ?? 'rim';
      if (kind === 'fall')
        toy.letters.slice(0, 8).forEach((t, i) => t && letter(t, 1, i, ROW, '#1a1230', 0.92));
      if (kind === 'crowd') toy.gates.forEach((q, i) => i < 4 && letter(q.text, 2, i * 2, ROW + 1, q.good ? '#1c2f9a' : '#8a1c10', 0.8)); // prettier-ignore
      shop.pictures();
    },
    settle() {
      toy?.settle();
    },
    // what the wood has to do for it: 0 it is quiet, 1 it sings
    loud: 0,
    pour: null,
    step(dt, progress, speed, hear) {
      if (!toy) return;
      clock += dt;
      said = hear;
      toy.go(progress, speed);
      toy.step(dt);
      if (kind === 'grains') {
        // pour, wait a moment, sing, look at it, pour again. Whoever scrolls or taps is quicker
        pouring += dt;
        const t = pouring % 11;
        g.loud = t > 4.6 && t < 7.4 ? 1 : 0;
        g.pour = t < 3.9 ? [2.4 * sin(clock * 0.9), -4 + 1.2 * cos(clock * 0.7)] : null;
        if (g.pour) sand.pour(...g.pour, Math.round((full ? 5200 : 2300) * dt));
        for (const e of toy.events) if (e.what === 'pour' && g.pour) said('pour', e.power);
        return;
      }
      g.pour = null;
      g.loud = 0;
      for (const e of toy.events) {
        const p = kind === 'fall' ? upright(e.x, 1) : kind === 'crowd' ? [0, 0, -2] : flat(e.x, e.y);
        const power = { land: 0.55, pop: e.power > 1 ? 2 : 1, gate: 0.7, fling: 1.3, bounce: 0.35, shatter: 0.8 }[e.what] ?? 0; // prettier-ignore
        if (power) sand.knock(p[0], p[2], power);
        said(e.what, e.power);
      }
    },
    // a tap at this place of the sheet
    tap(x, z) {
      if (!toy) return;
      if (kind === 'grains') {
        pouring = pouring % 11 < 4.4 ? 4.6 : 0;
        toy.tap(0.5, 0.5);
      } else if (kind === 'rim') toy.tap(clip(x / 15 + 0.5), clip((z + 5.2) / 15 + 0.5));
      else toy.tap(clip(x / STAGE.w + 0.5), 0.6);
    },
    put() {
      if (!toy) return;
      const b = toy.bodies;
      if (kind === 'fall') {
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]],
            p = upright(x, y),
            S = size * STAGE.high;
          if (what < 8)
            shop.put(tiles[what], on(at(p[0], p[1], p[2], S), spin(-0.1, 0, a)), { glow: life * 0.5 });
          else if (what === 8)
            shop.put(hand, on(at(p[0], p[1] - S * 0.2, p[2] + 1.6, S * 1.1), spin(0, 0, a + 0.3)), { left: life, dim: false }); // prettier-ignore
          else shop.put(bird, on(at(p[0], p[1] - S * 0.5, p[2], S), spin(0, 0.3 * sin(clock * 2), a)));
        }
      } else if (kind === 'crowd') {
        let n = 0;
        // the bridges stand still, and the crowd comes to them
        toy.gates.forEach((q, i) => {
          if (i < 4) shop.put(gates[i], at(q.side * 3.6, 0, deep(q.far), 6.4), { glow: q.lit * 0.5 });
        });
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4]],
            [px, , pz, far] = road(x, size);
          if (what === 2) continue;
          // how far over the road he is: the toy says where he is seen, the road where he would stand
          const feet = toy.at((x - 0.5) / (size / HIGH) / 0.5, far)[1],
            up = max(0, ((feet - y) / max(1e-3, size)) * 1.7);
          const m = on(at(px, up + (what ? 0.2 : abs(sin(clock * 9 + i)) * 0.25), pz, what ? 1.5 : 1.9), what ? spin(0, a, 0) : spin(0, 0, a)); // prettier-ignore
          if (what === 0 && n < 256) {
            lumps.set(m, n * 16);
            lumps.set([1, 0, 0, 0], n * 16 + 12);
            n++;
          } else if (what === 1) shop.put(coin, m);
        }
        shop.crowd(runner, lumps, n);
        if (toy.force) shop.put(magnet, on(at((toy.force.x - 0.5) * 13.5, 8.6 + 0.2 * sin(clock * 6), -3.5, 2.3), spin(0, 0, PI))); // prettier-ignore
      } else if (kind === 'rim') {
        const { ring: r, paddle } = toy,
          mid = flat(r.x, r.y),
          R = r.r * 15;
        shop.put(ring, at(mid[0], 0.02, mid[2], R));
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]],
            p = flat(x, y),
            S = size * 15;
          if (what === 0) shop.put(pearl, on(at(p[0], S * 0.62, p[2], S * 0.62)), { glow: 0.15 });
          else if (what === 1) shop.put(pearl, at(p[0], S * 0.4, p[2], S * 0.4 * life), { left: 0.5 * life, dim: false });
          else if (what === 3) shop.put(rosin, on(at(p[0], S * 0.6, p[2], S * 0.72), spin(0.3, i, life < 0.75 ? 0.35 : 0)), { glow: 0.25 + (toy.flash ?? 0) }); // prettier-ignore
          else if (what === 4) shop.put(rosin, on(at(p[0], 0.4 + 3.2 * sin(PI * life), p[2], S * 0.6), spin(a * 3, a, 0)), { glow: 0.3 }); // prettier-ignore
        }
        const A = paddle.angle;
        shop.put(pick, on(at(mid[0] + cos(A) * R * 0.98, 0.05, mid[2] + sin(A) * R * 0.98, R * paddle.half * 1.5), spin(0, PI / 2 - A + PI, 0))); // prettier-ignore
      } else if (g.pour) {
        const [x, z] = g.pour;
        shop.put(cone, on(at(x - 0.35, 8.4, z), spin(0, 0, -0.5 + 0.06 * sin(clock * 9))), { dim: true });
      }
    },
  };
  return g;
}
