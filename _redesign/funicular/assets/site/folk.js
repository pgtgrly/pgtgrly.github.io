/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who rides: Botch and Fetch, who work here, and eight who only want a lift. Each stands on 0, looks down into the valley, is
// about two metres and a half high, and is made of a body and what it can move: an arm, a tail.
import { Build } from './build.js';
import { PLANKS } from './skins.js';
import { PI, cos, sin } from './paintbox.js';

const NAVY = 0x1f3f63,
  BRASS = 0xf2b549,
  SKIN = 0xf0b48a,
  DARK = 0x1b2530;

function cap(b, y, r, z = 0) {
  b.ink(NAVY, { gloss: 0.3 }).lathe(
    [0, y, z],
    [0, 1, 0],
    [
      [r, 0],
      [r, r * 0.42],
      [r * 1.22, r * 0.68],
      [r * 1.1, r * 0.86],
      [0, r * 0.94],
    ],
    14,
  );
  b.ink(0xd8402a, { gloss: 0.3 }).lathe(
    [0, y, z],
    [0, 1, 0],
    [
      [r * 1.02, r * 0.06],
      [r * 1.03, r * 0.3],
    ],
    14,
  );
  b.ink(DARK, { gloss: 0.8 }).box(0, y + r * 0.05, z + r * 1.05, r * 1.4, r * 0.1, r * 0.7, {
    cut: r * 0.04,
  });
  b.ink(BRASS, { gloss: 1 }).ball(0, y + r * 0.56, z + r * 1.12, r * 0.17, 8);
}
const face = (b, y, z, gap = 0.13, r = 0.045) => {
  b.ink(DARK, { gloss: 0.9 });
  for (const s of [-1, 1]) b.ball(s * gap, y, z, r, 6);
};
// a person from the shoulders to the feet
function person(b, coat, legs = 0x33424f, wide = 0.42) {
  b.ink(legs);
  for (const s of [-1, 1]) b.rod([s * 0.17, 0, 0], [s * 0.17, 0.85, 0], 0.14, 6);
  b.ink(DARK);
  for (const s of [-1, 1]) b.egg(s * 0.17, 0.08, 0.08, 0.16, 0.1, 0.24, 6);
  b.ink(coat, { gloss: 0.15 }).lathe(
    [0, 0.72, 0],
    [0, 1, 0],
    [
      [0, 0],
      [wide, 0.02],
      [wide * 1.02, 0.4],
      [wide * 0.86, 0.82],
      [0.16, 1.02],
      [0, 1.02],
    ],
    12,
  );
  b.ink(SKIN).egg(0, 2.0, 0.02, 0.29, 0.32, 0.29, 10);
  face(b, 2.04, 0.28);
}
// an arm from its shoulder, hanging down
const arm = (b, colour, hand = SKIN, long = 0.72, r = 0.11) => {
  b.ink(colour, { gloss: 0.15 }).rod([0, 0, 0], [0, -long, 0], r, 6, r * 0.86);
  b.ink(hand).ball(0, -long - 0.05, 0, r * 1.25, 8);
};

