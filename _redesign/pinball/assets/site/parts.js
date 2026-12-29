/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The solid pieces of the table, made from the places in table.js: posts, rubbers, wire, bumpers, flippers, walls.
import { Mesh, belt, ribbon } from './mesh.js';
import {
  FAR,
  MAGNETS,
  SHOOTER,
  WIDE,
  bumpers,
  flippers,
  gate,
  guides,
  hoops,
  islands,
  lanes,
  rails,
  targets,
} from './table.js';
import { house } from './house.js';
import * as figures from './figures.js';
import * as toys from './toys.js';

const { PI, cos, sin, hypot } = Math;
// what things are made of; look.js has a line for each
export const STUFF = {
  chrome: 0,
  steel: 1,
  walnut: 2,
  maple: 3,
  white: 4, // rubber
  black: 5, // rubber
  ivory: 6, // plastic
  ruby: 7, // clear red
  honey: 8, // clear yellow
  jade: 9, // clear green
  print: 10, // printed sheet
  bulb: 11,
  brass: 12,
  cap: 13, // a bumper's hat, lit from inside
  skirt: 14,
  drum: 15, // a bumper's body, lit from inside
  paint: 16, // black enamel
  scarlet: 17, // rubber
  board: 18, // the painted board at the far end
  target: 19,
  dome: 20, // lamp under coloured glass
  bomb: 21,
  toy: 22, // moulded plastic, in one of eight colours
  card: 23, // a printed picture, lit from behind
  spark: 24,
  glass: 25, // of the back box
  sign: 26, // the sheets that the page writes on
  medallion: 28, // the illuminated target on its own spring
  line: 27, // the pale line round them
};
const S = STUFF;
// pieces that move have a number, with a place of their own in every frame
export const PART = { bat0: 1, bat1: 2, ring0: 3, ring1: 4, ring2: 5, cap0: 6, cap1: 7, cap2: 8 };
[
  'bomb',
  'lantern',
  'robot',
  'robotHead',
  'robotArm',
  'dog',
  'dogHead',
  'dogTail',
  'guest',
  'spinner',
  'target0',
  'target1',
  'target2',
  'target3',
  'target4',
  'medallion',
].forEach((name, i) => (PART[name] = 9 + i));
export const PARTS = 25;

const line3 = (pts, y) => pts.map(([x, z]) => [x, y, z]);
// the lamps under the islands and along the edges: the light everything else stands in
export const strings = [
  ...islands.flatMap((i) => i.lamps.map(([x, z]) => ({ x, y: 0.62, z, power: 1.9 }))),
  ...[-9.3, -8.4, 8.4, 9.3].map((x) => ({ x, y: 0.7, z: -20.0, power: 0.7, bulb: Math.abs(x) > 9 })),
  ...[-6.4, -3.2, 0, 3.2, 6.4].map((x) => ({ x, y: 2.5, z: FAR - 0.15, power: 2.6, dome: true })),
  { x: -9.75, y: 0.6, z: 9.2, power: 0.8, bulb: true },
  { x: -9.75, y: 0.6, z: 5.2, power: 0.8, bulb: true },
  // under the sheet behind the cities
  ...[7.6, 5.7, 3.9].map((x) => ({ x, y: 0.62, z: 0.32 - (x - 2.72) * 0.2, power: 1.7, bulb: true })),
];

function screw(m, x, y, z, r = 0.12, mat = S.chrome) {
  m.as(mat).at(x, y, z);
  m.turn(
    [
      [r, 0],
      [r, 0.035],
      [r * 0.92, 0.06],
      [r * 0.6, 0.085],
      [r * 0.3, 0.085],
      [r * 0.26, 0.05],
      [0, 0.05],
    ],
    16,
  );
}

