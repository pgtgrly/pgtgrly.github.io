/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two cars. Half of the name is the front of each: letters of enamel as high as a man, on the wall of an open balcony.
// Under it is the tank for the water that pulls the other car up. A car has two cabins on one frame. The cabins stay level
// and the frame lies on the slope, so on the steep piece at the top the second cabin climbs above the first.
import { Build } from './build.js';
import { glyph } from './letters.js';
import { INSIDE } from './skins.js';
import { along, beside } from './rail.js';
import { rows } from './solid.js';
import { PI, abs, atan2, cos, hypot, max, sin } from './paintbox.js';

export const RED = 0xe04326,
  DEEP = 0x9d2415,
  CREAM = 0xfff0c9,
  FLANK = 0x7a2f1a, // the sides of the letters, or from the side the name would run together
  BRASS = 0xf0b04a,
  IRON = 0x2b3f4c,
  TEAL = 0x2f7f86;
export const FLOOR = 2.25, // the balcony, in metres over the rail
  WALL = 4.62, // the top of its front
  ROOF = 7.0;
const APART = 3.5, // from one cabin to the other, along the rope
  LETTER = 2.12,
  GAP = 0.12;
export const FUNNEL = 0.95, // metres from the side of a car
  SPOUT = 6.1;

const arch = (w, h, n = 10) => {
  const top = [];
  for (let i = 0; i <= n; i++) top.push([(w / 2) * cos((i / n) * PI), h * sin((i / n) * PI)]);
  return top;
};
function roof(b, w, y, z0, z1, snow) {
  b.ink(CREAM, { gloss: 0.3 });
  b.cut([[[-w / 2, -0.22], [w / 2, -0.22], ...arch(w, 0.75)]], 0, y, z0, z1, 1, 0.05);
  b.ink(DEEP, { gloss: 0.6 });
  b.box(0, y - 0.16, z1 + 0.02, w + 0.06, 0.2, 0.1, { cut: 0.03 });
  if (!snow) return;
  b.ink(0xffffff);
  b.cut(
    [
      [
        [-w * 0.44, 0.24],
        [w * 0.4, 0.3],
        ...arch(w * 0.86, 1.02, 8).map(([x, h], i) => [x, Math.max(0.36, h + (i % 2) * 0.05)]),
      ],
    ],
    0,
    y,
    z0 + 0.1,
    z1 - 0.24,
    1,
    0.14,
  );
}
// a round lamp that looks down the line
function lamp(b, x, y, z, r) {
  b.ink(BRASS, { gloss: 0.9 }).lathe(
    [x, y, z],
    [0, 0, 1],
    [
      [0, -0.2],
      [r * 0.7, -0.16],
      [r, 0.02],
      [r * 1.1, 0.1],
      [r * 0.94, 0.14],
    ],
    14,
  );
  b.ink(0xfff3c4, { glow: 1 }).lathe(
    [x, y, z],
    [0, 0, 1],
    [
      [r * 0.96, 0.09],
      [r * 0.7, 0.17],
      [0, 0.22],
    ],
    14,
  );
}

// how wide a word is when its letters are 1 high
const wide = (word) => [...word].reduce((s, c, i) => s + glyph(c).wide + (i ? GAP / LETTER : 0), 0);

