/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The long drop. Between two floors the pipe is made of glass, and the whole name falls through it. Behind it the rest of the
// house goes by, much faster than the page: eight storeys of small rooms, one after the other, and then from the start.
import { stand } from './clay.js';
import { BRASS, collar } from './fittings.js';
import { cut } from './prints.js';
import { clip, min, sin, cos, PI } from './paintbox.js';

const STOREYS = 8,
  HIGH = 178, // px of a storey, for a phone
  WIDE = 196, // and of a room
  DEEP = 170,
  FAST = 2.3, // how much faster than the page they go by
  RINGS = 5,
  RUSH = 14; // threads of air

// what is in the rooms. All of it stands on a floor at 0, 180 wide and 150 high
const THINGS = [
  // a bath
  (c, box, ball) => {
    box(0, 24, 40, 104, 40, 46, '#fffaf0', 9);
    box(0, 43, 40, 92, 6, 36, '#59c7d6');
    for (const [x, y, r] of [[-30, 50, 13], [-14, 54, 10], [-40, 58, 8]]) ball(x, y, 44, r, r, r, '#ffffff'); // prettier-ignore
    ball(22, 52, 46, 9, 7, 7, '#ffcf3f');
    ball(28, 61, 46, 5, 5, 5, '#ffcf3f');
    c.paint(...BRASS).tube([[58, 6, 22], [58, 112, 22], [50, 124, 26], [34, 122, 34]], 3, 7); // prettier-ignore
    c.at([30, 116, 36], () => c.rod(11, 6, 12, 5));
  },
  // a piano
  (c, box) => {
    box(0, 48, 24, 96, 84, 30, '#57203f', 3);
    box(0, 44, 46, 96, 9, 24, '#57203f', 2);
    box(0, 50, 48, 88, 3, 17, '#fff8e6');
    for (let i = 0; i < 9; i++) box(-38 + i * 9.4, 53, 44, 4, 4, 10, '#20141c');
    box(0, 74, 40.5, 40, 24, 1, '#fff8e6');
    box(2, 20, 84, 34, 7, 24, '#e8503a', 3);
    for (const x of [-10, 14]) box(x, 9, 84, 4, 18, 18, '#3a1a20');
  },
  // a bed, and somebody in it
  (c, box, ball) => {
    box(0, 18, 50, 128, 18, 62, '#8a4a2c', 3);
    box(-62, 36, 50, 7, 70, 62, '#8a4a2c', 3);
    box(12, 34, 50, 100, 18, 58, '#f4603f', 8);
    box(-42, 36, 50, 32, 13, 46, '#fffaf0', 6);
    ball(-40, 50, 54, 13, 12, 12, '#1c2c3c');
    ball(-34, 49, 63, 9, 9, 5, '#fff8e8');
    ball(-31, 49, 70, 5, 3, 4, '#ff9d2e');
    ball(40, 116, 12, 17, 17, 4, '#fff2b0', 0.7);
  },
  // books up to the ceiling
  (c, box) => {
    const some = ['#e8503a', '#f4b93c', '#1f8f8a', '#fff0cf', '#7a4fb8', '#2f6fc2'];
    box(0, 72, 6, 150, 140, 6, '#6b3a22');
    for (let y = 0; y < 4; y++) {
      box(0, 6 + y * 36, 20, 150, 5, 32, '#8d5430');
      for (let x = 0, at = -70; at < 58; x++) {
        const w = 8 + ((x * 7 + y * 5) % 4) * 2.4,
          h = 20 + ((x * 5 + y * 3) % 5) * 2;
        if ((x + y * 3) % 7) box(at + w / 2, 9 + y * 36 + h / 2, 24, w - 1, h, 20, some[(x + y * 2) % 6]);
        at += w;
      }
    }
  },
  // a cake on a table, under a lamp
  (c, box) => {
    box(0, 46, 50, 112, 7, 58, '#fffaf0', 2);
    for (const x of [-46, 46]) box(x, 22, 50, 7, 44, 44, '#d9402b');
    c.paint('#ff9fb4', { rough: 0.5, gloss: 0.6 }).at([0, 60, 52], () => c.rod(27, 20, 20));
    c.paint('#fffaf0', { rough: 0.6 }).at([0, 74, 52], () => c.rod(18, 13, 18));
    c.paint('#e0263a', { rough: 0.3, gloss: 1 }).at([0, 84, 52], () => c.ball(5, 5, 5, 10));
    box(0, 138, 52, 2, 34, 2, '#3a2018');
    c.paint('#1f8f8a', { rough: 0.35, gloss: 1 }).at([0, 116, 52], () => c.rod(26, 16, 18, 7));
    c.paint('#fff2b0', { rough: 0.5, glow: 0.8 }).at([0, 107, 52], () => c.ball(11, 7, 11, 12));
  },
  // plants
  (c, box, ball) => {
    for (const [x, z, h, s] of [
      [-52, 40, 70, 1],
      [4, 62, 48, 0.8],
      [52, 34, 92, 1.1],
    ]) {
      // prettier-ignore
      c.paint('#d8603a', { rough: 0.6 }).at([x, 15 * s, z], () => c.rod(13 * s, 30 * s, 14, 18 * s));
      box(x, 30 * s + h * 0.35, z, 4, h * 0.7, 4, '#3d7a3a');
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        c.paint(i % 2 ? '#2f9a58' : '#7cc653', { rough: 0.5, gloss: 0.5 });
        c.at([x + sin(a) * 15 * s, 30 * s + h * (0.3 + i * 0.11), z + cos(a) * 10], { turn: [0.4 * cos(a), a, 0.8] }, () => c.ball(19 * s, 5 * s, 9 * s, 8)); // prettier-ignore
      }
    }
  },
  // a clock as large as the wall
  (c, box, ball) => {
    c.paint(...BRASS).at([0, 84, 16], { turn: [PI / 2, 0, 0] }, () => c.rod(58, 22, 34));
    c.paint('#ffffff', { rough: 0.5 }).at([0, 84, 28], () => c.sheet(106, 106, cut('dial')));
    c.at([0, 84, 31], { turn: [0, 0, 0.5] }, () => box(0, 18, 0, 6, 44, 3, '#17323a'));
    c.at([0, 84, 33], { turn: [0, 0, -1.2] }, () => box(0, 13, 0, 7, 32, 3, '#c5301f'));
    ball(0, 84, 34, 6, 6, 4, '#17323a');
  },
  // the washing
  (c, box) => {
    c.paint('#fffaf0', { rough: 0.7 }).tube([[-90, 124, 56], [-30, 114, 56], [30, 114, 56], [90, 124, 56]], 1.4, 5); // prettier-ignore
    [
      ['#e8503a', -58, 0.1],
      ['#fff8e6', -14, -0.06],
      ['#2f6fc2', 32, 0.05],
      ['#f4b93c', 68, -0.1],
    ].forEach(([colour, x, a]) =>
      // prettier-ignore
      c.at([x, 92, 56], { turn: [0, 0.2, a] }, () => {
        box(0, 0, 0, 26, 40, 5, colour, 2);
        for (const s of [-1, 1])
          c.at([s * 16, 12, 0], { turn: [0, 0, s * 0.6] }, () => box(0, 0, 0, 11, 20, 5, colour, 2));
      }),
    );
    box(-40, 14, 60, 50, 28, 34, '#8d5430', 4);
    box(-40, 30, 60, 42, 10, 26, '#fffaf0', 4);
  },
  // a tank with a fish in it
  (c, box, ball) => {
    box(0, 16, 36, 130, 32, 46, '#57203f', 3);
    box(0, 72, 34, 122, 78, 30, '#38b6d8', 3);
    box(0, 113, 36, 128, 6, 46, '#57203f', 2);
    ball(-14, 74, 53, 24, 15, 7, '#ff7a2a');
    c.at([16, 74, 53], { turn: [0, 0, 0.8] }, () => box(0, 0, 0, 18, 18, 5, '#ff7a2a', 2));
    ball(-26, 78, 60, 3.4, 3.4, 2, '#10202a');
    for (const [x, y] of [[-46, 90], [-42, 100], [-49, 104]]) ball(x, y, 52, 3, 3, 3, '#e8fbff'); // prettier-ignore
    for (const x of [34, 44, -46]) box(x, 48, 50, 4, 30, 3, '#2f9a58', 1);
  },
  // parcels
  (c, box) => {
    for (const [x, y, w, h, colour, a] of [
      [-38, 24, 66, 48, '#c98a4e', 0.05],
      [34, 20, 58, 40, '#f4b93c', -0.08],
      [-28, 64, 48, 32, '#e8503a', -0.1],
      [32, 56, 42, 32, '#c98a4e', 0.12],
      [-24, 94, 34, 26, '#fff0cf', 0.1],
    ])
      // prettier-ignore
      c.at([x, y, 46], { turn: [0, a * 3, 0] }, () => {
        box(0, 0, 0, w, h, 40, colour, 2);
        box(0, 0, 0, 5, h + 1, 41, '#fff8e6');
        box(0, 0, 0, w + 1, 5, 41, '#fff8e6');
      });
  },
];
const PAPER = ['#f2543f', '#ffc53d', '#1fa39a', '#7f55c4', '#3f86de', '#ff8f3c', '#f07fa8', '#4bb36a']; // prettier-ignore

