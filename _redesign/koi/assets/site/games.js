/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played on the water beside the raft. toys/ knows the rules, here they get something to stand on.
//   letters   wooden blocks fall in, bob up and spell. When the word goes off the river goes up with it
//   a crowd   ducklings swim through little gates, and a magnet lifts them all out of the water
//   a ball    a pearl in a ring of rope, a lily leaf that is always there in time, and lotus buds
//   sand      runs into a frame of lacquer that stands in the river, and lies there in layers
//
//   const g = yield* games(shop, full);
//   g.room(box);  g.change(app);  g.step(dt, progress, speed);  g.tap(x, z);  g.put(shop);  g.said: what has just happened
import { toyFor } from './toys/toy.js';
import { gather, box, ball, lathe, peg, tube, pill, card, bent, at, on, spin, scaled, METAL, LAMP, PRINT, THIN, WOOD, LACQUER, CLOTH, X, Z } from './solids.js'; // prettier-ignore
import { sin, cos, PI, TAU, mix, max, min, abs, clip } from './paintbox.js';
import { font } from './faces.js';

const CELL = 1 / 8; // of the sheet of pictures, for one letter
const LEAN = -0.42; // things that stand lean back, so that whoever looks down sees their faces
const PALE = { dye: [0.93, 0.78, 0.55], grain: 0.55, gloss: 0.3, kind: WOOD, along: X },
  RED = { dye: [0.86, 0.16, 0.09], gloss: 0.8, kind: LACQUER },
  BLACK = { dye: [0.13, 0.1, 0.11], gloss: 0.85, kind: LACQUER },
  GOLD = { dye: [0.98, 0.74, 0.3], gloss: 0.8, kind: METAL },
  PEARL = { dye: [0.96, 0.95, 0.93], gloss: 1, kind: LACQUER };
const SANDS = [[0.96, 0.42, 0.2], [0.98, 0.78, 0.36], [0.2, 0.56, 0.62], [0.95, 0.92, 0.84], [0.5, 0.2, 0.36]]; // prettier-ignore

const cellOf = (column, row, wide = 1, high = 1) => {
  const [a, b, c, d] = [column * CELL, row * CELL, (column + wide) * CELL, (row + high) * CELL];
  return [a, d, c, d, a, b, c, b];
};

