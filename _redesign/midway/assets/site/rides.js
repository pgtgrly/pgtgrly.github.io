/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three rides: the chair ride in the middle of everything, the carousel, and the big wheel.
import { OF } from './stuff.js';
import { PLACES } from './paint.js';
import { STEADY, CHASE, CROWN, WHEEL, LAST } from './lamps.js';
import { GILT, CHAIN } from './lines.js';
import { sin, cos, PI, TAU, mix } from './paintbox.js';

export const PIVOT = [2.75, 10.35]; // how far from the pole the chains hang, and how high
export const CAROUSEL = { at: [-16, 0, -31], r: 6.9 };
export const WHEEL_AT = { at: [44, 16.6, 5], r: 14, cabins: 12 };
const on = ([u0, v0, u1, v1], a, b, c, d) => [mix(u0, u1, a), mix(v0, v1, b), mix(u0, u1, c), mix(v0, v1, d)];

// gold half moons that stand round the top of a crown
function cresting(y, r, high, n, size) {
  const { s, fine } = y,
    many = fine ? 8 : 6,
    ring = Array.from({ length: many + 1 }, (_, i) => {
      const t = (i / many) * PI;
      return [size * cos(t), size * 0.95 * sin(t)];
    });
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    s.at([r * sin(a), high, r * cos(a)], a, 1, () => s.plank(ring, -0.03, 0.03, i % 2 ? OF.gold : OF.crimson, OF.gold));
  } // prettier-ignore
}
// the little points that hang from the rim of a roof
function valance(y, r, high, n, deep, kinds) {
  for (let i = 0; i < n; i++) {
    const p = (t, h, k = r) => [k * sin(((i + t) / n) * TAU), high - h, k * cos(((i + t) / n) * TAU)],
      of = kinds[i % kinds.length];
    y.s.sheet(p(0, deep * 0.55), p(1, deep * 0.55), p(0, 0), p(1, 0), of);
    y.s.sheet(p(0.5, deep), p(0.5, deep), p(0, deep * 0.55), p(1, deep * 0.55), of);
  }
}
const tent = (n, a, b) => (i, j) => (j % 2 ? a : b);