// (built in steps too: eight storeys at once would hold up a weak phone)
export function* shaft(k) {
  const { c, e, W, H, bone, set, pipe, drop } = k,
    [top, low] = drop.hall;
  c.in(1);
  const box = (x, y, z, w, h, d, colour, bevel = 0) => {
    c.paint(colour, { rough: 0.55, gloss: 0.25, glow: 0.1 }).at([x, y, z], () => c.box(w, h, d, bevel));
  };
  const ball = (x, y, z, a, b, d, colour, glow = 0.1) =>
    c.paint(colour, { rough: 0.4, gloss: 0.8, glow }).at([x, y, z], () => c.ball(a, b, d, 8));
  // Near things come first, here and in each room: what they cover needn't be painted
  // the rings that hold the glass go by with the rooms
  const rings = Array.from({ length: RINGS }, () => {
    const b = bone();
    c.on(b);
    collar(c, drop.wide * 1.0, { bolts: 8, long: 9 * e });
    return b;
  });
  const across = Math.ceil((W * 1.34) / (WIDE * e) / 2),
    storeys = [];
  for (let i = 0; i < STOREYS; i++) {
    const b = bone();
    c.on(b);
    // what stands in the rooms, the walls between them, a floor seen from its edge, and the walls behind
    const cells = Array.from({ length: across * 2 }, (_, j) => [(j - across + 0.5) * WIDE, j]),
      paper = (j) => c.paint(PAPER[(i * 3 + j) % PAPER.length], { rough: 0.7, glow: 0.12 });
    for (const [x, j] of cells)
      c.at([x, 0, -DEEP + 6], () => THINGS[(i * 3 + j * 7) % THINGS.length](c, box, ball));
    for (const [x, j] of cells)
      paper(j).at([x + WIDE / 2, HIGH / 2 - 7, -DEEP / 2], () => c.box(9, HIGH, DEEP));
    c.paint('#fff1d6', { rough: 0.4, gloss: 0.25 }).at([0, -7, -DEEP / 2], () =>
      c.box(across * 2 * WIDE, 14, DEEP, 0),
    );
    for (const [x, j] of cells) paper(j).at([x, HIGH / 2 - 7, -DEEP], () => c.box(WIDE, HIGH, 4));
    storeys.push(b);
    if (i % 2) yield;
  }
  const threads = Array.from({ length: RUSH }, (_, i) => {
    const b = bone();
    c.on(b)
      .paint('#ffffff', { rough: 0.6, glow: 0.7 })
      .ball(1.1, 34 + (i % 4) * 14, 1.1, 6);
    return b;
  });
  // the ceiling of the next room
  c.on(0);
  c.at([W / 2, -low, 0], () => {
    c.paint('#fff1d6', { rough: 0.35, gloss: 0.8 }).at([0, 0, 125 * e], () => c.box(W * 2.4, 44 * e, 250 * e, 5 * e)); // prettier-ignore
    c.paint('#e2553a', { rough: 0.4, gloss: 0.7 }).at([0, 0, 250 * e + 1], () =>
      c.box(W * 2.4, 17 * e, 4, 1),
    );
  });

  let own = 0,
    speed = 0;
  const [from, to] = drop.d;
  return {
    step(dt, s) {
      if (s.y + H < top - 60 * e || s.y > low + 60 * e) return false;
      // it goes on for a while when the page has stopped
      speed += ((k.awake > 0 ? min(1, k.awake / 3) : 0) - speed) * min(1, dt * 2);
      own += dt * speed * 210 * e;
      const gone = (s.y - top) * FAST + own,
        loop = STOREYS * HIGH * e;
      storeys.forEach((b, i) => {
        const at = (((i * HIGH * e - gone) % loop) + loop) % loop;
        const y = top - 1.2 * HIGH * e + at;
        set(b, y < low + HIGH * e ? stand([W / 2, -y, -6 * e], { big: e }) : null);
      });
      const span = to - from;
      rings.forEach((b, i) => {
        const at = ((((i * span) / RINGS - gone * 1.15) % span) + span) % span,
          q = pipe.at(drop.d[0] + at);
        const near = clip(min(at, span - at) / 40 / e);
        set(b, stand(q.p, { big: [near, 1, near] }));
      });
      threads.forEach((b, i) => {
        const a = i * 2.4,
          r = drop.wide * (0.35 + 0.5 * ((i * 0.37) % 1)),
          at = (((i * 97 * e - gone * 2.6 - k.time * 900 * e * speed) % span) + span) % span,
          q = pipe.at(drop.d[0] + at).p;
        const show = clip(min(at, span - at) / 90 / e) * (0.25 + 0.75 * speed);
        set(b, stand([q[0] + sin(a) * r, q[1], q[2] + cos(a) * r], { big: [e * show, e * show, e * show] }));
      });
      return speed > 0.01;
    },
  };
}