// a post of clear plastic with flutes and a waist for the rubber, with a steel nut on top
function post(m, x, z, mat, high = 1.05) {
  m.as(mat).at(x, 0, z);
  const flute = (r, y0, y1) => {
    const n = 40;
    const ring = (y) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = (i / n) * PI * 2;
        const k = r * (1 + 0.1 * cos(t * 8));
        return [cos(t) * k, y, sin(t) * k, t, k];
      });
    const [a, b] = [ring(y0), ring(y1)].map((row) =>
      row.map(([px, y, pz, t]) => {
        const d = (0.8 * sin(t * 8)) / (1 + 0.1 * cos(t * 8));
        const [nx, nz] = [cos(t) - d * sin(t), sin(t) + d * cos(t)];
        const l = hypot(nx, nz);
        return m.corner(px, y, pz, nx / l, 0, nz / l, t, y);
      }),
    );
    for (let i = 0; i < n; i++) m.face(a[i], b[i], b[i + 1], a[i + 1]);
  };
  m.turn(
    [
      [0.3, 0],
      [0.3, 0.05],
      [0.27, 0.09],
      [0.27, 0.09],
      [0.2, 0.1],
    ],
    24,
  );
  flute(0.215, 0.09, 0.42);
  m.turn(
    [
      [0.26, 0.42],
      [0.27, 0.45],
      [0.2, 0.5],
      [0.185, 0.56],
      [0.2, 0.62],
      [0.27, 0.67],
      [0.26, 0.7],
      [0.26, 0.7],
      [0.18, 0.71],
    ],
    24,
  );
  flute(0.205, 0.7, high);
  m.turn(
    [
      [0.22, high],
      [0, high],
    ],
    24,
  );
}

function bulb(m, x, y, z) {
  m.as(S.brass).at(x, 0, z);
  m.turn(
    [
      [0.17, 0],
      [0.17, y * 0.42],
      [0.17, y * 0.42],
      [0.145, y * 0.5],
      [0.13, y * 0.62],
      [0, y * 0.62],
    ],
    16,
  );
  m.as(S.bulb).at(x, y, z);
  m.turn(
    [
      [0.11, -0.2],
      [0.17, -0.08],
      [0.19, 0.04],
      [0.17, 0.15],
      [0.1, 0.23],
      [0, 0.26],
    ],
    16,
  );
}

function hoop(m, x, a, b) {
  const [r, y] = [0.052, 0.62];
  const pts = [[x, 0, a]];
  for (let i = 0; i <= 6; i++) {
    const t = (i / 6) * (PI / 2);
    pts.push([x, y - 0.2 + sin(t) * 0.2, a + 0.2 - cos(t) * 0.2]);
  }
  for (let i = 0; i <= 6; i++) {
    const t = PI / 2 - (i / 6) * (PI / 2);
    pts.push([x, y - 0.2 + sin(t) * 0.2, b - 0.2 + cos(t) * 0.2]);
  }
  pts.push([x, 0, b]);
  m.as(S.chrome).at();
  m.wire(pts, r, { sides: 10 });
  for (const z of [a, b])
    m.at(x, 0, z).turn(
      [
        [0.11, 0],
        [0.11, 0.02],
        [0.06, 0.035],
      ],
      14,
    );
}

// the wire a ball presses as it rolls through a lane, in its slot
function rollover(m, x, z) {
  m.as(S.steel).at();
  const pts = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return [x, -0.02 + 0.17 * sin(t * PI) ** 0.7, z - 0.42 + t * 0.84];
  });
  m.wire(pts, 0.032, { sides: 8 });
}

// a round plate of steel, let into the wood: the magnet below it holds the ball while somebody reads
function magnet(m, x, z) {
  m.as(S.steel).at(x, 0, z);
  m.turn(
    [
      [0.5, 0],
      [0.5, 0.012],
      [0.47, 0.02],
      [0.4, 0.02],
      [0.38, 0.008],
      [0.34, 0.008],
      [0.32, 0.02],
      [0, 0.02],
    ],
    40,
  );
}

function island(m, { pegs, lamps, kick }) {
  const tint = kick ? S.ruby : S.honey;
  for (const [x, z] of pegs) {
    post(m, x, z, tint);
    screw(m, x, 1.15, z, 0.17);
  }
  // rubber, stretched round the posts
  const loop = (r) =>
    belt(
      pegs.map(([x, z]) => [x, z, r]),
      6,
    );
  m.as(S.white).at();
  m.wire(line3(loop(0.29), 0.56), 0.1, { sides: 10, closed: true });
  m.as(S.print).at();
  m.sheet(loop(0.52), 1.06, 1.15, 0.018);
  for (const [x, z] of lamps) bulb(m, x, 0.62, z);
}

