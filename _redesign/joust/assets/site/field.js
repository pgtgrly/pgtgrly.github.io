/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The field: the barrier down its middle, rails and stands with their awnings, pavilions at both ends, and a castle on the hill.
// Everything that stands still is built here once. It also says where people sit and where cloth hangs.
import { sin, cos, PI, TAU, random, mix, ease, hypot } from './paintbox.js';
import { CLOTH, MATT, METAL, STONE, GREEN, THIN, LAMP, PATTERNS } from './solids.js';

export const BARRIER = -1.15, // x of the middle of the barrier
  LONG = 52, // it runs from -LONG to LONG
  LANE = 0.1, // your way, and his
  HIS = -2.4;
const RED = '#c0232f',
  CREAM = '#f6e6c4',
  BLUE = '#1f56a4',
  GOLD = '#f0b434',
  GREENS = '#2f8a55',
  WINE = '#7a1f4a',
  SKY = '#6fb7d6',
  WOOD = '#9a6236',
  DARK = '#5d3a22';
const PAIRS = [[RED, CREAM], [BLUE, CREAM], [GOLD, RED], [GREENS, CREAM], [WINE, GOLD], [SKY, CREAM], [BLUE, GOLD]]; // prettier-ignore

// the country round it: flat where people are, then hills
export function height(x, z) {
  const r = hypot(x * 1.15, z),
    far = ease((r - 95) / 240);
  const hills =
    26 * sin(x * 0.011 + 1.2) * cos(z * 0.009 - 0.4) +
    14 * sin(x * 0.027 + z * 0.019) +
    6 * sin(x * 0.06 - z * 0.05);
  const mount = 62 * Math.exp(-(((x - 74) / 88) ** 2 + ((z + 400) / 80) ** 2)),
    behind =
      74 *
      ease((r - 420) / 500) *
      (0.75 + 0.35 * sin(Math.atan2(z, x) * 5 + 1) + 0.2 * sin(Math.atan2(z, x) * 13));
  return far * (12 + hills * 0.62) + mount + behind - 0.02;
}

