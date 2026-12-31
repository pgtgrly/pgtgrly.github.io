/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands between the rides: the steam organ, the engine that turns everything, the ticket office, stalls, tents and a
// slide round a tower. Each is told as if one stood in front of it, looking towards -z.
import { OF } from './stuff.js';
import { PLACES } from './paint.js';
import { CHASE, ORGAN, STAR } from './lamps.js';
import { valance, tent } from './rides.js';
import { sin, cos, PI, TAU, mix } from './paintbox.js';

export const ORGAN_AT = { at: [-6.6, 0, -42.8], turn: -0.12, wide: 8.6, high: 5.6 };
export const ENGINE = { at: [16, 0, -45], turn: 0.08 };
export const OFFICE = { at: [41, 0, -20], turn: -1.35 };
// in the organ's own room: where steam comes out, from the lowest note to the highest
export const PIPES = Array.from({ length: 17 }, (_, i) => {
  const x = (i - 8) * 0.44,
    k = Math.abs(i - 8) / 8;
  return [x, 4.75 - 1.5 * k ** 1.5 + 0.1 * (i % 2), 0.18];
});

export function organ(y, joint) {
  const { s, fine } = y,
    { at, turn, wide: w, high: h } = ORGAN_AT,
    n = fine ? 14 : 8;
  y.shade(at[0], at[2], w / 2, 1.6, turn, 0.75);
  s.at(at, turn, 1, () => {
    // a wagon with a painted front
    s.box([-w / 2, 0.7, -1.7], [w / 2, h - 0.5, -0.12], OF.green);
    s.sheet([-w / 2, 0.45, 0], [w / 2, 0.45, 0], [-w / 2, h, 0], [w / 2, h, 0], OF.paint, PLACES.organ, { both: true }); // prettier-ignore
    for (const x of [-3.2, -2.1, 2.1, 3.2]) s.at([x, 0.42, 0.1], 0, 1, () => { s.lathe([[0.4, -0.06], [0.42, 0], [0.4, 0.06]], OF.crimson, { round: 14 }); s.disc(0.4, 0.06, OF.gold, { round: 14 }); }, PI / 2); // prettier-ignore
    // pipes of brass in three bays: tall in the middle
    for (const [i, [x, top]] of PIPES.entries()) {
      const r = 0.15 - 0.06 * (i / 17) + 0.02 * (i % 2);
      s.at([x, 0, 0.18], 0, 1, () => {
        s.lathe([[0.02, 2.0], [r, 2.2], [r, top - 0.08], [r * 1.25, top]], i % 2 ? OF.brass : OF.steel, { round: n, hard: false }); // prettier-ignore
        s.lathe(
          [
            [r * 1.04, 2.62],
            [r * 1.12, 2.66],
            [r * 1.04, 2.7],
          ],
          OF.gold,
          { round: n },
        );
        s.box([-r * 0.5, 2.3, r * 0.75], [r * 0.5, 2.42, r * 1.02], OF.iron);
      });
    }
    // columns, a cornice, and curls of gold on top
    for (const x of [-w / 2 + 0.1, -1.95, 1.95, w / 2 - 0.1])
      s.at([x, 0, 0.14], 0, 1, () => {
        s.lathe([[0.24, 1.35], [0.24, 1.5], [0.15, 1.6], [0.13, 2.4], [0.16, 2.8], [0.12, 4.2], [0.2, 4.3], [0.24, 4.5]], (i) => (i < 2 || i > 4 ? OF.gold : i === 3 ? OF.crimson : OF.cream), { round: n, hard: false }); // prettier-ignore
      });
    s.box([-w / 2 - 0.15, 1.18, -0.1], [w / 2 + 0.15, 1.36, 0.5], OF.crimson);
    s.box([-w / 2 - 0.18, 1.34, -0.1], [w / 2 + 0.18, 1.4, 0.54], OF.gold);
    const top = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28,
        x = mix(-w / 2 - 0.1, w / 2 + 0.1, t);
      top.push([x, h - 0.12 + 0.95 * sin(t * PI) ** 1.5 + 0.16 * Math.abs(sin(t * PI * 6)), 0.02]);
    }
    s.pipe(top, 0.1, OF.gold, { round: 6, ends: true });
    s.plank(
      [...top.map(([a, b]) => [a, b]), [w / 2, h - 0.6], [-w / 2, h - 0.6]],
      -0.08,
      0,
      OF.crimson,
      OF.gold,
    );
    for (let i = 1; i < 28; i += fine ? 1 : 2)
      y.bulb([top[i][0], top[i][1] + 0.02, 0.14], { as: CHASE, turn: i / 9 });
    y.string([-w / 2, 1.27, 0.56], [w / 2, 1.27, 0.56], 30, { as: CHASE });
    for (const [i, [x, t]] of PIPES.entries()) if (i % 2 === 0) y.bulb([x, t - 0.6, 0.42], { as: ORGAN, turn: i, size: 0.05, hue: 5 }); // prettier-ignore
    for (const x of [-3.0, 0, 3.0]) y.bulb([x, 1.9, 0.7], { as: ORGAN, size: 0.09 });
    // two drums and a cymbal
    for (const x of [-3.05, 3.05]) {
      s.at([x, 2.0, 0.45], 0, 1, () => {
        s.at([0, 0, 0], 0, 1, () => {
          s.lathe([[0.42, -0.18], [0.46, -0.16], [0.46, 0.16], [0.42, 0.18]], (i) => (i === 1 ? OF.blue : OF.gold), { round: fine ? 24 : 12 }); // prettier-ignore
          s.disc(0.42, 0.181, OF.cream, { round: fine ? 24 : 12 });
        }, PI / 2);
      }); // prettier-ignore
    }
  });
  // the wooden band: three figures on the ledge, they turn and strike
  for (let k = 0; k < 3; k++) s.on(joint + k, () => figure(s, k, fine));
  return PIPES.map((p) => {
    const c = cos(turn),
      d = sin(turn);
    // a little in front of the wall
    return [at[0] + p[0] * c + (p[2] + 0.4) * d, p[1] + 0.05, at[2] - p[0] * d + (p[2] + 0.4) * c];
  });
}
// one of the wooden band. It stands at 0, 0, and hangs on a joint of its own
function figure(s, k, fine) {
  const f = fine ? 9 : 5,
    coat = [OF.blue, OF.crimson, OF.green][k];
  s.at([0, 0, 0], 0, 1, () => {
    s.lathe([[0.3, 0], [0.26, 0.12], [0.17, 0.5], [0.2, 0.72], [0.09, 0.86]], (i) => (i < 1 ? OF.gold : coat), { round: f * 2, hard: false }); // prettier-ignore
    s.egg([0, 1, 0], [0.12, 0.145, 0.125], OF.skin, { fine: f });
    s.egg([0, 1.06, -0.03], [0.135, 0.13, 0.13], OF.hoof, { fine: f });
    s.lathe([[0.17, 1.12], [0.11, 1.14], [0.12, 1.32], [0.01, 1.34]], (i) => (i ? coat : OF.gold), { round: f * 2 }); // prettier-ignore
    for (const a of [-1, 1]) {
      s.pipe([[a * 0.17, 0.72, 0], [a * 0.3, 0.55, 0.12], [a * 0.18, 0.56, 0.32]], 0.05, coat, { round: 6, ends: true }); // prettier-ignore
      s.egg([a * 0.17, 0.57, 0.35], [0.05, 0.05, 0.05], OF.skin, { fine: 5 });
    }
    s.pipe(
      [
        [0.17, 0.5, 0.36],
        [0.15, 0.78, 0.48],
      ],
      0.012,
      OF.gold,
      { round: 5, ends: true },
    );
    for (let i = 0; i < 3; i++) s.egg([0, 0.45 + 0.1 * i, 0.18 + 0.01 * i], [0.022, 0.022, 0.02], OF.gold, { fine: 4 }); // prettier-ignore
  });
}