function bumper(m, { x, z }, i) {
  // the dish on the wood that feels the ball, and the body in the middle
  m.as(S.skirt, { extra: i }).at(x, 0, z);
  m.turn(
    [
      [1.12, 0],
      [1.14, 0.06],
      [1.05, 0.1],
      [0.96, 0.1],
    ],
    48,
  );
  m.turn(
    [
      [0.62, 0.13],
      [0.7, 0.16],
      [1.02, 0.27],
      [1.2, 0.36],
      [1.24, 0.37],
      [1.24, 0.41],
      [1.18, 0.41],
      [0.9, 0.3],
      [0.7, 0.26],
    ],
    56,
  );
  m.as(S.drum, { extra: i }).at(x, 0, z);
  m.turn(
    [
      [0.7, 0.24],
      [0.72, 0.3],
      [0.72, 1.35],
      [0.9, 1.55],
    ],
    40,
  );
  // eight ribs on the body
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2 + 0.2;
    m.at(x + cos(a) * 0.74, 0, z + sin(a) * 0.74, -a).block(-0.05, 0.05, 0.3, 1.38, -0.035, 0.035, 0.012);
  }
  // the steel ring that snaps down, on two rods
  m.as(S.chrome, { part: PART['ring' + i] }).at(x, 0, z);
  const ring = Array.from({ length: 56 }, (_, k) => [
    cos((k / 56) * PI * 2) * 1.2,
    1.22,
    sin((k / 56) * PI * 2) * 1.2,
  ]);
  m.wire(ring, 0.105, { sides: 14, closed: true, flat: 1.25 });
  for (const s of [-1, 1]) {
    m.at(x, 0, z);
    m.wire(
      [
        [s * 0.82, 0.3, 0.2],
        [s * 0.82, 1.18, 0.2],
      ],
      0.055,
      { sides: 10 },
    );
    m.wire(
      [
        [s * 0.82, 1.2, 0.2],
        [s * 1.15, 1.22, 0.2],
      ],
      0.05,
      { sides: 8 },
    );
  }
  // the hat
  m.as(S.cap, { part: PART['cap' + i], extra: i }).at(x, 0, z);
  m.turn(
    [
      [0.9, 1.5],
      [1.36, 1.56],
      [1.46, 1.6],
      [1.5, 1.66],
      [1.5, 1.86],
      [1.46, 1.93],
      [1.38, 1.965],
      [1.2, 2.0],
      [0.8, 2.04],
      [0.4, 2.06],
      [0, 2.065],
    ],
    72,
  );
  screw(m, x, 2.06, z + 0.98, 0.1);
  screw(m, x, 2.06, z - 0.98, 0.1);
}

function flipper(m, { x, z, side, long }, i) {
  // drawn pointing to the right from its pin; its part turns it
  const outline = (grow) =>
    belt(
      [
        [0, 0, 0.42 + grow],
        [side * (long - 0.55), 0, 0.2 + grow],
      ],
      8,
    );
  m.as(S.ivory, { part: PART['bat' + i] }).at();
  m.sheet(outline(0), 0.22, 0.98, 0.05);
  m.as(S.scarlet, { part: PART['bat' + i] });
  m.sheet(outline(0.14), 0.36, 0.78, 0.05);
  m.as(S.chrome, { part: PART['bat' + i] });
  m.turn(
    [
      [0.2, 0.96],
      [0.2, 1.06],
      [0.15, 1.1],
      [0, 1.1],
    ],
    20,
  );
  m.as(S.steel).at(x, 0, z);
  m.turn(
    [
      [0.3, 0],
      [0.3, 0.16],
      [0.16, 0.2],
    ],
    20,
  );
}

function target(m, { x, z, w }, i) {
  m.as(S.target, { part: PART['target' + i] }).at();
  m.block(x - 0.07, x + 0.07, 0.02, 1.15, z - w / 2, z + w / 2, 0.03);
}