export function* field(g, { fine }) {
  const dice = random(5),
    seats = [], // people: [x, y, z, which way they look, how excited they get]
    cloth = [], // flags and hangings, see flags.js
    trees = [];
  const pole = (x, z, high, thick = 0.05, y = 0) => {
    g.look({ a: DARK, b: DARK, kind: MATT, gloss: 0.3, how: 0, joint: 0, other: 0, share: 0 });
    g.pipe([[x, y, z], [x, y + high, z]], thick, { round: fine ? 8 : 5, ends: false }); // prettier-ignore
    g.look({ a: GOLD, kind: METAL, gloss: 0.8 });
    g.egg([x, y + high + thick, z], [thick * 1.9, thick * 2.2, thick * 1.9], { fine: fine ? 8 : 5 });
  };
  g.at();
  g.group('field');
  /* the barrier: planks behind painted cloth, a bar on top */
  g.look({ a: WOOD, b: DARK, kind: MATT, gloss: 0.25, how: 0, joint: 0, other: 0, share: 0 });
  g.box([BARRIER - 0.05, 0, -LONG], [BARRIER + 0.05, 1.3, LONG]);
  for (let i = 0, z = -LONG; z < LONG; i++, z += 2) {
    const [a, b] = [RED, CREAM, BLUE, CREAM].slice((i % 2) * 2);
    g.look({ a: i % 2 ? BLUE : RED, b: i % 2 ? GOLD : CREAM, kind: CLOTH, how: i % 2 ? PATTERNS.semy : PATTERNS.stripes, gloss: 0.2 }); // prettier-ignore
    for (const s of [-1, 1]) {
      const n = fine ? 10 : 3;
      g.net(1, n, (v, u) => {
        const w = u * 2 * PI * 2;
        return [[BARRIER + s * (0.085 + 0.03 * sin(w) * (1.2 - v)), 1.34 - v * 1.16 - 0.05 * sin(u * PI), z + u * 2], [s, 0, -0.35 * cos(w)]]; // prettier-ignore
      });
    }
    void [a, b];
  }
  g.look({ a: GOLD, kind: MATT, how: 0, gloss: 0.6 });
  g.pipe([[BARRIER, 1.37, -LONG], [BARRIER, 1.37, LONG]], 0.075, { round: fine ? 10 : 6 }); // prettier-ignore
  for (let z = -LONG; z <= LONG; z += 8) {
    g.look({ a: DARK, kind: MATT, gloss: 0.3 });
    g.box([BARRIER - 0.09, 0, z - 0.08], [BARRIER + 0.09, 1.62, z + 0.08]);
    g.look({ a: RED, gloss: 0.6 });
    g.egg([BARRIER, 1.72, z], [0.12, 0.13, 0.12], { fine: fine ? 10 : 6 });
  }
  yield;
  /* rails, with cloth over them */
  for (const [x, s] of [
    [-5.3, 1],
    [3.7, -1],
  ]) {
    for (let i = 0, z = -56; z < 56; i++, z += 4) {
      const [a, b] = PAIRS[(i * 3 + (s > 0 ? 1 : 0)) % PAIRS.length];
      g.look({
        a,
        b,
        kind: CLOTH,
        how: [PATTERNS.stripes, PATTERNS.lozenge, PATTERNS.chequer][i % 3],
        gloss: 0.2,
      });
      const n = fine ? 12 : 4;
      g.net(1, n, (v, u) => [
        [x + s * (0.05 + 0.04 * sin(u * TAU * 2) * (0.4 + v)), 1.12 - 0.86 * v, z + 0.1 + u * 3.8],
        [s, 0.1, -0.4 * cos(u * TAU * 2)],
      ]);
      g.look({ a: WOOD, kind: MATT, how: 0, gloss: 0.3 });
      g.box([x - 0.06, 0, z - 0.06], [x + 0.06, 1.24, z + 0.06]);
    }
    g.pipe([[x, 1.16, -56], [x, 1.16, 56]], 0.055, { round: 6 }); // prettier-ignore
  }
  yield;
  /* the stands */
  const stand = (x, s, z0, z1, rows, pair) => {
    const deep = 0.95,
      rise = 0.62;
    for (let i = 0; i < rows; i++) {
      const a = x + s * i * deep,
        b = a + s * deep,
        y = 0.75 + i * rise;
      g.look({ a: i % 2 ? '#a9713f' : '#8f5a30', kind: MATT, how: 0, gloss: 0.2 });
      g.box([Math.min(a, b), 0, z0], [Math.max(a, b), y, z1]);
      for (let z = z0 + 0.4; z < z1 - 0.3; z += 0.56 + 0.12 * dice())
        if (dice() < (fine ? 0.96 : 0.5))
          seats.push([a + s * (0.5 + 0.12 * dice()), y, z, s > 0 ? -PI / 2 : PI / 2, dice()]);
    }
    // an awning in stripes, higher in front, and a frill along its edge
    const back = x + s * (rows * deep + 0.2),
      front = x - s * 0.5,
      top = 0.75 + rows * rise,
      n = Math.round((z1 - z0) / 1.1);
    for (let k = 0; k < n; k++) {
      const a = mix(z0, z1, k / n),
        b = mix(z0, z1, (k + 1) / n);
      g.look({ a: pair[k % 2], b: pair[k % 2], kind: THIN, how: 0, gloss: 0.2 });
      g.net(fine ? 5 : 2, fine ? 3 : 1, (v, u) => [
        [
          mix(front, back, v),
          mix(top + 2.5, top + 2.0, v) - 0.34 * sin(v * PI) - 0.05 * sin(u * PI),
          mix(a, b, u),
        ],
        [s * (0.12 - 0.4 * cos(v * PI)), 1, 0.1 * cos(u * PI)],
      ]);
      g.net(1, fine ? 5 : 3, (v, u) => [
        [front - s * 0.02, top + 2.5 - v * (0.22 + 0.3 * sin(u * PI)), mix(a, b, u)],
        [-s, 0, 0],
      ]);
    }
    for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / Math.max(2, Math.round((z1 - z0) / 7))) {
      pole(front, z, top + 2.75, 0.06);
      cloth.push({ at: [front, top + 2.7, z], size: [1.5, 0.62], yaw: 0, look: PAIRS[Math.floor(dice() * 7)], how: Math.floor(dice() * 7) + 1, shape: 1 }); // prettier-ignore
    }
  };
  stand(-6.8, -1, -50, -12, 5, [RED, CREAM]);
  stand(-6.8, -1, 12, 50, 5, [RED, CREAM]);
  stand(5.2, 1, -48, -4, 4, [BLUE, CREAM]);
  stand(5.2, 1, 4, 48, 4, [BLUE, CREAM]);
  yield;
  /* the box in the middle, with a roof like a crown */
  g.look({ a: '#8a2230', b: GOLD, kind: CLOTH, how: PATTERNS.semy, gloss: 0.25 });
  g.box([-11, 0, -8], [-7, 2.3, 8]);
  for (let k = 0; k < 8; k++) {
    const z = -8 + k * 2;
    for (const x of [-7.1, -11]) pole(x, z + 1, 4.4, 0.08, 2.2);
  }
  for (let k = 0; k < 16; k++) {
    g.look({ a: k % 2 ? GOLD : '#8a2230', b: CREAM, kind: THIN, how: 0, gloss: 0.3 });
    const a = k - 8,
      roof = (v) => [mix(-6.7, -9, v), 6.5 + 2.6 * v ** 1.7];
    g.net(fine ? 6 : 3, 1, (v, u) => [
      [...roof(v), a + u],
      [0.9 - v * 0.4, 0.7, 0],
    ]);
    g.net(1, fine ? 4 : 2, (v, u) => [
      [-6.68, 6.5 - v * (0.3 + 0.4 * sin(u * PI)), a + u],
      [1, 0, 0],
    ]);
    g.net(1, 1, (v, u) => [
      [mix(-9, -11.3, v), 9.1 - 2.6 * v, a + u],
      [-0.8, 0.6, 0],
    ]);
  }
  for (let i = 0; i < 26; i++)
    seats.push([-7.8 - (i % 2) * 1.1, 2.3 + (i % 2) * 0.4, -7 + i * 0.56, PI / 2, dice()]);
  for (const z of [-8, 0, 8]) {
    pole(-9, z, 2.4, 0.07, 9);
    cloth.push({
      at: [-9, 11.3, z],
      size: [3.4, 1.3],
      yaw: 0,
      look: [RED, GOLD],
      how: PATTERNS.quarter,
      shape: 1,
    });
  }
  yield;
  /* pavilions */
  const tent = (x, z, r, high, pair, spin = 0) => {
    const wall = r * 0.78,
      y0 = height(x, z);
    g.at([x, y0, z], spin);
    const slices = fine ? 16 : 12;
    g.lathe([[0.05, high], [r * 0.16, high * 0.88], [r * 0.42, high * 0.68], [r * 0.76, high * 0.51], [r * 1.06, high * 0.42]], { round: slices, sag: 0.045, each: (k) => ({ a: pair[k % 2], b: pair[k % 2], kind: THIN, how: 0, gloss: 0.2, joint: 0, other: 0, share: 0 }) }); // prettier-ignore
    g.lathe([[r * 1.065, high * 0.42, 0], [r * 1.07, high * 0.36, 0]], { round: slices, wave: 0.12 * r, each: (k) => ({ a: pair[(k + 1) % 2] }) }); // prettier-ignore
    g.lathe([[wall, high * 0.45], [wall * 1.03, high * 0.2], [wall * 1.12, 0]], { round: slices, sag: 0.03, each: (k) => ({ a: pair[k % 2] }) }); // prettier-ignore
    // the way in: dark, with the cloth drawn aside
    g.look({ a: '#1c0f14', kind: MATT, gloss: 0 });
    g.net(3, 3, (v, u) => {
      const w = PI / 2 + (u - 0.5) * 0.62 * (0.25 + 0.75 * v);
      return [
        [wall * 1.13 * cos(w), high * 0.37 * (1 - v), wall * 1.13 * sin(w)],
        [cos(w), 0, sin(w)],
      ];
    });
    g.look({ a: GOLD, kind: METAL, gloss: 0.8 });
    g.egg([0, high + 0.12, 0], [0.17, 0.2, 0.17], { fine: 6 });
    g.at();
    pole(x, z, 1.7, 0.045, y0 + high);
    cloth.push({ at: [x, y0 + high + 1.65, z], size: [1.9, 0.6], yaw: 0, look: [pair[0], GOLD], how: Math.floor(dice() * 6) + 1, shape: 1 }); // prettier-ignore
    if (!fine) return;
    // ropes and pegs
    g.look({ a: '#d9c59a', kind: MATT, gloss: 0.1 });
    for (let k = 0; k < 8; k++) {
      const w = (k / 8) * TAU + 0.2;
      g.pipe([[x + r * 1.04 * cos(w), y0 + high * 0.41, z + r * 1.04 * sin(w)], [x + r * 1.75 * cos(w), y0, z + r * 1.75 * sin(w)]], 0.014, { round: 3, ends: false }); // prettier-ignore
    }
  };
  for (const [x, z, r, h, p, s] of [
    [-2.6, -68, 3.3, 7.4, 1, 0], [5.4, -64, 2.7, 6, 3, -0.4], [-9.8, -65, 2.8, 6.2, 5, 0.4], [12.5, -70, 3.4, 7.2, 3, -0.4], [-17.5, -69, 3.2, 7, 4, 0.4],
    [2.4, -80, 3.6, 8.6, 6, 0], [-7.6, -83, 3.4, 8, 5, 0.1], [20.5, -77, 3.2, 6.8, 2, -0.5], [10.5, -88, 3.8, 8.8, 0, -0.1], [-15.8, -88, 3.7, 8.6, 1, 0.2], [-26, -76, 3.2, 7, 3, 0.5], [28, -90, 3.8, 8.4, 4, -0.3],
    [-11.5, 67, 3.1, 7, 3, PI], [14.5, 72, 3.3, 7.4, 2, PI], [-19, 76, 3.2, 7.4, 0, PI], [24, 80, 3.3, 7.4, 1, PI],
  ]) { tent(x, z, r, h, PAIRS[p], s); yield; } // prettier-ignore
  /* an arch at each end, where the riders come in */
  for (const z of [-55.5, 55.5]) {
    for (const x of [-4.6, 3.0]) {
      g.look({ a: CREAM, b: RED, kind: CLOTH, how: PATTERNS.bars, gloss: 0.3 });
      g.box([x - 0.35, 0, z - 0.35], [x + 0.35, 5.4, z + 0.35]);
      g.look({ a: GOLD, kind: MATT, how: 0, gloss: 0.6 });
      g.box([x - 0.45, 5.4, z - 0.45], [x + 0.45, 5.7, z + 0.45]);
      pole(x, z, 2.2, 0.06, 5.7);
      cloth.push({
        at: [x, 7.8, z],
        size: [2.6, 1.0],
        yaw: 0,
        look: [RED, GOLD],
        how: PATTERNS.chevron,
        shape: 1,
      });
    }
    g.look({ a: RED, b: GOLD, kind: CLOTH, how: PATTERNS.semy, gloss: 0.3 });
    g.net(1, 24, (v, u) => [[mix(-4.6, 3.0, u), 5.2 - v * (0.7 + 0.5 * (2 * u - 1) ** 2 + 0.14 * Math.abs(sin(u * PI * 7))), z], [0, 0, 1]]); // prettier-ignore
    g.look({ a: GOLD, kind: MATT, how: 0, gloss: 0.6 });
    g.pipe([[-4.6, 5.25, z], [3.0, 5.25, z]], 0.09, { round: 6 }); // prettier-ignore
  }
  yield;
  /* gonfalons on the rails, and strings of small flags across the lists */
  for (let i = 0, z = -48; z <= 48; i++, z += 12)
    for (const [x, s] of [
      [-5.75, 1],
      [4.15, -1],
    ]) {
      pole(x, z, 5.6, 0.055);
      cloth.push({ at: [x, 5.4, z], size: [2.5, 0.95], yaw: s, look: PAIRS[(i * 2 + (s > 0 ? 3 : 0)) % 7], how: ((i + (s > 0 ? 2 : 0)) % 7) + 1, shape: 1 }); // prettier-ignore
    }
  for (let z = -42; z <= 42; z += 12) {
    const from = [-5.75, 5.3, z],
      to = [4.15, 5.3, z],
      n = fine ? 15 : 9;
    const on = (u) => [mix(from[0], to[0], u), 5.3 - 1.0 * (1 - (2 * u - 1) ** 2), z];
    g.look({ a: '#e8d6ac', kind: MATT, gloss: 0.1 });
    g.pipe(Array.from({ length: 9 }, (_, i) => on(i / 8)), 0.013, { round: 3, ends: false }); // prettier-ignore
    for (let k = 0; k < n; k++)
      cloth.push({ at: on((k + 0.5) / n), size: [0.42, 0.34], yaw: 0, look: [PAIRS[k % 7][0], PAIRS[k % 7][0]], how: 0, shape: 2 }); // prettier-ignore
  }
  yield;
  castle(g, fine);
  yield;
  // woods on the hills, a few trees near the tents
  for (let i = 0; i < (fine ? 1500 : 420); i++) {
    const a = dice() * TAU,
      r = 105 + 520 * dice() ** 1.5,
      x = r * cos(a),
      z = r * sin(a);
    if (sin(x * 0.021 + 2) + cos(z * 0.017) + 0.6 * sin(x * 0.05 - z * 0.04) < 0.15) continue;
    if (hypot(x - 74, (z + 390) * 0.9) < 62) continue;
    trees.push([x, height(x, z), z, 5 + 5 * dice(), dice()]);
  }
  for (const [x, z, s] of [[-36, -62, 11], [38, -68, 12], [-31, -98, 13], [44, -100, 13], [-34, 60, 12], [36, 64, 11], [-24, 48, 9], [21, -52, 9], [25, 40, 10], [-23, -44, 9], [20, 58, 8]]) trees.push([x, 0, z, s, dice()]); // prettier-ignore
  g.group('');
  return { seats, cloth, trees };
}