export function* build(gl, words, now) {
  const full = now === 'full';
  // each letter is looked up once and then known. One at a time, so that the page can answer in between
  for (const c of new Set(words.join(''))) {
    glyph(c);
    yield;
  }
  // PRANAV and GARG have the same size of letter, as large as the longer one allows
  const size = Math.min(LETTER, 6.55 / Math.max(...words.map(wide)));
  const cars = [];
  for (const [side, word] of words.entries()) {
    const W = Math.max(3.4, wide(word) * size + 0.62),
      out = side ? 1 : -1;
    const front = new Build();
    // the tank with its hoops, and the glass that shows how full it is
    front.ink(TEAL, { gloss: 0.8 }).lathe(
      [-W / 2 + 0.2, 1.22, 0.42],
      [1, 0, 0],
      [
        [0, 0],
        [0.46, 0.05],
        [0.72, 0.22],
        [0.72, W - 0.62],
        [0.46, W - 0.45],
        [0, W - 0.4],
      ],
      full ? 22 : 14,
    );
    front.ink(BRASS, { gloss: 0.9 });
    for (let i = 0; i < 4; i++)
      front.lathe(
        [-W / 2 + 0.72 + ((W - 1.5) * i) / 3, 1.22, 0.42],
        [1, 0, 0],
        [
          [0.7, -0.05],
          [0.77, -0.05],
          [0.77, 0.05],
          [0.7, 0.05],
        ],
        full ? 22 : 14,
      );
    yield;
    // floor and front wall
    front.ink(IRON, { gloss: 0.3 }).box(0, FLOOR - 0.12, 0, W + 0.1, 0.24, 2.7, { cut: 0.05 });
    front.ink(RED, { gloss: 0.75 }).box(0, (FLOOR + WALL) / 2, 1.3, W, WALL - FLOOR, 0.16, { cut: 0.06 });
    front.ink(DEEP, { gloss: 0.5 });
    for (const s of [-1, 1]) {
      front.box(0, s > 0 ? WALL - 0.1 : FLOOR + 0.1, 1.4, W - 0.16, 0.07, 0.05);
      front.box(s * (W / 2 - 0.1), (FLOOR + WALL) / 2, 1.4, 0.07, WALL - FLOOR - 0.2, 0.05);
    }
    front.ink(RED, { gloss: 0.75 });
    for (const s of [-1, 1])
      front.box(s * (W / 2 - 0.08), (FLOOR + WALL) / 2, 0.02, 0.16, WALL - FLOOR, 2.5, { cut: 0.05 });
    front.ink(BRASS, { gloss: 1 });
    front.rod([-W / 2 - 0.04, WALL + 0.1, 1.3], [W / 2 + 0.04, WALL + 0.1, 1.3], 0.085, 8);
    for (const s of [-1, 1])
      front.rod([s * (W / 2 - 0.02), WALL + 0.1, 1.3], [s * (W / 2 - 0.02), WALL + 0.1, -1.2], 0.07, 6);
    yield;
    // the letters
    const name = function* (b) {
      let x = -(W - 0.62) / 2;
      for (const c of word) {
        const g = glyph(c);
        b.ink(CREAM, { gloss: 0.85, glow: 0.42 });
        b.cut(g.loops, x, (FLOOR + WALL) / 2 - size / 2, 1.36, 1.66, size, 0.045, FLANK);
        x += g.wide * size + GAP;
        yield;
      }
    };
    yield* name(front);
    // the balcony is open, so that everybody can be seen. Behind them is only a low wall
    front
      .ink(0x1d5560, { gloss: 0.4 })
      .box(0, (FLOOR + WALL) / 2 - 0.35, -1.2, W - 0.1, WALL - FLOOR - 0.7, 0.16, { cut: 0.04 });
    // a row of lit windows, `y0` to `y1`
    const windows = (b, z, y0, y1, lit) => {
      const n = Math.max(2, Math.round(W / 1.9)),
        step = (W - 0.5) / n;
      for (let i = 0; i < n; i++) {
        const q = -(W - 0.5) / 2 + step * (i + 0.5);
        b.ink(0xffffff, { skin: INSIDE, glow: lit });
        b.quad(
          [q - step / 2 + 0.1, y0, z],
          [q + step / 2 - 0.1, y0, z],
          [q + step / 2 - 0.1, y1, z],
          [q - step / 2 + 0.1, y1, z],
          [0.02, 0.02, 0.98, 0.98],
        );
        b.ink(CREAM, { gloss: 0.4 });
        for (const s of [-1, 1])
          b.box(q + s * (step / 2 - 0.05), (y0 + y1) / 2, z + 0.03, 0.12, y1 - y0 + 0.12, 0.1);
        for (const y of [y0, y1]) b.box(q, y, z + 0.03, step, 0.12, 0.12);
      }
    };
    for (const s of [-1, 1]) lamp(front, s * (W / 2 - 0.62), 1.28, 1.24, 0.4);
    front.ink(IRON, { gloss: 0.6 }).box(0, 0.42, 1.0, W * 0.72, 0.2, 0.24, { cut: 0.05 });
    // on each side the sign of the line: its great wheel
    const sign = (b, x, y, z, r) => {
      for (const s of [-1, 1]) {
        const o = [s * x, y, z],
          f = [s, 0, 0];
        b.ink(CREAM, { gloss: 0.7, glow: 0.3 }).lathe(
          o,
          f,
          [
            [r * 0.8, 0],
            [r * 0.8, 0.08],
            [r, 0.08],
            [r, 0],
          ],
          20,
        );
        b.lathe(
          o,
          f,
          [
            [0, 0.09],
            [r * 0.24, 0.08],
            [r * 0.24, 0],
          ],
          10,
        );
        for (let i = 0; i < 6; i++) {
          const w = (i / 6) * PI * 2;
          b.rod(
            [o[0] + s * 0.03, y, z],
            [o[0] + s * 0.03, y + r * 0.85 * sin(w), z + r * 0.85 * cos(w)],
            r * 0.07,
            4,
          );
        }
      }
    };
    sign(front, W / 2 + 0.01, (FLOOR + WALL) / 2, 0.05, 0.86);
    // the glass stands at the outer end
    const gx = out * (W / 2 + 0.24);
    front.ink(BRASS, { gloss: 1 });
    front.lathe(
      [gx, 1.0, 1.24],
      [0, 1, 0],
      [
        [0, 0],
        [0.22, 0.02],
        [0.22, 0.16],
        [0, 0.18],
      ],
      10,
    );
    front.lathe(
      [gx, 4.72, 1.24],
      [0, 1, 0],
      [
        [0, 0],
        [0.22, 0.02],
        [0.22, 0.14],
        [0.1, 0.26],
        [0, 0.4],
      ],
      10,
    );
    front.rod([gx, 1.1, 1.24], [gx - out * 0.7, 1.1, 0.6], 0.08, 6);
    front.ink(0x16323d, { gloss: 1 }).rod([gx, 1.1, 1.18], [gx, 4.74, 1.18], 0.13, 8);
    // and a funnel beside it, for the water
    const fx = out * (W / 2 + FUNNEL);
    front.lathe(
      [fx, 1.9, 0.6],
      [0, 1, 0],
      [
        [0.12, -0.7],
        [0.12, 0],
        [0.62, 0.66],
        [0.68, 0.7],
        [0.6, 0.7],
        [0.1, 0.06],
      ],
      14,
    );
    front.rod([fx, 1.22, 0.6], [fx - out * 1.2, 1.22, 0.5], 0.12, 7);
    yield;

    const back = new Build();
    back.ink(IRON, { gloss: 0.3 }).box(0, FLOOR - 0.12, 0, W, 0.24, 2.6, { cut: 0.05 });
    back.ink(0x1d5560, { gloss: 0.5 }).box(0, (FLOOR + ROOF) / 2, 1.1, W - 0.1, ROOF - FLOOR, 0.2);
    windows(back, 1.22, FLOOR + 0.9, ROOF - 0.3, 0.9);
    // its other end looks up the mountain, and has the name as well
    back.ink(RED, { gloss: 0.75 }).box(0, FLOOR + 1.2, -0.1, W, 2.4, 2.4, { cut: 0.06 });
    const other = { o: [0, 0, 0], x: [-1, 0, 0], y: [0, 1, 0], z: [0, 0, -1] };
    const was = back.frame;
    back.frame = other;
    back.ink(DEEP, { gloss: 0.5 }).box(0, FLOOR + 3.5, 1.1, W - 0.1, ROOF - FLOOR - 2.2, 0.2);
    windows(back, 1.22, WALL + 0.3, ROOF - 0.3, 0.9);
    yield* name(back);
    for (const s of [-1, 1]) lamp(back, s * (W / 2 - 0.62), 1.5, 1.24, 0.34);
    back.frame = was;
    sign(back, W / 2 + 0.01, FLOOR + 1.2, -0.1, 0.86);
    // its two sides
    for (const s of [-1, 1]) {
      const sx = s * (W / 2 - 0.12);
      back.ink(DEEP, { gloss: 0.4 }).box(sx, FLOOR + 3.4, 0, 0.12, ROOF - FLOOR - 2.2, 2.3);
      back.ink(0xffffff, { skin: INSIDE, glow: 0.8 });
      const y0 = ROOF - 1.8,
        y1 = ROOF - 0.3,
        q = sx + s * 0.08;
      back.quad(
        [q, y0, 0.9 * s],
        [q, y0, -0.9 * s],
        [q, y1, -0.9 * s],
        [q, y1, 0.9 * s],
        [0.1, 0.05, 0.8, 0.8],
      );
    }
    roof(back, W + 0.3, ROOF, -1.4, 1.5, true);
    for (const s of [-1, 0, 1]) lamp(back, s * (W * 0.32), ROOF + (s ? 0.25 : 0.52), 1.42, s ? 0.2 : 0.3);
    yield;

    // the frame between the rails and the cabins. It lies along the slope: z runs down the line, y stands on the rails
    const frame = new Build();
    frame.ink(IRON, { gloss: 0.4 });
    for (const s of [-1, 1]) {
      frame.box(s * 0.95, 0.62, 0, 0.24, 0.42, APART + 2.8, { cut: 0.05 });
      for (const z of [-1, 1])
        for (const q of [-0.62, 0.62]) {
          frame.ink(0x53656e, { gloss: 0.7 }).lathe(
            [s * 0.72 - 0.08, 0.36, (z * APART) / 2 + q],
            [1, 0, 0],
            [
              [0, 0],
              [0.3, 0],
              [0.36, 0.03],
              [0.36, 0.13],
              [0, 0.16],
            ],
            12,
          );
          frame.ink(IRON, { gloss: 0.4 });
        }
    }
    frame.ink(BRASS, { gloss: 0.8 }).rod([0, 0.6, -APART / 2 - 1.5], [0, 0.6, -APART / 2 - 2.5], 0.16, 8);
    cars.push({ side, W, size, parts: [front.done(gl), back.done(gl), frame.done(gl)], load: [], glass: gx });
    yield;
  }
  // the crane that fills a tank at the top. It stands at the outer side of a car, and water comes out at SPOUT
  const c = new Build(),
    m = 1.75;
  c.ink(TEAL, { gloss: 0.7 }).lathe(
    [-m, -3.4, -0.4],
    [0, 1, 0],
    [
      [0.62, 0],
      [0.62, 0.5],
      [0.34, 0.8],
      [0.3, 11],
      [0.44, 11.1],
      [0.44, 11.5],
      [0, 11.9],
    ],
    14,
  );
  c.ink(BRASS, { gloss: 1 });
  c.lathe(
    [-m, 2.4, -0.4],
    [0, 1, 0],
    [
      [0.3, 0],
      [0.42, 0.05],
      [0.42, 0.3],
      [0.3, 0.35],
    ],
    14,
  );
  c.ball(-m, 8.7, -0.4, 0.3, 10);
  c.ink(TEAL, { gloss: 0.7 });
  c.rod([-m, 7.5, -0.4], [-0.2, 7.9, 0.45], 0.24, 10, 0.22);
  c.rod([-0.2, 7.9, 0.45], [0, 7.6, 0.6], 0.22, 10, 0.22);
  c.rod([0, 7.6, 0.6], [0, SPOUT + 0.1, 0.6], 0.22, 10, 0.24);
  c.ink(BRASS, { gloss: 1 }).lathe(
    [0, SPOUT, 0.6],
    [0, 1, 0],
    [
      [0.2, 0],
      [0.34, 0],
      [0.34, 0.24],
      [0.22, 0.3],
    ],
    12,
  );
  c.lathe(
    [-0.9, 8.1, 0.1],
    [0.4, 0, 1],
    [
      [0.28, 0],
      [0.34, 0.06],
      [0.28, 0.12],
      [0.28, 0],
    ],
    14,
  );
  // and one of each size of water: a cylinder 1 high, to be stretched
  const water = new Build();
  water.ink(0x8fe3f2, { gloss: 1, glow: 0.35 }).lathe(
    [0, 0, 0],
    [0, 1, 0],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    12,
  );
  return { cars, crane: c.done(gl), water: water.done(gl) };
}

