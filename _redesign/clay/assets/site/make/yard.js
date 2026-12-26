/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first set: dusk in the yard. The name stands on the lawn as letters rolled from clay, and there are not quite enough of them
// to hold up the plank. Behind it the garage on its hill, a sea of cling film, a moon on a wire and clouds of cotton wool on threads.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import { GLYPH, distance } from '../kit/strokes.js';
import {
  rbox,
  ellip,
  disc,
  rod,
  smin,
  smax,
  lump,
  bake,
  clamp,
  noise,
  rng,
  smooth,
  Pile,
  G,
  put,
  many,
  clay,
  stuff,
} from './model.js';
import { stick } from './bench.js';

// how the name is built: on a phone the letters are narrower and taller
export const SIZE = (stacked) =>
  stacked
    ? { high: 3.6, wide: 0.97, weight: 0.2, gap: 0.65, plank: 7.7 }
    : { high: 1.95, wide: 1.45, weight: 0.215, gap: 0.66, plank: 10.9 };
const COLOURS = [
  ['#e25a1c', '#b83a10'],
  ['#f0dcae', '#cfa45e'],
  ['#2b8a83', '#174f4d'],
  ['#efa335', '#c26a16'],
  ['#d23a2a', '#8c1b14'],
  ['#8fc9a6', '#3f8f78'],
  ['#e6863c', '#a8480f'],
  ['#1f6a72', '#0f3a44'],
  ['#f3c25a', '#c98a1f'],
  ['#e9e2c6', '#b59a62'],
];

// a letter: rolls of clay along its strokes, pushed together and pressed flat at the front and the back
function letter(c, n, S) {
  const [w, strokes] = GLYPH[c],
    r = S.weight,
    tall = S.high - 2 * r,
    lines = strokes.map((s) => s.map(([x, y]) => [(x - w / 2) * S.wide * 0.94, r + y * tall])),
    far = distance(lines),
    half = (w * S.wide * 0.94) / 2 + r,
    f = (x, y, z) =>
      smax(far(x, y) - r * (1 + 0.1 * noise(x * 1.7 + n * 9, y * 1.7, 3)), Math.abs(z) - 0.2, 0.17);
  return {
    geo: lump(
      f,
      [half, S.high / 2, 0.22],
      0.034,
      { seed: 400 + n * 3, thumbs: 15, deep: 0.04, wide: 0.17, lump: 0.02, slow: 1.7 },
      [0, S.high / 2, 0],
    ),
    wide: half * 2,
  };
}