export function* games(shop, full) {
  let app = null,
    toy = null,
    kind = '',
    clock = 0,
    place = { x0: -3, x1: 3, z0: -4, z1: 3 };
  const make = function* (build) {
    const g = gather();
    build(g);
    yield;
    return yield* shop.build(g);
  };
  const blocks = [];
  for (let i = 0; i < 8; i++)
    blocks[i] = yield* make((g) => {
      g.put(box(0.95, 0.95, 0.5, 0.08), at(0, 0, 0), { ...PALE, from: [i, i * 3, 1] });
      g.put(box(0.99, 0.99, 0.1, 0.03), at(0, 0, -0.18), RED);
      const face = card(0.86, 0.86);
      face.uv = cellOf(i, 0);
      g.put(face, at(0, 0, 0.256), { dye: [1, 1, 1], kind: PRINT, gloss: 0.3 });
    });
  const hand = yield* make((g) => {
    const L = { dye: [1, 0.86, 0.45], kind: LAMP };
    g.put(pill(0.2, 0.42, 12, 0.24), at(0, 0, 0), L).put(pill(0.075, 0.5, 8), at(0, 0.46, 0), L);
    for (const x of [-0.17, 0.15, 0.27]) g.put(pill(0.07, 0.2, 8), at(x, 0.42 - abs(x) * 0.3, 0.04), L);
  });
  const guest = yield* make((g) => {
    const dark = { dye: [0.14, 0.17, 0.27], gloss: 0.8, kind: LACQUER },
      beak = { dye: [1, 0.55, 0.1], gloss: 0.7, kind: LACQUER };
    g.put(ball(0.5, 18, 12, 1.15), at(0, 0.58, 0), dark);
    g.put(ball(0.4, 16, 10, 1.12), at(0, 0.52, 0.16), { dye: [0.98, 0.97, 0.92], gloss: 0.6, kind: LACQUER });
    for (const s of [-1, 1]) {
      g.put(ball(0.085, 10, 8), at(s * 0.17, 0.86, 0.44), { ...dark, dye: [0.06, 0.06, 0.1], gloss: 1 });
      g.put(ball(0.2, 12, 8), on(at(s * 0.5, 0.56, 0), spin(0, 0, s * 0.35), scaled(0.35, 1.5, 0.8)), dark);
      g.put(ball(0.16, 10, 8), on(at(s * 0.2, 0.02, 0.16), scaled(1, 0.45, 1.5)), beak);
    }
    g.put(ball(0.11, 10, 8), on(at(0, 0.74, 0.56), scaled(1.2, 0.7, 1.4)), beak);
  });
  const duck = yield* make((g) => {
    const n = full ? 12 : 8,
      down = { dye: [1, 0.83, 0.24], gloss: 0.15, kind: CLOTH };
    g.put(
      bent(ball(1, n, n - 2), (x, y, z) => [x * 0.3, y * 0.23 + 0.12 * max(0, -z) ** 2, z * 0.42]),
      at(0, 0.14, -0.05),
      down,
    );
    g.put(ball(0.22, n, n - 3), at(0, 0.47, 0.2), down);
    g.put(ball(0.09, 6, 5), on(at(0, 0.44, 0.42), scaled(1.1, 0.5, 1.1)), { dye: [1, 0.45, 0.08], gloss: 0.5, kind: LACQUER }); // prettier-ignore
    for (const s of [-1, 1]) g.put(ball(0.04, 5, 4), at(s * 0.11, 0.54, 0.38), BLACK);
  });
  const coin = yield* make((g) =>
    g.put(peg(0.3, 0.09, 16, 0.02), on(at(0, 0.32, -0.04), spin(PI / 2, 0, 0)), GOLD),
  );
  // a gate as they stand in the water before a shrine, one wide
  const gates = [];
  for (let i = 0; i < 4; i++)
    gates[i] = yield* make((g) => {
      for (const s of [-1, 1])
        g.put(peg(0.05, 0.95, 10, 0.05, 0.043), on(at(s * 0.4, -0.2, 0), spin(0, 0, s * 0.05)), RED);
      const bow = Array.from({ length: 13 }, (_, k) => [
        -0.62 + (k * 1.24) / 12,
        0.76 + 0.07 * ((k - 6) / 6) ** 2,
        0,
      ]);
      g.put(tube(bow, 0.06, 8, { flat: 0.8 }), at(0, 0, 0), BLACK);
      g.put(
        tube(
          bow.map(([x, y]) => [x * 0.94, y - 0.08, 0]),
          0.045,
          8,
        ),
        at(0, 0, 0),
        RED,
      );
      g.put(box(0.6, 0.27, 0.06, 0.02), at(0, 0.5, 0), PALE);
      const face = card(0.56, 0.28);
      face.uv = cellOf(i * 2, 1, 2, 1);
      g.put(face, at(0, 0.5, 0.034), { dye: [1, 1, 1], kind: PRINT, gloss: 0.3 });
    });
  const magnet = yield* make((g) => {
    const arc = Array.from({ length: 21 }, (_, i) => [
      0.62 * cos((i / 20) * PI),
      0.62 * sin((i / 20) * PI) + 0.5,
      0,
    ]);
    g.put(tube([[0.62, 0.1, 0], ...arc, [-0.62, 0.1, 0]], 0.24, 10, { up: Z }), at(0, 0, 0), RED);
    for (const s of [-1, 1]) g.put(peg(0.25, 0.34, 12, 0.1), at(s * 0.62, -0.2, 0), { dye: [0.85, 0.87, 0.92], kind: METAL, gloss: 0.7 }); // prettier-ignore
  });
  const ring = yield* make((g) => {
    // two strands of rope, and floats of cork
    for (const o of [0, PI]) {
      const n = full ? 220 : 140;
      const p = Array.from({ length: n }, (_, i) => {
        const t = (i / n) * TAU,
          w = t * 34 + o;
        return [(1.05 + 0.022 * cos(w)) * sin(t), 0.03 + 0.022 * sin(w), (1.05 + 0.022 * cos(w)) * cos(t)];
      });
      g.put(tube(p, 0.024, 5, { closed: true }), at(0, 0, 0), { dye: [0.86, 0.7, 0.45], kind: CLOTH });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2;
      g.put(ball(0.09, 12, 8), at(1.05 * sin(a), 0.05, 1.05 * cos(a)), i % 2 ? RED : PEARL);
    }
  });
  const pearl = yield* make((g) => g.put(ball(1, 22, 14), at(0, 0, 0), PEARL)),
    bud = yield* make((g) => {
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU;
        g.put(bent(ball(1, 8, 6), (x, y, z) => [x * 0.42, y * 0.85 + 0.62, z * 0.16 + 0.34 - 0.34 * (y * 0.5 + 0.5) ** 2]), spin(0, a, 0), { dye: k % 2 ? [0.97, 0.62, 0.7] : [0.98, 0.78, 0.82], kind: THIN, gloss: 0.3 }); // prettier-ignore
      }
      g.put(ball(0.5, 10, 6, 0.4), at(0, 0.06, 0), { dye: [0.25, 0.42, 0.16], kind: THIN });
    }),
    leaf = yield* make((g) => {
      // the leaf stands up against the ball, bent like a hand
      const p = [],
        n = [],
        f = [],
        A = 12,
        B = 5;
      for (let j = 0; j <= B; j++)
        for (let i = 0; i <= A; i++) {
          const t = (i / A) * 2 - 1,
            v = j / B,
            a = t * 0.8,
            r = 1 + 0.1 * v * v;
          p.push(r * sin(a), v * 0.42 * (1 - 0.35 * t * t), 1 - r * cos(a));
          n.push(-sin(a), 0.25, cos(a));
        }
      for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; f.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); } // prettier-ignore
      g.put({ p, n, f }, at(0, 0, 0), { dye: [0.36, 0.62, 0.22], kind: THIN, gloss: 0.6 });
    }),
    shard = yield* make((g) => g.put(bent(ball(1, 8, 5), (x, y, z) => [x * 0.6, y * 0.1 + 0.2 * x * x, z]), at(0, 0, 0), { dye: [0.98, 0.72, 0.78], kind: THIN })); // prettier-ignore
  const grains = [];
  for (const dye of SANDS) grains.push(yield* make((g) => g.put(ball(0.62, 6, 4), at(0, 0, 0), { dye, gloss: 0.3, kind: CLOTH }))); // prettier-ignore
  const frame = yield* make((g) => {
      // one wide and one high. It is stretched to the room, and its bars are thin enough for that
      for (const s of [-1, 1]) g.put(box(0.05, 1.05, 0.13, 0.012), at(s * 0.52, 0.5, 0), BLACK);
      g.put(box(1.09, 0.05, 0.13, 0.012), at(0, -0.022, 0), BLACK);
      for (const s of [-1, 1])
        for (const y of [-0.02, 1.02]) g.put(box(0.066, 0.066, 0.145, 0.012), at(s * 0.52, y, 0), GOLD);
    }),
    back = yield* make((g) =>
      g.put(box(1.0, 1.0, 0.02, 0), at(0, 0.5, -0.06), { dye: [0.16, 0.26, 0.3], kind: LACQUER, gloss: 0.7 }),
    ),
    gourd = yield* make((g) => {
      g.put(lathe([[0.1, 0], [0.13, 0.35], [0.36, 0.8], [0.3, 1.2], [0.5, 1.6], [0.56, 2], [0.36, 2.4], [0, 2.5]].reverse(), 18), at(0, 0, 0), { dye: [0.86, 0.5, 0.2], kind: LACQUER, gloss: 0.7 }); // prettier-ignore
      g.put(tube(Array.from({ length: 16 }, (_, i) => [0.33 * sin((i / 16) * TAU), 1.18, 0.33 * cos((i / 16) * TAU)]), 0.05, 6, { closed: true }), at(0, 0, 0), RED); // prettier-ignore
    });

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
  /* ---- where the toy's places are on the river ---- */
  const wide = () => place.x1 - place.x0,
    long = () => place.z1 - place.z0,
    midX = () => (place.x0 + place.x1) / 2;
  const stage = () => ({ w: wide(), high: min(wide() * 0.86, long() * 1.05), z: place.z1 - 0.5 });
  const upright = (x, y) => {
    const { w, high, z } = stage(),
      h = (1 - y) * high;
    return [midX() + (x - 0.5) * w, h * cos(LEAN), z + h * sin(LEAN)];
  };
  const HIGH = 1 / 14,
    deep = (far) => mix(place.z1 - 0.2, place.z0 - 1.5, far ** 0.62),
    round = () => min(wide(), long()) * 0.98,
    flat = (x, y) => [midX() + (x - 0.5) * round(), 0, (place.z0 + place.z1) / 2 + (y - 0.5) * round()];
  const crowds = grains.map(() => new Float32Array((full ? 2600 : 1500) * 16)),
    ducks = new Float32Array(260 * 16);

  const g = {
    said: [],
    get kind() {
      return kind;
    },
    room(box) {
      place = box;
      if (toy) toy.fit(kind === 'fall' || kind === 'grains' ? [stage().w, stage().high] : [1, 1]);
    },
    change(next) {
      if (!next) return void ((toy = null), (kind = ''));
      const up = next.motion === 'pop' || next.motion === 'pour',
        { w, high } = stage();
      toy = toyFor(next, { room: up ? [w, high] : [1, 1], level: full ? 'full' : 'light', seed: 7, start: 3, gates: ['+10', 'x3'], cells: full ? 4200 : 2300 }); // prettier-ignore
      app = next;
      kind = { pop: 'fall', attract: 'crowd', pour: 'grains' }[next.motion] ?? 'rim';
      if (kind === 'fall')
        toy.letters.slice(0, 8).forEach((t, i) => t && letter(t, 1, i, 0, '#7c1408', 0.92));
      if (kind === 'crowd') toy.gates.forEach((q, i) => i < 4 && letter(q.text, 2, i * 2, 1, q.good ? '#0d4a56' : '#9a1c0c', 0.82)); // prettier-ignore
      shop.pictures();
    },
    settle: () => toy?.settle(),
    step(dt, progress, speed) {
      g.said.length = 0;
      if (!toy) return;
      clock += dt;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) {
        const p =
          kind === 'fall' || kind === 'grains'
            ? upright(e.x, 1)
            : kind === 'crowd'
              ? [midX(), 0, place.z1 - 1.2]
              : flat(e.x, e.y);
        g.said.push({ what: e.what, power: e.power, x: p[0], z: p[2] });
      }
    },
    tap(x, z) {
      if (!toy) return;
      const a = clip((x - midX()) / wide() + 0.5);
      if (kind === 'rim')
        toy.tap(clip((x - midX()) / round() + 0.5), clip((z - (place.z0 + place.z1) / 2) / round() + 0.5));
      else if (kind === 'grains') toy.tap(a, 0.1);
      else toy.tap(a, 0.6);
    },
    put() {
      if (!toy) return;
      const b = toy.bodies;
      if (kind === 'fall') {
        const { high } = stage();
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]],
            p = upright(x, y),
            S = size * high;
          // what lies on the water rocks a little
          const bob = clip((y - 0.6) * 4) * sin(clock * 1.7 + x * 7);
          if (what < 8)
            shop.put(blocks[what], on(at(p[0], p[1] - 0.16 * S + 0.04 * bob, p[2], S), spin(LEAN - 0.05 + 0.05 * bob, 0, a + 0.03 * bob)), { glow: life * 0.22 }); // prettier-ignore
          else if (what === 8)
            shop.put(hand, on(at(p[0], p[1] - S * 0.2, p[2] + 0.5, S * 1.1), spin(LEAN, 0, a + 0.3)), { left: life, dim: false }); // prettier-ignore
          else
            shop.put(guest, on(at(p[0], p[1] - S * 0.5, p[2], S), spin(LEAN * 0.6, 0.3 * sin(clock * 2), a)));
        }
      } else if (kind === 'crowd') {
        let n = 0;
        const k = wide() * 0.9;
        toy.gates.forEach((q, i) => {
          if (i < 4) shop.put(gates[i], on(at(midX() + q.side * k * 0.25, 0, deep(q.far), k * 0.44), spin(-0.16, 0, 0)), { glow: q.lit * 0.4 }); // prettier-ignore
        });
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4]],
            far = clip((HIGH / max(1e-3, size) - 1) / 6),
            side = (x - 0.5) / (size / HIGH);
          if (what === 2) continue;
          const feet = toy.at(side / 0.5, far)[1],
            up = max(0, ((feet - y) / max(1e-3, size)) * 0.62);
          const wave = 0.03 * sin(clock * 5 + i);
          const m = on(at(midX() + side * k, up + wave - 0.03, deep(far), what ? 0.6 : 0.66), what ? spin(0, a, 0) : spin(up * 0.6, sin(clock * 7 + i) * 0.16, a)); // prettier-ignore
          if (what === 0 && n < 256) {
            ducks.set(m, n * 16);
            ducks.set([1, 0, 0, 0], n++ * 16 + 12);
          } else if (what === 1) shop.put(coin, m);
        }
        shop.crowd(duck, ducks, n);
        if (toy.force) shop.put(magnet, on(at(midX() + (toy.force.x - 0.5) * k, 3.4 + 0.1 * sin(clock * 6), place.z1 - 1.6, 0.95), spin(LEAN, 0, PI))); // prettier-ignore
      } else if (kind === 'rim') {
        const { ring: r, paddle } = toy,
          mid = flat(r.x, r.y),
          R = r.r * round();
        shop.put(ring, at(mid[0], 0, mid[2], R));
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]],
            p = flat(x, y),
            S = size * round();
          if (what === 0) shop.put(pearl, at(p[0], S * 0.45, p[2], S * 0.62), { glow: 0.12 });
          else if (what === 1)
            shop.put(pearl, at(p[0], S * 0.2, p[2], S * 0.4 * life), { left: 0.5 * life, dim: false });
          else if (what === 3)
            shop.put(bud, on(at(p[0], -0.02, p[2], S * 0.95), spin(0.16 * sin(clock + i), i, life < 0.75 ? 0.4 : 0)), { glow: 0.06 + (toy.flash ?? 0) * 0.5 }); // prettier-ignore
          else if (what === 4)
            shop.put(shard, on(at(p[0], 0.05 + 1.0 * sin(PI * life), p[2], S * 0.7), spin(a * 3, a, 0)));
        }
        const A = paddle.angle;
        shop.put(leaf, on(at(mid[0] + cos(A) * R * 1.03, -0.02, mid[2] + sin(A) * R * 1.03, R * paddle.half * 1.35), spin(0, -PI / 2 - A, 0))); // prettier-ignore
      } else if (kind === 'grains') {
        const { w, high, z } = stage(),
          { cols, rows, field } = toy,
          tilt = on(at(midX(), 0.1, z), spin(LEAN, 0, -(toy.lean ?? 0) * 0.4)),
          each = high / rows,
          n = grains.map(() => 0);
        shop.put(back, on(tilt, scaled(w, high, 1)));
        shop.put(frame, on(tilt, scaled(w, high, 1.6)));
        const [ux, uy, uz, vx, vy, vz] = [tilt[0], tilt[4], tilt[8], tilt[1], tilt[5], tilt[9]];
        const grain = (x, y, colour, size) => {
          const k = (colour - 1) % grains.length,
            o = crowds[k];
          if ((n[k] + 1) * 16 > o.length) return;
          const q = n[k]++ * 16;
          o.fill(0, q, q + 16);
          o[q] = o[q + 5] = o[q + 10] = size;
          o[q + 3] = tilt[3] + ux * x + vx * y;
          o[q + 7] = tilt[7] + uy * x + vy * y + 0.05;
          o[q + 11] = tilt[11] + uz * x + vz * y + 0.03;
          o[q + 12] = 1;
        };
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const what = field[r * cols + c];
            if (what && what <= toy.colours) grain(((c + 0.5) / cols - 0.5) * w, (1 - (r + 0.5) / rows) * high, what, each * 1.05); // prettier-ignore
          }
        for (let i = 0; i < b.length; i += 8)
          grain((b[i] - 0.5) * w, (1 - b[i + 1]) * high, max(1, b[i + 4]), each * 1.1);
        n.forEach((many, k) => shop.crowd(grains[k], crowds[k], many));
        shop.put(gourd, on(tilt, at(0.02 * sin(clock * 9), high * 1.0 + 0.1, 0.1, w * 0.17), spin(0, 0, 0.2 + 0.05 * sin(clock * 7)))); // prettier-ignore
      }
    },
    get app() {
      return app;
    },
  };
  return g;
}