export function chairRide(y, joint) {
  const { s, fine } = y,
    round = fine ? 48 : 24;
  // the boards, the steps and the fence
  floorOf(s, 6.3, 0.5, round);
  s.lathe([[6.3, 0], [6.3, 0.5]], OF.paint, { round, u: 2, v: [PLACES.round[1], PLACES.round[3]] }); // prettier-ignore
  s.lathe(
    [
      [6.28, 0.46],
      [6.42, 0.46],
      [6.42, 0.56],
      [6.28, 0.56],
    ],
    OF.gold,
    { round },
  );
  for (const a of [0.35, 2.6, 4.3]) s.at([6.7 * sin(a), 0, 6.7 * cos(a)], a, 1, () => { s.box([-1, 0, -0.35], [1, 0.33, 0.1], OF.wood); s.box([-1, 0, 0.1], [1, 0.17, 0.5], OF.wood); }); // prettier-ignore
  y.shade(0, 0, 6.2, 6.2, 0, 0.75);
  const posts = fine ? 36 : 18,
    ro = 11.6;
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * TAU,
      b = ((i + 1) / posts) * TAU,
      p = [ro * sin(a), 0, ro * cos(a)],
      q = [ro * sin(b), 0, ro * cos(b)];
    y.post(p, 1.12, 0.045, i % 2 ? OF.crimson : OF.cream);
    s.egg([p[0], 1.17, p[2]], [0.075, 0.075, 0.075], OF.gold, { fine: fine ? 5 : 3 });
    if (i % (posts / 6) === 2) continue; // a way in
    for (const h of [0.45, 1]) s.pipe([[p[0], h, p[2]], [q[0], h, q[2]]], 0.028, OF.iron, { round: 5 }); // prettier-ignore
    y.string([p[0], 1.05, p[2]], [q[0], 1.05, q[2]], fine ? 4 : 3, { as: CHASE, size: 0.045, hue: 0 });
  }
  // the engine house in the middle: mirrors and views by turns
  const sides = 10;
  for (let i = 0; i < sides; i++) {
    const p = (k, r, h) => [r * sin(((i + k) / sides) * TAU), h, r * cos(((i + k) / sides) * TAU)];
    s.sheet(p(0, 1.5, 0.55), p(1, 1.5, 0.55), p(0, 1.5, 3), p(1, 1.5, 3), OF.paint, i % 2 ? PLACES.glass : PLACES.view); // prettier-ignore
    s.pipe([p(0, 1.52, 0.5), p(0, 1.52, 3.05)], 0.05, OF.gold, { round: 6 });
  }
  s.lathe([[1.5, 3], [1.9, 3.15], [1.95, 3.3], [1.4, 3.42], [0.5, 3.6]], (i) => (i === 1 ? OF.gold : i === 2 ? OF.crimson : OF.cream), { round: 20 }); // prettier-ignore
  y.circle(1.93, 3.22, 20, { as: CHASE });
  // everything from here on turns
  s.on(joint, () => {
    // the pole: a stick of rock, with lamps running up it
    const ribs = 6;
    for (let k = 0; k < ribs * 2; k++)
      s.grid(fine ? 26 : 10, 1, (i, j) => {
        const a = ((k + j) / (ribs * 2)) * TAU + i * 5.5,
          r = 0.46 - 0.06 * i;
        s.put([r * sin(a), 3.5 + 6.2 * i, r * cos(a)], [sin(a), 0, cos(a)], k % 2 ? OF.cream : OF.crimson);
      });
    const n = y.some(54);
    for (let i = 0; i < n; i++) {
      const t = i / n,
        a = t * TAU * 2.6;
      y.bulb([0.5 * sin(a), 3.7 + 5.8 * t, 0.5 * cos(a)], { joint, as: CROWN, turn: 0.02 + 0.3 * t, size: 0.05 }); // prettier-ignore
    }
    for (const h of [3.7, 6.6, 9.5]) s.lathe([[0.4, h], [0.62, h + 0.08], [0.62, h + 0.16], [0.4, h + 0.24]], OF.gold, { round: 16, hard: false }); // prettier-ignore
    // the crown, seen from below: a shell of cream and crimson with twelve gold ribs
    s.lathe([[0.45, 9.5], [0.9, 9.72], [1.9, 9.98], [3.05, 10.5]], tent(24, OF.cream, OF.crimson), { round: 24, hard: false, out: -1 }); // prettier-ignore
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        p = (r, h) => [r * sin(a), h, r * cos(a)];
      s.pipe([p(0.45, 9.46), p(0.9, 9.68), p(1.9, 9.94), p(3.05, 10.46)], 0.04, OF.gold, { round: 5 });
      const many = y.some(7);
      for (let k = 0; k < many; k++) {
        const r = mix(0.8, 2.85, (k + 0.5) / many);
        y.bulb(p(r, 9.5 + 0.2 * r + 0.045 * r * r - 0.08), { joint, as: CROWN, turn: 0.34 + (0.3 * k) / many + i * 0.004 });
      }
    } // prettier-ignore
    s.lathe(
      [
        [3.05, 10.46],
        [3.16, 10.5],
        [3.16, 10.62],
        [3.08, 10.66],
      ],
      OF.gold,
      { round },
    );
    s.lathe(
      [
        [3.08, 10.66],
        [3.12, 11.72],
      ],
      OF.paint,
      { round, v: [PLACES.crown[1], PLACES.crown[3]] },
    );
    s.lathe(
      [
        [3.12, 11.72],
        [3.24, 11.76],
        [3.24, 11.88],
        [3.05, 11.92],
      ],
      OF.gold,
      { round },
    );
    cresting(y, 3.12, 11.88, fine ? 32 : 16, fine ? 0.29 : 0.55);
    s.lathe([[3.02, 11.9], [2.1, 12.35], [1.1, 13], [0.24, 14]], tent(24, OF.red, OF.pale), { round: 24, hard: false }); // prettier-ignore
    y.circle(3.2, 10.56, 44, { joint, as: CROWN, turn: 0.7 });
    y.circle(3.27, 11.82, 44, { joint, as: CROWN, turn: 0.9 });
    // ball, star and the last lamp of all
    s.egg([0, 14.12, 0], [0.24, 0.24, 0.24], OF.gold, { fine: fine ? 10 : 6 });
    y.bulb([0, 14.5, 0], { joint, as: LAST, size: 0.13 });
    // hooks that the chains hang on
    s.lathe([[PIVOT[0] - 0.05, PIVOT[1] - 0.05], [PIVOT[0] + 0.05, PIVOT[1] - 0.05], [PIVOT[0] + 0.05, PIVOT[1] + 0.05]], OF.iron, { round: 32 }); // prettier-ignore
  });
}
// planks lie side by side, not in rings
function floorOf(s, r, high, round) {
  const [u0, v0, u1, v1] = PLACES.floor,
    on = (v, a, b) => mix(a, b, 0.5 + (0.48 * v) / r);
  s.marked(
    ([x, , z]) => [on(x, u0, u1), on(z, v0, v1)],
    () => s.disc(r, high + 0.012, OF.paint, { round }),
  );
}