// where the parts of a car stand when its middle is `d` metres up the line and it is drawn `k` times as large as it is
export function stand(car, d, k, { y: dip = 0, tilt = 0, eye = null, toward = 0 } = {}) {
  const out = [],
    here = along(d),
    s = beside(d, car.side, k);
  const flat = hypot(here.f[0], here.f[2]);
  if (toward) {
    // seen from far away it turns its name to us, as a tin car on a map can
    const x = eye[0] - here.x,
      z = eye[2] - here.z,
      aside = atan2(x * here.r[0] + z * here.r[2], (-x * here.f[0] - z * here.f[2]) / flat),
      w = Math.sign(aside) * max(0, abs(aside) - 0.2) * toward,
      turn = ([a, b, c]) => [a * cos(w) + c * sin(w), b, c * cos(w) - a * sin(w)];
    here.f = turn(here.f);
    here.r = turn(here.r);
  }
  const o = [here.x + here.r[0] * s, here.y, here.z + here.r[2] * s];
  const z = [-here.f[0] / flat, 0, -here.f[2] / flat],
    c = cos(tilt),
    n = sin(tilt),
    x = [here.r[0] * c, -n, here.r[2] * c],
    y = [here.r[0] * n, c, here.r[2] * n];
  for (const q of [-1, 1]) {
    // a car that is drawn large keeps its cabins closer together, or it would tower into the sky
    const step = ((q * APART) / 2) * k ** 0.62,
      low = dip * k * (q < 0 ? 1 : 0.6);
    out.push({
      o: [o[0] + here.f[0] * step, o[1] + here.f[1] * step - low, o[2] + here.f[2] * step],
      x,
      y,
      z,
      k,
    });
  }
  const f = here.f.map((v) => -v),
    r = here.r;
  out.push({
    o,
    x: r,
    y: [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]],
    z: f,
    k,
  });
  return out.map((p) => ({ ...p, rows: rows(p.o, p.x, p.y, p.z, p.k) }));
}
// a place in a car, in the world
export const inside = ({ o, x, y, z, k }, p) =>
  [0, 1, 2].map((i) => o[i] + (x[i] * p[0] + y[i] * p[1] + z[i] * p[2]) * k);