const CANVAS = [
  [OF.red, OF.pale],
  [OF.sea, OF.pale],
  [OF.honey, OF.pale],
  [OF.red, OF.honey],
  [OF.sea, OF.honey],
];
export function stall(y, at, turn, k, { wide = 4.6, deep = 3 } = {}) {
  const { s, fine, dice } = y,
    [a, b] = CANVAS[k % CANVAS.length],
    w = wide / 2,
    h = 2.75 + 0.3 * (k % 3);
  y.shade(at[0], at[2], w, deep / 2, turn, 0.7);
  s.at(at, turn, 1, () => {
    const z = deep / 2,
      n = fine ? 12 : 8;
    s.sheet([-w, 0, z], [w, 0, z], [-w, 1.05, z], [w, 1.05, z], OF.paint, PLACES.counter);
    s.box([-w - 0.08, 1.05, z - 0.45], [w + 0.08, 1.13, z + 0.1], OF.wood);
    s.sheet([-w, 0.6, -z], [w, 0.6, -z], [-w, h, -z], [w, h, -z], OF.paint, k % 2 ? PLACES.sun : PLACES.star, { both: true, columns: 1 }); // prettier-ignore
    for (const x of [-w, w]) {
      const [p, q] = x < 0 ? [z, -z] : [-z, z];
      s.sheet([x, 0, p], [x, 0, q], [x, h, p], [x, h, q], a, [0, 0, 3, 3], { both: true });
      s.pipe(
        [
          [x, 0, z],
          [x, h, z],
        ],
        0.05,
        OF.gold,
        { round: 5 },
      );
    }
    // the roof: strips of canvas that sag from the ridge to the eaves
    for (let i = 0; i < n; i++) {
      const p = mix(-w - 0.15, w + 0.15, i / n),
        q = mix(-w - 0.15, w + 0.15, (i + 1) / n),
        of = i % 2 ? a : b;
      for (const e of [1, -1]) {
        const eave = e * (z + 0.35),
          mid = e * (z * 0.5);
        const strip = [[eave, h], [mid, h + 0.42], [0, h + 1.15]];
        for (let j = 0; j < 2; j++) {
          const [z0, y0] = strip[j], [z1, y1] = strip[j + 1];
          const c = [[p, y0, z0], [q, y0, z0], [p, y1, z1], [q, y1, z1]];
          s.sheet(...(e > 0 ? c : [c[1], c[0], c[3], c[2]]), of, [i, j, i + 1, j + 1]);
        }
      }
      // and its points hang over the counter
      const m = (p + q) / 2, front = z + 0.36;
      s.sheet([p, h - 0.2, front], [q, h - 0.2, front], [p, h, front], [q, h, front], of);
      s.sheet([m, h - 0.38, front], [m, h - 0.38, front], [p, h - 0.2, front], [q, h - 0.2, front], of);
    } // prettier-ignore
    for (const x of [-w - 0.15, w + 0.15]) for (const e of [1, -1]) s.sheet([x, h, e * (z + 0.35)], [x, h, 0], [x, h, e * (z + 0.35)], [x, h + 1.15, 0], a, [0, 0, 1, 1], { both: true }); // prettier-ignore
    y.string([-w - 0.1, h - 0.02, z + 0.42], [w + 0.1, h - 0.02, z + 0.42], 15, { as: k % 3 ? CHASE : STAR, hue: k % 4 === 2 ? 5 : 0 }); // prettier-ignore
    y.string([-w + 0.3, h - 0.25, 0.4], [w - 0.3, h - 0.25, 0.4], 4, { size: 0.09 });
    y.post([0, h + 1.1, 0], 0.8, 0.025, OF.gold);
    s.sheet([0, h + 1.62, 0], [0.62, h + 1.7, 0.1], [0, h + 1.9, 0], [0, h + 1.9, 0], b, [0, 0, 1, 1], {
      both: true,
    });
    // prizes on two shelves: balls, bears, jars of sweets
    for (const [row, high] of [1.45, 2.05].entries()) {
      s.box([-w + 0.1, high - 0.05, -z + 0.05], [w - 0.1, high, -z + 0.42], OF.wood);
      const many = fine ? 9 : 5;
      for (let i = 0; i < many; i++) {
        const x = mix(-w + 0.35, w - 0.35, (i + 0.5) / many),
          of = [OF.crimson, OF.honey, OF.teal, OF.cream, OF.blue, OF.orange, OF.jewel][
            Math.floor(dice() * 7)
          ],
          r = 0.12 + 0.06 * dice();
        if ((i + row + k) % 3 === 0) {
          s.egg([x, high + r * 1.05, -z + 0.22], [r, r * 1.1, r * 0.8], of, { fine: fine ? 6 : 4 });
          s.egg([x, high + r * 2.6, -z + 0.24], [r * 0.7, r * 0.66, r * 0.62], of, { fine: fine ? 6 : 4 });
          for (const e of [-1, 1]) s.egg([x + e * r * 0.55, high + r * 3.2, -z + 0.22], [r * 0.26, r * 0.26, r * 0.16], of, { fine: 4 }); // prettier-ignore
        } else s.egg([x, high + r, -z + 0.22], [r, r, r], of, { fine: fine ? 7 : 4 });
      }
    }
  });
}