// small: fewer blades and pebbles. stacked: for a tall window
export function yard({ small, stacked, rows }) {
  const scene = G(null),
    S = SIZE(stacked),
    r = rng(12),
    j = (a) => (r() - 0.5) * a;
  // the name. Every letter is a group standing on its own foot, so that it can lean and be squashed
  let n = 0;
  rows.forEach((row, line) => {
    const made = [...row].map((c) => ({ c, n, ...letter(c, n++, S) })),
      free = (S.gap - 0.43) * S.wide * 0.94,
      whole = made.reduce((s, l) => s + l.wide, 0) + free * (made.length - 1);
    let x = -whole / 2;
    for (const l of made) {
      const g = G(scene, x + l.wide / 2, line ? 0 : S.high + 0.13, 0, 0, 0, 0, `letter${l.n}`);
      put(
        g,
        l.geo,
        clay(COLOURS[l.n % COLOURS.length][0], {
          tone2: COLOURS[l.n % COLOURS.length][1],
          marble: 0.55,
          seed: l.n + 20,
          soft: 0.8,
        }),
        0,
        0,
        0,
        j(0.05),
        j(0.14),
        j(0.03),
      );
      x += l.wide + free;
    }
  });
  // the plank is a wooden ruler, thirty centimetres of it
  const plank = G(scene, 0, S.high + 0.065, 0, 0, 0, 0, 'plank'),
    marks = [];
  put(
    plank,
    box(S.plank, 0.12, 0.72, 0.02, 2),
    stuff('wood', '#d7a963', { tone2: '#a87437', rough: 0.45, print: 0.9 }),
  );
  for (let i = 0; i <= 90; i++)
    marks.push([
      (i / 90 - 0.5) * (S.plank - 0.3),
      i % 3 ? 0.03 : i % 15 ? 0.022 : 0.012,
      0.362,
      0,
      0,
      0,
      [1, i % 3 ? 0.5 : i % 15 ? 0.75 : 1, 1],
    ]);
  many(plank, new T.BoxGeometry(0.014, 0.075, 0.006), stuff('paper', '#2a1a10'), marks, { ghost: true });

  // the lawn: a slab of green clay with a hill in it, and blades pinched out of it by the hundred
  const hill = (x, z) =>
    1.9 * smooth(-3, -9.5, z) * (0.35 + 0.65 * smooth(1.5, 7, x)) -
    1.4 * smooth(-2, -9, x) * smooth(-3.5, -7, z) +
    0.07 * noise(x * 0.6, z * 0.6, 4) * smooth(-0.6, -2, z);
  const ground = new T.PlaneGeometry(30, 16, small ? 70 : 100, small ? 38 : 54)
      .rotateX(-Math.PI / 2)
      .translate(0, 0, -3.4),
    A = ground.attributes.position;
  for (let i = 0; i < A.count; i++) {
    const x = A.getX(i),
      z = A.getZ(i);
    A.setY(i, hill(x, z) - 0.03 + 0.05 * noise(x * 1.4, z * 1.4, 1) + 0.03 * noise(x * 4, z * 4, 2));
  }
  ground.computeVertexNormals();
  const green = { tone2: '#5f8a34', marble: 0.8 };
  put(scene, ground, clay('#3c6b3c', { ...green, print: 1.3 }));
  const blade = new T.ConeGeometry(0.05, 0.3, small ? 3 : 4, 2, true).translate(0, 0.13, 0),
    B = blade.attributes.position;
  for (let i = 0; i < B.count; i++) B.setX(i, B.getX(i) + 0.09 * (B.getY(i) / 0.3) ** 2);
  blade.computeVertexNormals();
  const tufts = [],
    greens = ['#3f7442', '#578a3c', '#2f5f47', '#7a9c40'];
  while (tufts.length < (small ? 760 : 1500)) {
    const x = j(stacked ? 13 : 24),
      z = 2.6 - r() ** 1.4 * 11;
    if (Math.abs(z) < 0.55 && Math.abs(x) < S.plank / 2 + 0.6 && r() < 0.85) continue;
    if (Math.abs(x - 0.35 * Math.sin(z) - 1.2 - Math.max(0, -z) * 0.42) < 0.5 && z < 0.5) continue; // the path
    for (let k = 0; k < 3; k++)
      tufts.push([
        x + j(0.16),
        hill(x, z),
        z + j(0.16),
        j(0.6),
        r() * 6.3,
        j(0.5),
        0.7 + r() * 0.9,
        greens[Math.floor(r() * 4)],
      ]);
  }
  many(scene, blade, clay('#ffffff', { tone2: '#cfe08a', marble: 0.2, print: 0.4, soft: 0.6 }), tufts);
  // a path of pebbles, pressed in, up to the garage door
  const stones = [];
  for (let i = 0; i < 46; i++) {
    const z = 0.2 - (i / 46) * 8.4,
      x = 0.35 * Math.sin(z) + 1.2 - z * 0.42;
    stones.push([
      x + j(0.6),
      hill(x, z) + 0.01,
      z + j(0.1),
      j(0.2),
      r() * 6,
      j(0.2),
      [0.9 + r() * 0.8, 1, 0.8 + r() * 0.7],
      ['#c9b48c', '#a98f6d', '#d9c9a4', '#8d8577'][i % 4],
    ]);
  }
  many(
    scene,
    lump((x, y, z) => ellip(x, y, z, 0.14, 0.055, 0.12), [0.15, 0.07, 0.13], 0.035, {
      seed: 440,
      thumbs: 3,
      deep: 0.008,
    }),
    clay('#ffffff', { tone2: '#8a7a62' }),
    stones,
  );
  // daisies, because somebody enjoyed making daisies
  const flowers = [];
  for (let i = 0; i < 34; i++)
    flowers.push([
      j(stacked ? 8 : 15),
      0.17 + r() * 0.12,
      1.0 + r() * 1.5,
      j(0.5),
      r() * 6,
      j(0.5),
      0.8 + r() * 0.5,
    ]);
  many(
    scene,
    bake(
      (x, y, z) =>
        Math.min(
          ellip(x, y, z, 0.03, 0.02, 0.03),
          smax(
            Math.hypot(x, z) - 0.055 - 0.028 * Math.abs(Math.cos(Math.atan2(z, x) * 3.5)),
            Math.abs(y + 0.004) - 0.009,
            0.01,
          ),
        ),
      [-0.1, -0.03, -0.1],
      [0.1, 0.04, 0.1],
      small ? 0.014 : 0.0115,
    ),
    clay('#fff6e0', { print: 0.2 }),
    flowers,
  );

  // Botch and Fetch are too short to help, so they stand on tins
  const tin = (x, h, k, tone, dark) =>
    put(
      scene,
      lump(
        (a, b, c) =>
          smin(
            disc(a, b, c, 0.5, h / 2, 0.03),
            Math.min(
              disc(a, b - h / 2 + 0.03, c, 0.53, 0.03, 0.02),
              disc(a, b + h / 2 - 0.03, c, 0.53, 0.03, 0.02),
            ),
            0.012,
          ),
        [0.56, h / 2 + 0.02, 0.56],
        0.028,
        { seed: 480 + k, thumbs: 12, deep: 0.02 },
      ),
      clay(tone, { tone2: dark }),
      x,
      h / 2 + (k > 9 ? k / 100 : 0),
      0.1,
      0,
      k,
    );
  const side = S.plank / 2 - 0.72;
  if (stacked) {
    tin(-side, 0.87, 1, '#5b7f8d', '#34525f');
    tin(-side + 0.03, 0.78, 87, '#b7411f', '#6f1f10');
    tin(side, 0.75, 3, '#2b8a83', '#134f52');
    tin(side - 0.04, 0.72, 75, '#d9962a', '#8f5a14');
    tin(side + 0.02, 0.71, 147, '#5b7f8d', '#34525f');
  } else tin(side, 0.53, 2, '#d9962a', '#8f5a14');

  garage(scene, hill);
  sea(scene, small);
  // the sky is a sheet of card, with a moon and clouds hung in front of it
  put(
    scene,
    new T.PlaneGeometry(64, 40).translate(0, 11, 0),
    stuff('card', '#25405e', { glow: [0.62, 0.62, 0.62], name: 'sky' }),
    0,
    0,
    -16,
    0,
    0,
    0,
    { name: 'sky', ghost: true },
  );
  const air = [];
  const hang = (x, y, z) => air.push([x, y + 6, z]);
  const moon = G(scene, stacked ? 1.9 : -0.6, stacked ? 11.2 : 8.3, -12, 0, 0, 0, 'moon');
  put(
    moon,
    lump((x, y, z) => ellip(x, y, z, 0.95, 0.95, 0.4), [1, 1, 0.45], 0.06, {
      seed: 450,
      thumbs: 14,
      deep: 0.05,
      wide: 0.2,
      lump: 0.03,
    }),
    clay('#fff0c4', { tone2: '#e4c47c', glow: [0.85, 0.72, 0.45], print: 1.6 }),
  );
  hang(moon.position.x, moon.position.y + 0.6, -12);
  const puffs = stacked // on a phone none hangs behind the links at the top
    ? [
        [-2.4, 8.4, -9, 1],
        [3.1, 7.4, -10, 0.8],
      ]
    : [
        [-7.6, 6.2, -9, 1.15],
        [3.6, 7.5, -10, 1],
        [8.4, 5.9, -9.5, 0.8],
        [-1.2, 9.3, -11, 0.9],
      ];
  puffs.forEach(([x, y, z, k], i) => {
    const q = rng(460 + i),
      balls = Array.from({ length: 9 }, (_, b) => [
        (b / 8 - 0.5) * 3.2,
        q() * 0.35 + 0.35 * Math.sin((b / 8) * Math.PI),
        (q() - 0.5) * 0.5,
        0.34 + 0.42 * Math.sin((b / 8) * Math.PI) * (0.7 + q() * 0.5),
      ]),
      g = G(scene, x, y, z, 0, 0, 0, `cloud${i}`);
    g.scale.setScalar(k);
    put(
      g,
      bake(
        (a, b, c) =>
          smax(
            balls.reduce((d, [X, Y, Z, R]) => smin(d, Math.hypot(a - X, b - Y, (c - Z) * 1.3) - R, 0.18), 9) +
              0.09 * noise(a * 3, b * 3, c * 3 + i) +
              0.05 * noise(a * 8, b * 8, c * 8),
            -0.16 - b,
            0.2,
          ),
        [-2.3, -0.5, -0.9],
        [2.3, 1.5, 0.9],
        0.075,
        { crease: 0.12 },
      ),
      stuff('wool', '#f4ead8', { soft: 0.6, rough: 1 }),
    );
    hang(x - 0.7 * k, y + 0.4, z);
    hang(x + 0.8 * k, y + 0.4, z);
  });
  many(scene, new T.CylinderGeometry(0.012, 0.012, 12, 5), stuff('metal', '#8d8f94', { rough: 0.5 }), air, {
    ghost: true,
  });
  return scene;
}