// everything that stays where it is, and what moves about its own pin
// sides: of the lantern
export async function build(sides, lean = false) {
  const m = new Mesh(lean ? 50000 : 65700, lean);
  // Let a tap reach the links even while the cabinet is being assembled.
  let since = performance.now();
  const pause = async () => {
    if (performance.now() - since < 10) return;
    await (globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0)));
    since = performance.now();
  };
  for (const [x, a, b] of hoops) hoop(m, x, a, b);
  for (const l of lanes) rollover(m, l.x, l.z + 1.78);
  for (const [x, z] of MAGNETS) magnet(m, x, z);
  await pause();
  for (const i of islands) {
    island(m, i);
    await pause();
  }
  for (const [i, b] of bumpers.entries()) {
    bumper(m, b, i);
    await pause();
  }
  flippers.forEach((f, i) => flipper(m, f, i));
  targets.forEach((t, i) => target(m, t, i));
  await pause();
  toys.bomb(m, S, PART);
  toys.talks(m, S);
  toys.rail(m, S);
  toys.lantern(m, S, PART, sides);
  await pause();
  figures.robot(m, S, PART);
  await pause();
  figures.dog(m, S, PART);
  await pause();
  figures.penguin(m, S, PART);
  toys.saucer(m, S);
  toys.spinner(m, S, PART);
  // the sheet over the lamps behind the cities
  m.as(S.print).at();
  m.sheet(
    [
      [SHOOTER - 0.2, -2.45],
      [SHOOTER - 0.2, 0.68],
      [2.8, 0.68],
      [2.8, 0.16],
    ],
    1.06,
    1.15,
    0.018,
  );
  for (const [x, z] of [
    [8.0, -1.9],
    [8.0, 0.35],
    [3.15, 0.36],
  ])
    screw(m, x, 1.15, z, 0.15);

  await pause();
  // steel: the arch, and the walls by the flippers
  m.as(S.steel).at();
  m.wall([[-WIDE, -5.5], ...rails.arch, [WIDE, -5.5]], 0.07, 0, 1.2);
  m.as(S.chrome);
  for (const side of [rails.left, rails.right]) {
    const pts = side.flatMap((p, i) =>
      i && i < side.length - 1 ? smooth(side[i - 1], p, side[i + 1]) : [p],
    );
    m.wire([[pts[0][0], 0, pts[0][1]], ...line3(pts, 0.55), [pts.at(-1)[0], 0, pts.at(-1)[1]]], 0.07, {
      sides: 10,
    });
  }
  m.as(S.steel).at();
  for (const line of guides) m.wall(line, 0.06, 0, 0.95);
  m.as(S.chrome);
  m.wire(line3(gate, 0.98), 0.05, { sides: 8 });
  await pause();
  // wood: the wall of the lane where the ball starts, the sides and the far end
  m.as(S.maple).at();
  m.wall(rails.shooter, 0.34, 0, 1.05, { bevel: 0.05 });
  for (const l of strings) {
    if (!l.dome) {
      if (!l.bulb) continue; // the islands make their own
      bulb(m, l.x, l.y, l.z);
      continue;
    }
    m.as(S.steel).at(l.x, l.y, FAR - 0.42);
    disc(m, 0.55, 0.12);
    m.as(S.dome, { extra: Math.round(l.x) & 1 });
    half(m, 0.46, 0.1);
  }
  await pause();
  house(m, S, screw);
  return m.done();
}
// a round corner between two straight pieces
const smooth = (a, p, b, k = 0.8) => {
  const to = (q) => {
    const l = hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + ((q[0] - p[0]) / l) * k, p[1] + ((q[1] - p[1]) / l) * k];
  };
  const [s, e] = [to(a), to(b)];
  return Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    return [0, 1].map((j) => s[j] * (1 - t) ** 2 + 2 * p[j] * t * (1 - t) + e[j] * t * t);
  });
};
// a flat ring and half a ball that look towards the player
function disc(m, r, deep) {
  const rows = [
    [r, 0],
    [r, deep],
    [r * 0.8, deep + 0.03],
  ].map(([q, d]) =>
    Array.from({ length: 33 }, (_, k) =>
      m.corner(
        cos((k / 32) * PI * 2) * q,
        sin((k / 32) * PI * 2) * q,
        d,
        cos((k / 32) * PI * 2) * 0.6,
        sin((k / 32) * PI * 2) * 0.6,
        0.8,
      ),
    ),
  );
  for (let i = 0; i < 2; i++)
    for (let k = 0; k < 32; k++) m.face(rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]);
}
function half(m, r, deep) {
  const rows = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 10) * (PI / 2);
    return Array.from({ length: 33 }, (_, k) => {
      const t = (k / 32) * PI * 2;
      const n = [cos(t) * cos(a), sin(t) * cos(a), sin(a)];
      return m.corner(n[0] * r, n[1] * r, deep + n[2] * r, ...n);
    });
  });
  for (let i = 0; i < 10; i++)
    for (let k = 0; k < 32; k++) m.face(rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]);
}

// the ball itself
export function sphere(lean = false) {
  const m = new Mesh(2700, lean);
  m.turn(
    Array.from({ length: 41 }, (_, i) => [sin((i / 40) * PI), -cos((i / 40) * PI)]),
    64,
  );
  return m.done();
}
export { ribbon };