export function carousel(y, joint) {
  const { s, fine } = y,
    round = fine ? 48 : 24,
    { r } = CAROUSEL;
  const [cx, , cz] = CAROUSEL.at;
  y.shade(cx, cz, 5, 5, 0, 0.6);
  s.at([cx, 0, cz], 0, 1, () => {
    s.lathe(
      [
        [5.6, 0],
        [5.7, 0.3],
      ],
      OF.dark,
      { round },
    );
    // round the middle hang the lamps that light the horses
    y.string([0, 4.35, 0], [0, 4.35, 0], 1, { size: 0.001 });
  });
  s.on(joint, () => {
    s.lathe(
      [
        [1.4, 0.55],
        [r - 0.35, 0.55],
      ],
      OF.wood,
      { round, u: 60 },
    );
    s.lathe([[r - 0.35, 0.28], [r - 0.3, 0.58]], OF.paint, { round, u: 3, v: [PLACES.counter[1], PLACES.counter[3]] }); // prettier-ignore
    s.lathe(
      [
        [r - 0.4, 0.56],
        [r - 0.24, 0.56],
        [r - 0.24, 0.64],
        [r - 0.4, 0.64],
      ],
      OF.gold,
      { round },
    );
    // the drum in the middle
    const sides = 12;
    for (let i = 0; i < sides; i++) {
      const p = (k, q, h) => [q * sin(((i + k) / sides) * TAU), h, q * cos(((i + k) / sides) * TAU)];
      s.sheet(p(0, 1.5, 0.6), p(1, 1.5, 0.6), p(0, 1.5, 4.1), p(1, 1.5, 4.1), OF.paint, i % 2 ? PLACES.glass : PLACES.view); // prettier-ignore
      y.string(p(0, 1.55, 0.8), p(0, 1.55, 4), 7, { joint, as: CHASE });
    }
    // the ceiling: ribs, and lamps between them
    s.lathe(
      [
        [1.5, 4.1],
        [r - 0.1, 4.55],
      ],
      tent(24, OF.cream, OF.sea),
      { round: 24, out: -1 },
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        p = (q, h) => [q * sin(a), h, q * cos(a)];
      s.pipe([p(1.5, 4.05), p(r - 0.1, 4.5)], 0.05, OF.gold, { round: 5 });
      y.string(p(1.9, 4.02), p(r - 0.5, 4.38), 8, { joint, as: STEADY });
    }
    s.lathe([[r, 4.42], [r + 0.02, 5.42]], OF.paint, { round, u: 2, v: [PLACES.crown[1], PLACES.crown[3]] }); // prettier-ignore
    s.lathe(
      [
        [r, 4.42],
        [r - 0.12, 4.46],
        [r - 0.12, 5.4],
      ],
      OF.cream,
      { round, out: -1 },
    );
    for (const h of [4.36, 5.4]) s.lathe([[r - 0.08, h], [r + 0.12, h], [r + 0.12, h + 0.12], [r - 0.08, h + 0.12]], OF.gold, { round }); // prettier-ignore
    cresting(y, r + 0.02, 5.5, fine ? 40 : 28, fine ? 0.42 : 0.6);
    s.lathe([[r - 0.05, 5.5], [r * 0.6, 6.4], [r * 0.25, 7.5], [0.2, 9]], tent(24, OF.red, OF.pale), { round: 24, hard: false }); // prettier-ignore
    s.egg([0, 9.15, 0], [0.28, 0.28, 0.28], OF.gold, { fine: 8 });
    y.circle(r + 0.16, 4.42, 72, { joint, as: CHASE });
    y.circle(r + 0.16, 5.46, 72, { joint, as: CHASE });
  });
}