// the garage of the two, from outside: boards, a roof of lolly sticks, a door left open on a lit room
function garage(scene, hill) {
  const g = G(scene, 5.3, hill(5.3, -8.6) - 0.1, -8.8, 0, -0.42, 0, 'garage'),
    wall = new Pile(),
    r = rng(5),
    j = (a) => (r() - 0.5) * a;
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.3,
      top = 2.05 + 0.75 * (1 - Math.abs(x) / 1.95);
    if (x < -1.35 || x > 0.95)
      wall.add(box(0.29, top, 0.08, 0.015, 1), x, top / 2, 1.1 + j(0.02), 0, 0, j(0.01));
    else wall.add(box(0.29, top - 1.62, 0.08, 0.015, 1), x, 1.62 + (top - 1.62) / 2, 1.1 + j(0.02));
  }
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1]) wall.add(box(0.08, 2.05, 0.29, 0.015, 1), s * 1.93, 1.02, 0.95 - i * 0.3);
  wall.into(g, stuff('painted', '#b8462c', { tone2: '#7d2417', marble: 0.8, rough: 0.6 }));
  const roof = new Pile();
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 9; i++)
        roof.add(
          stick(0.72, 0.31),
          s * (0.24 + k * 0.52),
          2.88 - k * 0.215 + 0.012 * (i % 2),
          1.25 - i * 0.32,
          0,
          0,
          -s * 0.4,
        );
  roof.into(g, stuff('wood', '#4d5f63', { tone2: '#2c3b40', rough: 0.6 }));
  // the room inside, lit
  put(g, box(2.4, 1.7, 0.05, 0.01, 1), stuff('glow', '#fff', { glow: [2.6, 1.25, 0.42] }), -0.2, 0.86, 0.2);
  new Pile()
    .add(box(2.62, 0.13, 0.16, 0.02, 1), -0.2, 1.66, 1.16)
    .add(box(0.13, 1.66, 0.16, 0.02, 1), -1.47, 0.83, 1.16)
    .add(box(0.13, 1.66, 0.16, 0.02, 1), 1.07, 0.83, 1.16)
    .add(box(0.5, 0.06, 0.1, 0.01, 1), 0, 2.24, 1.17)
    .add(box(0.06, 0.5, 0.1, 0.01, 1), 0, 2.24, 1.17)
    .into(g, stuff('painted', '#efdfb8', { tone2: '#c8ab74', marble: 0.6 }));
  put(g, new T.CircleGeometry(0.24, 20), stuff('glow', '#fff', { glow: [3.2, 1.7, 0.6] }), 0, 2.24, 1.15);
  // what can be seen in there: a bench, a tyre
  put(
    g,
    lump(
      (x, y, z) =>
        smin(
          rbox(x, y - 0.5, z, 0.62, 0.06, 0.22, 0.03),
          Math.min(
            rod(x, y, z, [-0.5, 0, 0], [-0.5, 0.5, 0], 0.05),
            rod(x, y, z, [0.5, 0, 0], [0.5, 0.5, 0], 0.05),
          ),
          0.03,
        ),
      [0.7, 0.4, 0.26],
      0.04,
      {},
      [0, 0.3, 0],
    ),
    clay('#4a2c18'),
    0.2,
    0.04,
    0.55,
  );
  put(g, new T.TorusGeometry(0.26, 0.1, 8, 20), clay('#17161b'), -0.95, 0.34, 0.6, -0.2);
  // a chimney of a tin, with a wisp of wool
  put(
    g,
    lump((x, y, z) => disc(x, y, z, 0.17, 0.42, 0.04), [0.2, 0.45, 0.2], 0.035, { seed: 470, thumbs: 6 }),
    clay('#8f989b', { tone2: '#5e686c' }),
    1.05,
    2.95,
    -0.2,
    0,
    0,
    0.06,
  );
  put(
    g,
    bake(
      (x, y, z) => {
        const t = clamp(y / 2.6);
        return (
          smin(
            Math.hypot(x - 0.34 * Math.sin(y * 2.1) * t - 0.4 * t * t, z, (((y + 9) % 0.52) - 0.26) * 0.9) -
              0.13 -
              0.2 * t,
            9,
            0.1,
          ) +
          0.07 * noise(x * 4, y * 4, z * 4) +
          0.04 * noise(x * 9, y * 9, z * 9)
        );
      },
      [-0.7, 0, -0.5],
      [1.4, 2.5, 0.5],
      0.062,
      { crease: 0.1 },
    ),
    stuff('wool', '#e9dfcf', { rough: 1, soft: 0.6 }),
    1.03,
    3.4,
    -0.2,
    0,
    0,
    0,
    { name: 'smoke' },
  );
  // the tyre out on the grass, a letter box, a fence of matches down to the sea
  put(
    scene,
    lump(
      (x, y, z) =>
        smin(
          rbox(x, y - 0.75, z, 0.24, 0.15, 0.3, 0.12),
          rod(x, y, z, [0, 0, 0], [0, 0.66, 0], 0.05, 0.045),
          0.04,
        ),
      [0.3, 0.6, 0.36],
      0.036,
      { seed: 472, thumbs: 6 },
      [0, 0.4, 0],
    ),
    clay('#d23a2a', { tone2: '#8c1b14' }),
    3.15,
    hill(3.15, -5.2),
    -5.2,
    0,
    0.5,
    0.06,
  );
  const posts = [],
    tips = [];
  for (let i = 0; i < 15; i++) {
    const x = -2.6 - i * 0.62,
      z = -6.2 + 0.25 * Math.sin(i * 0.8);
    posts.push([x, hill(x, z) + 0.3, z, j(0.12), 0, j(0.16)]);
    tips.push([x, hill(x, z) + 0.66, z, 0, 0, 0, [1, 1.35, 1]]);
  }
  many(scene, box(0.075, 0.72, 0.075, 0.008, 1), stuff('wood', '#dfb77c', { tone2: '#b98a4e' }), posts);
  many(scene, new T.SphereGeometry(0.07, 10, 8), clay('#a92c1c', { print: 0.3 }), tips);
}