// behind the engine house: where it breathes
export const CHIMNEY = [2.3, 6.4, -1.4];
// the house of the engine: a wide shed with its front open. Botch, Fetch, the wheel he runs in and the lever come from pair.js
export function engine(y, wheel) {
  const { s, fine } = y,
    { at, turn } = ENGINE,
    w = 3.1,
    z = 2.1,
    h = 4.1;
  y.shade(at[0], at[2], w, z, turn, 0.75);
  s.at(at, turn, 1, () => {
    s.box([-w - 0.2, 0, -z], [w + 0.2, 0.34, z + 0.5], OF.wood);
    s.box([-w - 0.24, 0.3, z + 0.44], [w + 0.24, 0.38, z + 0.54], OF.gold);
    s.sheet([-w, 0.34, -z], [w, 0.34, -z], [-w, h, -z], [w, h, -z], OF.paint, PLACES.sun);
    for (const x of [-w, w]) {
      const [p, q] = x < 0 ? [z, -z] : [-z, z];
      s.sheet([x, 0.34, p], [x, 0.34, q], [x, h, p], [x, h, q], OF.crimson, [0, 0, 2, 3], { both: true });
      s.at([x, 0, z + 0.2], 0, 1, () => {
        s.lathe([[0.2, 0.34], [0.2, 0.6], [0.13, 0.7], [0.13, h - 0.5], [0.22, h - 0.3], [0.22, h]], (i) => (i === 2 ? OF.cream : OF.gold), { round: fine ? 14 : 8 }); // prettier-ignore
        const many = y.some(18);
        for (let i = 0; i < many; i++) y.bulb([0.16 * sin(i * 0.9), 0.8 + ((h - 1.4) * i) / many, 0.16 * cos(i * 0.9)], { as: CHASE, turn: i / 8 }); // prettier-ignore
      });
    }
    // the gable, with a row of lamps along every edge
    const ring = [[-w - 0.5, h], [w + 0.5, h], [w + 0.35, h + 0.5], [w * 0.55, h + 0.75], [w * 0.4, h + 1.35], [0, h + 1.75], [-w * 0.4, h + 1.35], [-w * 0.55, h + 0.75], [-w - 0.35, h + 0.5]]; // prettier-ignore
    s.at([0, 0, z + 0.32], 0, 1, () => {
      s.plank(ring, -0.06, 0.06, OF.crimson, OF.gold);
      s.sheet([-1.1, h + 0.14, 0.07], [1.1, h + 0.14, 0.07], [-1.1, h + 1.24, 0.07], [1.1, h + 1.24, 0.07], OF.paint, PLACES.star); // prettier-ignore
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length];
        s.pipe(
          [
            [...a, 0.05],
            [...b, 0.05],
          ],
          0.05,
          OF.gold,
          { round: 5 },
        );
        y.string([...a, 0.14], [...b, 0.14], Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2, { as: CHASE });
      }
    });
    for (let i = 0; i < 10; i++) {
      const p = mix(-w - 0.4, w + 0.4, i / 10),
        q = mix(-w - 0.4, w + 0.4, (i + 1) / 10);
      s.sheet([p, h, z + 0.3], [q, h, z + 0.3], [p, h + 1, 0], [q, h + 1, 0], i % 2 ? OF.red : OF.pale);
      s.sheet([q, h, -z - 0.3], [p, h, -z - 0.3], [q, h + 1, 0], [p, h + 1, 0], i % 2 ? OF.red : OF.pale);
    }
    y.string([-w + 0.5, h - 0.35, 0.6], [w - 0.5, h - 0.35, 0.6], 5, { size: 0.1 });
    s.at([CHIMNEY[0], 0, CHIMNEY[2]], 0, 1, () => s.lathe([[0.2, 3], [0.16, 5.7], [0.3, 6], [0.34, 6.3], [0.22, 6.35]], (i) => (i === 1 ? OF.gold : OF.iron), { round: fine ? 16 : 8, hard: false })); // prettier-ignore
    // pipes and dials on the back wall
    for (const x of [0.5, 0.95, 1.4]) {
      s.pipe([[x, 0.34, -z + 0.25], [x, 3.6, -z + 0.25], [x + 0.4, 3.95, -z + 0.25]], 0.08, x === 0.95 ? OF.steel : OF.brass, { round: 8 }); // prettier-ignore
      s.at([x, 2.5, -z + 0.36], 0, 1, () => { s.at([0, 0, 0], 0, 1, () => { s.lathe([[0.17, -0.02], [0.19, 0.04]], OF.gold, { round: 14 }); s.disc(0.17, 0.02, OF.cream, { round: 14 }); }, PI / 2); }); // prettier-ignore
    }
  });
  // and two wheels that run into each other
  s.on(wheel, () => gear(s, 0.62, fine));
  s.on(wheel + 1, () => gear(s, 0.36, fine));
}
function gear(s, r, fine) {
  const teeth = Math.round(r * 32),
    ring = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * TAU,
      q = i % 4 < 2 ? r : r * 0.88;
    ring.push([q * sin(a), q * cos(a)]);
  }
  s.plank(ring, -0.06, 0.06, OF.brass, OF.gold);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    s.at([r * 0.48 * sin(a), r * 0.48 * cos(a), 0.062], 0, 1, () => s.at([0, 0, 0], 0, 1, () => s.disc(r * 0.16, 0.004, OF.iron, { round: fine ? 12 : 7 }), PI / 2)); // prettier-ignore
  }
  s.pipe(
    [
      [0, 0, -0.2],
      [0, 0, 0.16],
    ],
    r * 0.14,
    OF.steel,
    { round: 8, ends: true },
  );
}