const WHO = {
  // a big round head that is mostly a dark screen, two tall pale eyes, one bent antenna
  botch(b, a) {
    const orange = 0xff7d2b,
      steel = 0x71828d;
    b.ink(steel, { gloss: 0.7 });
    for (const s of [-1, 1]) b.rod([s * 0.22, 0, 0], [s * 0.22, 0.46, 0], 0.09, 6);
    b.ink(0x3a4a55, { gloss: 0.4 });
    for (const s of [-1, 1]) b.egg(s * 0.23, 0.08, 0.08, 0.19, 0.11, 0.27, 8);
    b.ink(orange, { gloss: 0.6, glow: 0.3 }).egg(0, 0.72, 0, 0.5, 0.44, 0.38, 14);
    b.ink(NAVY, { gloss: 0.3 }).lathe([0, 0.62, 0], [0, 1, 0], [[0.51, -0.14], [0.53, 0], [0.51, 0.14]], 16); // prettier-ignore
    b.ink(BRASS, { gloss: 1 });
    for (const x of [-0.13, 0.13]) b.ball(x, 0.66, 0.47, 0.055, 6);
    b.ink(steel, { gloss: 0.7 }).rod([0, 1.0, 0], [0, 1.2, 0], 0.13, 8);
    b.ink(orange, { gloss: 0.7, glow: 0.5 }).egg(0, 1.84, 0, 0.92, 0.8, 0.74, 20);
    b.ink(0x0f1d28, { gloss: 1 }).egg(0, 1.8, 0.24, 0.66, 0.5, 0.6, 20);
    b.ink(0xe6fdff, { glow: 1 });
    for (const s of [-1, 1]) b.egg(s * 0.25, 1.83, 0.79, 0.105, 0.23, 0.07, 10);
    b.ink(steel, { gloss: 0.7 });
    for (const s of [-1, 1]) b.lathe([s * 0.88, 1.8, 0], [s, 0, 0], [[0.24, 0], [0.24, 0.1], [0, 0.13]], 12); // prettier-ignore
    cap(b, 2.5, 0.42, 0.02);
    b.ink(steel, { gloss: 0.8 }).rod([-0.5, 2.44, -0.1], [-0.62, 2.98, -0.1], 0.045, 6);
    b.rod([-0.62, 2.98, -0.1], [-0.98, 3.12, -0.1], 0.045, 6);
    b.ink(0xffd467, { glow: 1 }).ball(-1.02, 3.14, -0.1, 0.14, 10);
    arm(a, steel, orange, 0.66, 0.095);
    a.ink(orange, { gloss: 0.6, glow: 0.3 }).egg(0, -0.78, 0, 0.2, 0.2, 0.13, 8);
    return { at: [0.5, 0.92, 0.12], both: true };
  },
  // his dog: ivory and dark teal, a small screen, one ear that hangs, an orange collar, a tail of bent wire
  fetch(b, a, c) {
    const ivory = 0xfff3d8,
      teal = 0x1f7f80;
    b.ink(ivory, { glow: 0.28 }).egg(0, 0.8, -0.05, 0.46, 0.62, 0.42, 14);
    b.ink(teal, { gloss: 0.3 }).egg(0, 0.72, -0.16, 0.5, 0.42, 0.4, 12);
    b.ink(ivory, { glow: 0.28 });
    for (const s of [-1, 1]) {
      b.egg(s * 0.24, 0.1, 0.3, 0.17, 0.12, 0.24, 8);
      b.egg(s * 0.4, 0.24, -0.04, 0.2, 0.28, 0.32, 8);
    }
    b.ink(0xff7a2e, { gloss: 0.4, glow: 0.3 }).lathe([0, 1.26, 0.03], [0, 1, 0.1], [[0.36, -0.09], [0.4, 0], [0.36, 0.09]], 16); // prettier-ignore
    b.ink(BRASS, { gloss: 1 }).ball(0, 1.12, 0.42, 0.11, 8);
    b.ink(ivory, { glow: 0.3 }).egg(0, 1.86, 0.04, 0.7, 0.6, 0.56, 18);
    b.egg(0, 1.62, 0.54, 0.34, 0.24, 0.32, 12);
    b.ink(DARK, { gloss: 1 }).egg(0, 1.74, 0.85, 0.13, 0.1, 0.08, 8);
    b.ink(0x0f1d28, { gloss: 1 }).egg(0, 2.0, 0.2, 0.52, 0.3, 0.45, 16);
    b.ink(0xe6fdff, { glow: 1 });
    for (const s of [-1, 1]) b.egg(s * 0.2, 2.02, 0.59, 0.075, 0.13, 0.06, 8);
    // one ear hangs, the other one stands
    b.ink(teal, { gloss: 0.3 }).egg(0.72, 1.72, 0.02, 0.15, 0.52, 0.28, 10);
    b.egg(-0.52, 2.44, -0.04, 0.17, 0.38, 0.12, 10);
    cap(b, 2.36, 0.33, 0.06);
    a.ink(0x51626c, { gloss: 0.8 }).rod([0, 0, 0], [0, 0.5, -0.2], 0.05, 6);
    a.rod([0, 0.5, -0.2], [0.26, 0.74, -0.3], 0.05, 6);
    a.ink(teal).ball(0.28, 0.78, -0.3, 0.11, 7);
    c.ink(ivory, { glow: 0.28 }).rod([0, 0, 0], [0, -0.62, 0], 0.13, 8, 0.11);
    c.egg(0, -0.72, 0, 0.2, 0.2, 0.14, 8);
    c.ink(teal);
    for (const x of [-0.09, 0, 0.09]) c.ball(x, -0.82, 0.1, 0.04, 6);
    return { at: [0, 0.6, -0.4], paws: [0.4, 1.02, 0.18], wags: true };
  },
  goat(b, a) {
    const wool = 0xf6efe0;
    b.ink(wool).egg(0, 1.0, -0.2, 0.44, 0.56, 0.62, 10);
    for (const s of [-1, 1])
      for (const z of [0.2, -0.55]) b.rod([s * 0.22, 0.7, z], [s * 0.22, 0, z], 0.09, 6);
    b.rod([0, 1.2, 0.2], [0, 1.9, 0.42], 0.2, 8, 0.17);
    b.egg(0, 2.0, 0.5, 0.21, 0.23, 0.32, 9);
    b.egg(0, 1.68, 0.72, 0.07, 0.2, 0.06, 6);
    b.ink(0xe8c0a8).egg(0, 1.92, 0.8, 0.12, 0.1, 0.08, 7);
    b.ink(DARK, { gloss: 1 });
    for (const s of [-1, 1]) b.ball(s * 0.17, 2.08, 0.66, 0.045, 6);
    b.ink(wool);
    for (const s of [-1, 1]) b.egg(s * 0.34, 2.02, 0.36, 0.2, 0.07, 0.09, 6);
    b.ink(0x8d7452, { gloss: 0.4 });
    for (const s of [-1, 1]) {
      let p = [s * 0.1, 2.18, 0.4];
      for (let i = 1; i <= 4; i++) {
        const q = [s * (0.1 + i * 0.05), 2.18 + 0.52 * sin(i * 0.42), 0.4 - 0.4 * (1 - cos(i * 0.5))];
        b.rod(p, q, 0.075 - i * 0.012, 5, 0.063 - i * 0.012);
        p = q;
      }
    }
    b.ink(0xc33a22).lathe(
      [0, 1.5, 0.3],
      [0, 1, 0.3],
      [
        [0.22, -0.05],
        [0.24, 0.05],
      ],
      10,
    );
    a.ink(BRASS, { gloss: 1 }).lathe(
      [0, -0.32, 0],
      [0, 1, 0],
      [
        [0.17, 0],
        [0.14, 0.18],
        [0.06, 0.28],
        [0, 0.3],
      ],
      10,
    );
    return { at: [0, 1.5, 0.56], swings: true };
  },
  skier(b, a) {
    person(b, 0x2f8f8a, 0x1f3f63);
    b.ink(0xf4d14e, { gloss: 0.9 }).box(0, 2.06, 0.25, 0.46, 0.17, 0.12, { cut: 0.04 });
    b.ink(0xe2432b).lathe(
      [0, 2.12, 0],
      [0, 1, 0],
      [
        [0.31, 0],
        [0.32, 0.1],
        [0.24, 0.32],
        [0, 0.44],
      ],
      12,
    );
    b.ink(0xffffff).lathe(
      [0, 2.12, 0],
      [0, 1, 0],
      [
        [0.33, -0.05],
        [0.35, 0.03],
        [0.33, 0.1],
      ],
      12,
    );
    b.ball(0, 2.62, 0, 0.12, 8);
    // two skis that are longer than he is
    b.ink(0xe2432b, { gloss: 0.7 });
    for (const x of [0.52, 0.68]) {
      b.box(x, 1.5, -0.05, 0.12, 2.9, 0.05);
      b.rod([x, 2.92, -0.05], [x, 3.16, 0.1], 0.06, 5);
    }
    arm(a, 0x2f8f8a, 0xf4d14e);
    return { at: [-0.44, 1.56, 0] };
  },
  cheese(b, a) {
    person(b, 0x9a4c86, 0x9a4c86, 0.5);
    b.ink(0xfff3d8).box(0, 1.0, 0.44, 0.5, 0.6, 0.06, { cut: 0.02 });
    b.ink(0xe2432b).egg(0, 2.08, -0.05, 0.34, 0.35, 0.32, 10);
    b.ink(SKIN).egg(0, 2.0, 0.1, 0.25, 0.27, 0.25, 9);
    face(b, 2.03, 0.33, 0.1);
    // a whole wheel of cheese with a piece missing
    const n = 14,
      rim = [];
    for (let i = 0; i <= n; i++)
      rim.push([0.52 * cos(0.5 + (i / n) * (PI * 2 - 0.9)), 0.52 * sin(0.5 + (i / n) * (PI * 2 - 0.9))]);
    b.ink(0xf7c548, { gloss: 0.4 }).cut([[[0, 0], ...rim]], 0, 1.28, 0.42, 0.72, 1, 0.04);
    b.ink(0xd99a2b);
    for (const [x, y] of [
      [-0.2, 0.2],
      [0.06, -0.24],
      [-0.26, -0.12],
      [0.1, 0.32],
    ])
      b.lathe(
        [x, 1.28 + y, 0.715],
        [0, 0, 1],
        [
          [0.07, 0],
          [0, 0.012],
        ],
        8,
      );
    arm(a, 0x9a4c86);
    return { at: [0.5, 1.56, 0] };
  },
  horn(b, a) {
    person(b, 0x3a5b3c, 0x7a5a3a);
    b.ink(0x3a5b3c).lathe(
      [0, 2.2, 0],
      [0, 1, 0],
      [
        [0.48, 0],
        [0.46, 0.05],
        [0.26, 0.08],
        [0.22, 0.3],
        [0, 0.32],
      ],
      14,
    );
    b.ink(0xffffff).rod([0.22, 2.3, 0], [0.34, 2.72, -0.08], 0.05, 5, 0.01);
    b.ink(0xb98a4a).egg(0, 1.82, 0.22, 0.2, 0.2, 0.14, 8);
    // his horn is so long that its end hangs over the wall
    let p = [0, 1.86, 0.34];
    b.ink(0xc98d4c, { skin: PLANKS, gloss: 0.4, fine: 0.6 });
    for (let i = 1; i <= 8; i++) {
      const t = i / 8,
        q = [0.34 * t, 1.86 - 0.74 * t + (t > 0.8 ? (t - 0.8) * 2.2 : 0), 0.34 + 2.0 * t];
      b.rod(p, q, 0.05 + 0.13 * ((i - 1) / 8) ** 1.6, 8, 0.05 + (i === 8 ? 0.2 : 0.13 * t ** 1.6));
      p = q;
    }
    arm(a, 0x3a5b3c, SKIN, 0.6);
    return { at: [-0.4, 1.56, 0.1], toots: true };
  },
  snowman(b, a) {
    b.ink(0xffffff).egg(0, 0.6, 0, 0.66, 0.62, 0.62, 12);
    b.egg(0, 1.42, 0, 0.48, 0.46, 0.46, 12);
    b.egg(0, 2.04, 0, 0.34, 0.33, 0.33, 12);
    face(b, 2.12, 0.3, 0.12, 0.05);
    for (const y of [1.6, 1.4, 1.2]) b.ball(0, y, 0.45, 0.055, 6);
    b.ink(0xff8a2e).rod([0, 2.0, 0.28], [0.04, 1.96, 0.82], 0.075, 6, 0.012);
    b.ink(DARK, { gloss: 0.5 }).lathe(
      [0, 2.28, 0],
      [0, 1, 0],
      [
        [0, 0],
        [0.42, 0],
        [0.42, 0.06],
        [0.26, 0.07],
        [0.27, 0.5],
        [0, 0.5],
      ],
      14,
    );
    b.ink(0xd8402a).lathe(
      [0, 1.76, 0],
      [0, 1, 0],
      [
        [0.36, -0.07],
        [0.4, 0],
        [0.36, 0.08],
      ],
      12,
    );
    b.box(0.2, 1.52, 0.4, 0.16, 0.5, 0.06, { cut: 0.02 });
    a.ink(0x6b4a30).rod([0, 0, 0], [0.1, -0.74, 0], 0.045, 5);
    a.rod([0.06, -0.5, 0], [0.28, -0.72, 0.06], 0.03, 4);
    return { at: [0.44, 1.5, 0], both: true };
  },
  cow(b, a) {
    const coat = 0xb06b3a,
      muzzle = 0xf4d9bd;
    b.ink(coat).egg(0, 1.1, -0.5, 0.6, 0.62, 0.95, 12);
    for (const s of [-1, 1])
      for (const z of [0.1, -1.05]) b.rod([s * 0.34, 0.8, z], [s * 0.34, 0, z], 0.12, 6);
    b.rod([0, 1.3, 0.1], [0, 1.86, 0.4], 0.3, 9, 0.26);
    b.egg(0, 1.98, 0.5, 0.33, 0.34, 0.36, 10);
    b.ink(muzzle).egg(0, 1.8, 0.84, 0.26, 0.2, 0.2, 9);
    b.ink(DARK);
    for (const s of [-1, 1]) {
      b.ball(s * 0.1, 1.82, 1.03, 0.035, 5);
      b.egg(s * 0.24, 2.08, 0.76, 0.055, 0.075, 0.05, 6);
    }
    b.ink(coat);
    for (const s of [-1, 1]) b.egg(s * 0.46, 2.06, 0.4, 0.24, 0.09, 0.13, 7);
    b.ink(0xfff3d8, { gloss: 0.5 });
    for (const s of [-1, 1]) {
      b.rod([s * 0.2, 2.24, 0.4], [s * 0.4, 2.4, 0.4], 0.07, 5, 0.05);
      b.rod([s * 0.4, 2.4, 0.4], [s * 0.42, 2.66, 0.42], 0.05, 5, 0.015);
    }
    b.ink(0xffffff).egg(0, 2.14, 0.72, 0.11, 0.2, 0.13, 7);
    // flowers, because it is on its way up to the summer
    for (let i = 0; i < 5; i++)
      b.ink([0xf4d14e, 0xe2432b, 0xffffff][i % 3]).ball(
        (i - 2) * 0.12,
        2.36 - Math.abs(i - 2) * 0.03,
        0.56,
        0.08,
        6,
      );
    b.ink(0x33424f).lathe(
      [0, 1.52, 0.24],
      [0, 1, 0.5],
      [
        [0.34, -0.05],
        [0.36, 0.05],
      ],
      10,
    );
    a.ink(BRASS, { gloss: 1 }).lathe(
      [0, -0.5, 0],
      [0, 1, 0],
      [
        [0.24, 0],
        [0.22, 0.22],
        [0.12, 0.4],
        [0, 0.42],
      ],
      10,
    );
    return { at: [0, 1.5, 0.66], swings: true };
  },
  balloon(b, a) {
    // a child
    b.in({ o: [0, 0, 0], x: [0.84, 0, 0], y: [0, 0.84, 0], z: [0, 0, 0.84] }, () => {
      person(b, 0xf4b942, 0x2f8f8a);
      b.ink(0x2f8f8a).lathe(
        [0, 2.12, 0],
        [0, 1, 0],
        [
          [0.32, 0],
          [0.33, 0.1],
          [0.24, 0.32],
          [0, 0.42],
        ],
        12,
      );
      b.ink(0xffffff).ball(0, 2.58, 0, 0.11, 7);
    });
    a.ink(0xf4b942).rod([0, 0, 0], [0.16, 0.6, 0.1], 0.1, 6);
    a.ink(SKIN).ball(0.17, 0.64, 0.1, 0.11, 7);
    a.ink(0xfff0c9).rod([0.17, 0.64, 0.12], [0.5, 2.0, 0.9], 0.016, 4);
    a.ink(0xe2432b, { gloss: 0.9, glow: 0.2 }).egg(0.54, 2.54, 1.02, 0.44, 0.53, 0.44, 14);
    a.rod([0.52, 1.95, 0.96], [0.53, 2.06, 1.0], 0.07, 5, 0.03);
    return { at: [0.34, 1.34, 0.04], sways: true };
  },
};
// what belongs to the two who work here: the lever that opens the tap, and a bell. Both stand on 0 and turn there
const TOOLS = {
  lever(b) {
    b.ink(0xf2b549, { gloss: 1 }).rod([0, 0, 0], [0, 2.7, 0], 0.13, 8, 0.1);
    b.ink(0xe2432b, { gloss: 0.9 }).ball(0, 2.86, 0, 0.32, 12);
    b.ink(0x2b3f4c, { gloss: 0.5 }).lathe(
      [0, 0, -0.2],
      [0, 0, 1],
      [
        [0, 0],
        [0.42, 0],
        [0.42, 0.4],
        [0, 0.4],
      ],
      14,
    );
  },
  post(b) {
    b.ink(0x2b3f4c, { gloss: 0.6 }).rod([0, -1, 0], [0, 2.7, 0], 0.09, 7);
    b.rod([0, 2.62, 0], [-0.62, 2.62, 0], 0.07, 6);
  },
  bell(b) {
    b.ink(0xf2b549, { gloss: 1 }).lathe(
      [0, -0.86, 0],
      [0, 1, 0],
      [
        [0, 0.1],
        [0.5, 0],
        [0.42, 0.14],
        [0.32, 0.5],
        [0.22, 0.72],
        [0, 0.8],
      ],
      16,
    );
    b.ink(0x8a4526).ball(0, -0.86, 0, 0.13, 8);
  },
};
// how heavy they are. The child with the balloon pulls a car up
export const GUESTS = [
  ['goat', 0.8],
  ['balloon', -0.55],
  ['cow', 1.7],
  ['skier', 0.8],
  ['snowman', 1.1],
  ['cheese', 1],
  ['horn', 0.9],
];

export function* folk(gl) {
  const out = {};
  for (const [name, make] of Object.entries(WHO)) {
    const b = new Build(),
      a = new Build(),
      c = new Build(),
      how = make(b, a, c);
    out[name] = { ...how, name, body: b.done(gl), limb: a.done(gl), paw: c.n ? c.done(gl) : null };
    yield;
  }
  for (const [name, make] of Object.entries(TOOLS)) {
    const b = new Build();
    make(b);
    out[name] = b.done(gl);
  }
  return out;
}