function castle(g, fine) {
  const x0 = 74,
    z0 = -398,
    y0 = height(x0, z0) - 3,
    stone = { a: '#e9d8b8', b: '#c9b08a', kind: STONE, how: 0, gloss: 0.1, joint: 0, other: 0, share: 0 },
    r = fine ? 14 : 9;
  const tower = (x, z, wide, high, roof, colour = '#28558f') => {
    g.at([x0 + x, y0, z0 + z]);
    g.look(stone);
    g.lathe([[wide * 1.18, high], [wide * 1.18, high * 0.93], [wide, high * 0.89], [wide, high * 0.4], [wide * 1.08, 0]], { round: r }); // prettier-ignore
    for (let k = 0; k < r; k += 2) {
      const a = (k / r) * TAU;
      g.egg([wide * 1.1 * cos(a), high + 0.6, wide * 1.1 * sin(a)], [wide * 0.2, 1.1, wide * 0.2], {
        square: 0.5,
        fine: 4,
      });
    }
    g.look({ a: '#3a2c30', kind: MATT });
    for (const [a, h] of [[1.2, 0.72], [1.9, 0.55], [1.55, 0.8]]) g.egg([wide * cos(a), high * h, wide * sin(a)], [0.7, 1.7, 0.7], { fine: 4 }); // prettier-ignore
    if (roof) {
      g.look({ a: colour, b: colour, kind: MATT, gloss: 0.35 });
      g.lathe([[0.1, high + roof], [wide * 0.5, high + roof * 0.5], [wide * 1.0, high + roof * 0.14], [wide * 1.3, high + 0.4]], { round: r }); // prettier-ignore
      g.look({ a: GOLD, kind: LAMP, how: 40 });
      g.egg([0, high + roof + 0.6, 0], [0.6, 0.9, 0.6], { fine: 5 });
    }
    g.at();
  };
  const wall = (x, z, x1, z1, high) => {
    g.look(stone);
    const l = hypot(x1 - x, z1 - z),
      n = Math.round(l / 5);
    const a = Math.atan2(-(z1 - z), x1 - x);
    g.at([x0 + x, y0, z0 + z], a);
    g.box([0, -14, -2], [l, high, 2]);
    for (let i = 0; i < n; i++) g.box([(i * l) / n, high, 0.8], [((i + 0.55) * l) / n, high + 2, 2]);
    g.at();
  };
  wall(-46, 14, -14, 30, 17);
  wall(-14, 30, 24, 28, 17);
  wall(24, 28, 50, 8, 17);
  tower(-46, 14, 7, 31, 17);
  tower(-14, 30, 6, 29, 15, '#a8323a');
  tower(24, 28, 6, 29, 15, '#a8323a');
  tower(50, 8, 7.4, 33, 18);
  tower(-22, -4, 8, 47, 22);
  tower(4, -8, 11, 58, 0);
  tower(8, -10, 6, 76, 26);
  tower(30, -6, 6.6, 52, 21, '#a8323a');
  g.look(stone);
  g.at([x0 - 6, y0, z0]);
  g.box([-20, 0, -12], [32, 34, 6]);
  g.look({ a: '#28558f', b: '#28558f', kind: MATT, gloss: 0.35 });
  g.net(1, 1, (v, u) => [
    [mix(-22, 34, u), mix(34, 48, v), mix(8, -3, v)],
    [0, 0.6, 0.8],
  ]);
  g.at();
}
export { PAIRS, GREEN };