export function office(y) {
  const { s, fine } = y,
    { at, turn } = OFFICE,
    n = fine ? 32 : 16;
  y.shade(at[0], at[2], 1.5, 1.5, 0, 0.8);
  s.at(at, turn, 1, () => {
    const sides = 8,
      p = (k, r, h) => [r * sin(((k - 0.5) / sides) * TAU), h, r * cos(((k - 0.5) / sides) * TAU)];
    s.lathe(
      [
        [1.75, 0],
        [1.75, 0.2],
        [1.55, 0.22],
      ],
      OF.wood,
      { round: 8, from: -PI / 8, to: TAU - PI / 8 },
    );
    for (let i = 0; i < sides; i++) {
      s.sheet(p(i, 1.45, 0.2), p(i + 1, 1.45, 0.2), p(i, 1.45, 1.15), p(i + 1, 1.45, 1.15), OF.paint, i % 2 ? PLACES.star : PLACES.cabin); // prettier-ignore
      if (i) s.sheet(p(i, 1.4, 1.15), p(i + 1, 1.4, 1.15), p(i, 1.4, 2.6), p(i + 1, 1.4, 2.6), OF.paint, i % 2 ? PLACES.glass : PLACES.view, { both: true }); // prettier-ignore
      s.pipe([p(i, 1.47, 0.2), p(i, 1.47, 2.7)], 0.05, OF.gold, { round: 6 });
      y.string(p(i, 1.55, 0.5), p(i, 1.55, 2.6), 9, { as: CHASE });
    }
    s.lathe([[1.62, 1.1], [1.72, 1.12], [1.72, 1.18], [1.4, 1.2]], OF.gold, { round: 8, from: -PI / 8, to: TAU - PI / 8 }); // prettier-ignore
    s.lathe(
      [
        [1.5, 2.6],
        [1.95, 2.72],
        [1.98, 2.9],
        [1.6, 3.0],
      ],
      (i) => (i ? OF.gold : OF.crimson),
      { round: n },
    );
    // a dome like an onion, in stripes
    s.lathe([[1.55, 2.98], [1.82, 3.4], [1.74, 3.85], [1.2, 4.4], [0.55, 4.85], [0.2, 5.3], [0.1, 5.7]], (i, j) => ((j >> (fine ? 1 : 0)) % 2 ? OF.crimson : OF.cream), { round: n, hard: false }); // prettier-ignore
    s.egg([0, 5.8, 0], [0.17, 0.17, 0.17], OF.gold, { fine: 8 });
    y.circle(1.99, 2.8, 26, { as: CHASE });
    y.bulb([0, 2.3, 0.4], { size: 0.13 });
    y.bulb([0, 6.1, 0], { size: 0.12, as: STAR });
  });
}