export function bigWheel(y, joint) {
  const { s, fine } = y,
    { r, cabins } = WHEEL_AT,
    [wx, wy, wz] = WHEEL_AT.at,
    n = fine ? 48 : 24,
    beam = (a, b, t, of) => s.pipe([a, b], t, of, { round: fine ? 6 : 4 });
  // four legs, a floor to get on, a rail
  for (const z of [-2.3, 2.3]) {
    for (const x of [-5.4, 5.4]) beam([wx + x, 0, wz + z * 1.5], [wx, wy, wz + z * 0.62], 0.2, OF.cream);
    beam([wx - 2.9, 7.6, wz + z * 1.1], [wx + 2.9, 7.6, wz + z * 1.1], 0.1, OF.cream);
    for (const x of [-5.4, 5.4]) y.string([wx + x, 0.4, wz + z * 1.6], [wx, wy, wz + z * 0.7], 26, { as: CHASE }); // prettier-ignore
  }
  s.box([wx - 4.6, 0, wz - 3.6], [wx + 4.6, 0.7, wz + 3.6], OF.wood);
  y.shade(wx, wz, 6, 4, 0, 0.7);
  // the wheel itself turns round z
  s.on(joint, () => {
    for (const z of [-1.15, 1.15]) {
      for (const [q, t] of [[r, 0.085], [r - 1.3, 0.06], [r * 0.42, 0.05]]) {
        const line = Array.from({ length: n + 1 }, (_, i) => [q * sin((i / n) * TAU), q * cos((i / n) * TAU), z]);
        s.pipe(line, t, q === r ? OF.crimson : OF.cream, { round: fine ? 6 : 4 });
      } // prettier-ignore
      for (let i = 0; i < cabins; i++) {
        const a = (i / cabins) * TAU,
          b = ((i + 0.5) / cabins) * TAU;
        beam([0, 0, z * 1.25], [r * sin(a), r * cos(a), z], 0.05, OF.cream);
        for (const c of [b, ((i - 0.5) / cabins) * TAU]) y.wire([(r - 1.3) * sin(c), (r - 1.3) * cos(c), z], [r * sin(a), r * cos(a), z], 0.03, GILT, joint); // prettier-ignore
        y.wire(
          [0.4 * sin(b + 1), 0.4 * cos(b + 1), z * 1.3],
          [r * sin(b), r * cos(b), z],
          0.014,
          CHAIN,
          joint,
        );
        if (z > 0 || fine) y.string([1.4 * sin(a), 1.4 * cos(a), z * 1.2], [(r - 0.5) * sin(a), (r - 0.5) * cos(a), z * 1.08], 20, { joint, as: WHEEL, turn: i / cabins, size: 0.15, hue: i % 3 === 1 ? 5 : 0 }); // prettier-ignore
      }
      const many = y.some(108);
      for (let i = 0; i < many; i++) y.bulb([(r + 0.1) * sin((i / many) * TAU), (r + 0.1) * cos((i / many) * TAU), z * 1.08], { joint, as: WHEEL, turn: i / 18, size: 0.15, hue: [0, 0, 1, 0, 0, 3][i % 6] }); // prettier-ignore
    }
    for (let i = 0; i < cabins; i++) {
      const a = (i / cabins) * TAU;
      beam([r * sin(a), r * cos(a), -1.3], [r * sin(a), r * cos(a), 1.3], 0.05, OF.steel);
    }
    // a star on the hub
    const ring = Array.from({ length: 20 }, (_, i) => {
      const q = i % 2 ? 0.75 : 1.5;
      return [q * sin((i / 20) * TAU), q * cos((i / 20) * TAU)];
    });
    for (const z of [-1.75, 1.75]) {
      s.plank(ring, z - 0.05, z + 0.05, OF.crimson, OF.gold);
      for (const [x, h] of ring) y.bulb([x * 0.92, h * 0.92, z * 1.06], { joint, as: CHASE, size: 0.13 });
      for (const q of [2.6, 3.6]) for (let i = 0; i < q * 7; i++) y.bulb([q * sin((i / q / 7) * TAU), q * cos((i / q / 7) * TAU), z * 0.92], { joint, as: WHEEL, turn: i / 6, size: 0.13, hue: q > 3 ? 1 : 0 }); // prettier-ignore
    }
    s.pipe([[0, 0, -1.8], [0, 0, 1.8]], 0.3, OF.gold, { round: 10, ends: true }); // prettier-ignore
  });
}

// one cabin of the wheel. It hangs from its axle, which is at 0, 0
export function cabin(y) {
  const { s, fine } = y,
    n = fine ? 16 : 8;
  s.lathe([[0.2, -2.35], [0.85, -2.2], [1.02, -1.8], [1.02, -1.3]], OF.paint, { round: n, u: 1, v: on(PLACES.cabin, 0, 0, 1, 1).filter((_, i) => i % 2), hard: false }); // prettier-ignore
  s.lathe(
    [
      [1.02, -1.3],
      [1.08, -1.28],
      [1.08, -1.2],
      [0.98, -1.18],
    ],
    OF.gold,
    { round: n },
  );
  s.lathe(
    [
      [0.98, -1.2],
      [0.94, -1.8],
      [0.2, -2.1],
    ],
    OF.dark,
    { round: n, out: -1 },
  );
  for (let i = 0; i < 4; i++) {
    const a = (i / 4 + 0.125) * TAU;
    s.pipe([[1 * sin(a), -1.25, 1 * cos(a)], [1 * sin(a), -0.3, 1 * cos(a)]], 0.03, OF.gold, { round: 5 }); // prettier-ignore
  }
  s.lathe([[1.15, -0.34], [0.75, -0.02], [0.12, 0.2]], (i, j) => (j % 2 ? OF.red : OF.pale), { round: n, hard: false }); // prettier-ignore
  valance(y, 1.15, -0.32, n, 0.16, [OF.gold, OF.crimson]);
  s.pipe(
    [
      [0, 0.2, 0],
      [0, 0, 0],
    ],
    0.05,
    OF.steel,
    { round: 5 },
  );
}
export { valance, tent };