// the sea: cling film, crumpled and pulled out again, over blue paper
function sea(scene, small) {
  const g = new T.PlaneGeometry(26, 12, small ? 90 : 130, small ? 36 : 52).rotateX(-Math.PI / 2),
    A = g.attributes.position,
    crease = (x, z, k, s) => {
      const a = noise(x * k + s, z * k * 1.6, s);
      return 1 - Math.abs(a) * 2.2;
    };
  for (let i = 0; i < A.count; i++) {
    const x = A.getX(i),
      z = A.getZ(i);
    A.setY(
      i,
      0.13 * crease(x, z, 0.55, 3) +
        0.07 * crease(x + 3, z, 1.3, 8) +
        0.035 * crease(x, z + 5, 3.1, 1) +
        0.12 * Math.sin(z * 1.1 + 0.4 * Math.sin(x * 0.5)),
    );
  }
  g.computeVertexNormals();
  put(
    scene,
    g,
    stuff('clay', '#16415a', {
      tone2: '#0b2536',
      marble: 0.7,
      print: 0.25,
      rough: 0.34,
      gloss: 1.5,
      soft: 0.3,
      seed: 77,
    }),
    -9.5,
    -1.25,
    -11.2,
    0.03,
    0,
    0,
    { name: 'sea' },
  );
}