export function helter(y, at) {
  const { s, fine } = y,
    n = fine ? 24 : 12,
    tall = 12.5;
  y.shade(at[0], at[2], 3, 3, 0, 0.7);
  s.at(at, 0, 1, () => {
    const wide = (h) => 2.5 - (1.25 * h) / tall;
    const bands = fine ? 13 : 6;
    s.lathe(Array.from({ length: bands + 1 }, (_, i) => { const h = (i / bands) * tall; return [wide(h), h]; }), (i) => (i % 2 ? OF.cream : OF.crimson), { round: n }); // prettier-ignore
    // the slide winds down round it
    const turns = 3.4,
      steps = fine ? 90 : 44,
      line = Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps,
          h = 11 - 10.3 * t,
          a = t * turns * TAU;
        return [(wide(h) + 0.5) * sin(a), h, (wide(h) + 0.5) * cos(a)];
      });
    s.pipe(line, 0.55, OF.wood, { round: 6, flat: 0.16 });
    s.pipe(
      line.map(([x, h, z]) => [x * 1.17, h + 0.32, z * 1.17]),
      0.05,
      OF.gold,
      { round: 5 },
    );
    for (let i = 0; i < line.length; i += fine ? 1 : 2) y.bulb([line[i][0] * 1.19, line[i][1] + 0.42, line[i][2] * 1.19], { as: CHASE, turn: i / 12, hue: i % 6 === 3 ? 4 : 0, size: 0.075 }); // prettier-ignore
    s.lathe(
      [
        [1.75, tall],
        [1.75, tall + 1.1],
      ],
      (i, j) => (j % 3 ? OF.gold : OF.crimson),
      { round: 12 },
    );
    s.lathe(
      [
        [2.05, tall + 1.1],
        [0.1, tall + 3],
      ],
      tent(12, OF.red, OF.pale),
      { round: 12, hard: false },
    );
    valance(y, 2.05, tall + 1.12, 12, 0.35, [OF.gold, OF.crimson]);
    y.circle(2.1, tall + 1.1, 22, { as: CHASE, size: 0.075 });
    y.bulb([0, tall + 3.2, 0], { size: 0.14, as: STAR, hue: 1 });
  });
}

// a lamp post with three globes
export function lantern(y, at, turn = 0) {
  const { s, fine } = y;
  y.shade(at[0], at[2], 0.12, 0.12, 0, 0.5);
  s.at(at, turn, 1, () => {
    s.lathe([[0.2, 0], [0.16, 0.3], [0.07, 0.5], [0.05, 3.3]], OF.green, { round: fine ? 10 : 5, hard: false }); // prettier-ignore
    s.pipe([[-0.5, 3.35, 0], [-0.4, 3.1, 0], [0, 3.05, 0], [0.4, 3.1, 0], [0.5, 3.35, 0]], 0.035, OF.gold, { round: 5 }); // prettier-ignore
    for (const [x, h] of [[-0.5, 3.52], [0, 3.95], [0.5, 3.52]]) y.bulb([x, h, 0], { size: 0.17, hue: 5 }); // prettier-ignore
    s.pipe(
      [
        [0, 3.2, 0],
        [0, 3.8, 0],
      ],
      0.04,
      OF.green,
      { round: 5 },
    );
  });
}
// a great balloon on a rope, with a fire under it
export function balloon(y, at, r) {
  const { s, fine } = y,
    n = fine ? 32 : 16;
  s.at(at, 0.2, 1, () => {
    const line = Array.from({ length: (fine ? 14 : 8) + 1 }, (_, i) => {
      const t = i / (fine ? 14 : 8),
        a = -PI / 2 + 0.36 + t * (PI - 0.36);
      return [Math.max(0.02, r * cos(a)), r * sin(a) * 1.12 + r * 1.9];
    });
    s.lathe(line, (i, j) => [OF.red, OF.honey, OF.pale, OF.sea][(j >> (fine ? 1 : 0)) % 4], { round: n, hard: false, u: n / 2, v: [0, 5] }); // prettier-ignore
    s.box([-0.7, -0.5, -0.7], [0.7, 0.4, 0.7], OF.wood, 2);
    s.pipe(
      [
        [-0.7, 0.42, 0.7],
        [0.7, 0.42, 0.7],
      ],
      0.05,
      OF.gold,
      { round: 5 },
    );
    for (const x of [-0.7, 0.7])
      for (const z of [-0.7, 0.7]) y.wire([x, 0.4, z], [x * 2, r * 0.95, z * 2], 0.02);
    y.bulb([0, 1.5, 0], { size: 0.4, hue: 4 });
    y.wire([0, -0.5, 0], [2, -at[1], 2], 0.03);
  });
  for (let i = 0; i < 26; i++)
    y.bulb([at[0] + 3 * sin(i), 2, at[2] + 3 * cos(i)], { size: 0.16, hue: 4, hidden: true });
}

export function bigTop(y, at, r, k) {
  const { s, fine } = y,
    n = fine ? 32 : 20,
    [a, b] = CANVAS[k];
  y.shade(at[0], at[2], r * 0.8, r * 0.8, 0, 0.7);
  s.at(at, 0.3, 1, () => {
    s.lathe(
      [
        [r, 0],
        [r, r * 0.34],
      ],
      tent(n, a, b),
      { round: n, u: n, v: [0, 3] },
    );
    s.lathe([[r * 1.04, r * 0.34], [r * 0.62, r * 0.52], [r * 0.3, r * 0.74], [r * 0.03, r * 1.05]], tent(n, b, a), { round: n, hard: false, u: n, v: [0, 6] }); // prettier-ignore
    valance(y, r * 1.045, r * 0.35, n, r * 0.06, [OF.gold, a]);
    y.circle(r * 1.06, r * 0.345, r * 7, { size: 0.08, as: k ? STAR : CHASE });
    // lamps inside: the whole tent is a lantern
    for (const q of [0.25, 0.65]) y.circle(r * q, 2, r * q * 5, { size: 0.15, hidden: true });
    y.post([0, r, 0], r * 0.32, 0.05, OF.gold);
    s.sheet([0, r * 1.2, 0], [r * 0.24, r * 1.22, 0.1], [0, r * 1.31, 0], [0, r * 1.31, 0], OF.red, [0, 0, 1, 1], { both: true }); // prettier-ignore
  });
}
