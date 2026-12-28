/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures that come from the page's own words: an app, a talk, a post. Nothing here knows which ones there are.
import * as T from '../kit/three.min.js';
import { FLOOR } from './parts.js';
import { rng } from '../kit/shape.js';

const INKS = ['#e8632c', '#2f8f87', '#d9a02a', '#7a5bb0', '#c8452e', '#3b78b8'];
const SNOW = '#eef3f8';
const hills =
  (deep = 0.05) =>
  (x, z) =>
    deep * Math.sin(x * 3.1 + 1) * Math.cos(z * 2.7 + 0.5) + deep * 0.5 * Math.sin(x * 7 + z * 5);

// outlines, some of them holes in others, as solid shapes
export function shapes(loops) {
  const inside = ([x, y], loop) => {
    let k = false;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const [[a, b], [c, d]] = [loop[i], loop[j]];
      if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) k = !k;
    }
    return k;
  };
  const points = (loop) => loop.map(([x, y]) => new T.Vector2(x, y));
  // A slot can meet both outside edges, as on the poles of a magnet.
  // Test just inside its first segment instead of using a boundary vertex.
  const sample = (l) => [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2];
  const deep = loops.map((l, i) => loops.filter((o, j) => j !== i && inside(sample(l), o)).length);
  const outer = loops
    .map((l, i) => (deep[i] % 2 ? null : { l, i, shape: new T.Shape(points(l)) }))
    .filter(Boolean);
  loops.forEach((l, i) => {
    if (!(deep[i] % 2)) return;
    const home = outer.filter((o) => inside(sample(l), o.l)).sort((a, b) => deep[b.i] - deep[a.i])[0];
    home?.shape.holes.push(new T.Path(points(l)));
  });
  return outer.map((o) => o.shape);
}

const penguin = (m, x, y, z, s, ry = 0) =>
  m.at(
    x,
    y,
    z,
    () => {
      m.ball([0.3, 0.42, 0.27], 0, 0.42, 0, '#24528c')
        .ball([0.22, 0.32, 0.2], 0, 0.38, 0.1, '#f6f2e6')
        .ball([0.27, 0.24, 0.25], 0, 0.86, 0, '#24528c');
      m.ball([0.17, 0.15, 0.13], 0, 0.84, 0.14, '#f6f2e6').cone(0.07, 0.16, 0, 0.8, 0.26, '#f0a02c', {
        rx: Math.PI / 2,
      });
      for (const u of [-1, 1])
        m.ball(0.035, u * 0.09, 0.92, 0.25, '#14181f')
          .ball([0.07, 0.24, 0.12], u * 0.3, 0.46, 0, '#1d4272', { rz: u * 0.5 })
          .ball([0.1, 0.04, 0.14], u * 0.12, 0.03, 0.1, '#f0a02c');
    },
    { s, ry },
  );

export const bomb = (m, x, y, z, s, lit = 0) =>
  m.at(
    x,
    y,
    z,
    () => {
      m.ball(0.5, 0, 0.5, 0, '#17181c', { rough: 0.25 }).cyl(0.17, 0.14, 0, 0.93, 0, '#2a2c32', {
        rough: 0.3,
      });
      m.tube(
        [
          [0, 1.05, 0],
          [0.08, 1.24, 0],
          [0.26, 1.34, 0.02],
          [0.4, 1.28, 0.04],
        ],
        0.035,
        '#8a6b45',
      );
      m.many(6, (i) =>
        m.ball(
          [0.05, 0.13, 0.05],
          0.4 + 0.1 * Math.sin(i * 1.047),
          1.28 + 0.1 * Math.cos(i * 1.047),
          0.04,
          '#fff3dc',
          { rz: -i * 1.047, glow: lit, snow: 0 },
        ),
      );
    },
    { s },
  );

const snowman = (m, x, z, s) =>
  m.at(
    x,
    m.up(x, z) - 0.02,
    z,
    () => {
      m.ball(0.42, 0, 0.36, 0, '#f7fafc').ball(0.31, 0, 0.95, 0, '#f7fafc').ball(0.23, 0, 1.4, 0, '#f7fafc');
      m.cone(0.05, 0.3, 0, 1.4, 0.2, '#ef7a22', { rx: Math.PI / 2 });
      for (const u of [-1, 1])
        m.ball(0.032, u * 0.09, 1.48, 0.2, '#16181c').tube(
          [
            [u * 0.28, 1, 0],
            [u * 0.6, 1.2, 0.05],
            [u * 0.8, 1.42, 0.02],
          ],
          0.025,
          '#5a4030',
        );
      for (const y of [0.8, 0.95, 1.1]) m.ball(0.035, 0, y, 0.3, '#16181c');
      m.ring(0.2, 0.06, 0, 1.2, 0, '#c8452e')
        .cyl(0.26, 0.04, 0, 1.58, 0, '#23262e')
        .cyl(0.17, 0.26, 0, 1.6, 0, '#23262e');
    },
    { s },
  );

// letters on blocks, in rows, each a little askew. late: those that only came after the bang
const blocks = (m, tiles, late) => {
  const per = tiles.length > 4 ? Math.ceil(tiles.length / 2) : tiles.length;
  const size = Math.min(0.34, 1.12 / per);
  tiles.forEach((letter, i) => {
    const row = Math.floor(i / per);
    const n = row ? tiles.length - per : per;
    const x = ((i % per) - (n - 1) / 2) * size * 1.12;
    const z = row ? 0.04 : 0.3 - Math.abs(x) * 0.25;
    const y = row ? size * 0.98 + m.up(x, 0.04) : m.up(x, z) - 0.02;
    m.at(
      x,
      y,
      z,
      () => {
        m.box(size, size, size, 0, 0, 0, i >= late ? '#f4efe2' : '#f6b92e', { rough: 0.4 });
        m.word(letter, size * 0.56, 0, size * 0.22, size * 0.51, '#23304a', { r: 0.15, snow: 0 });
        m.box(size * 0.94, size * 0.03, size * 0.94, 0, size, 0, '#ffffff', { rough: 0.9 });
      },
      { ry: Math.sin(i * 2.3) * 0.1 - x * 0.3 },
    );
  });
  return { top: size * 0.98 + m.up(0, 0.2), end: ((per - 1) / 2) * size * 1.12 };
};

// an app with letters to spell stands in the snow with them; any other shows its own picture, cut from wood
const seasons = {
  attract: { kind: 'square', ink: ['#fff5df', '#f8b44b', '#ff6651'], size: 0.016, fall: 0.28 },
  orbit: { kind: 'star', ink: ['#fef6d1', '#ffbd3d', '#65eff4'], size: 0.027, fall: 0.11 },
  pour: { kind: 'drop', ink: ['#e3fff9', '#63d9f9', '#89b0ff'], size: 0.026, fall: 0.39 },
};
export const forApp = (app, i, { before, after }, loops, burst = false, winter = false) => ({
  back: before ? ['#2e5e97', 0.75] : [['#453158', '#203a65', '#1f4c54'][i % 3], 0.87],
  weather: {
    kind: 'snow',
    n: before ? 420 : 240,
    size: 0.019,
    cover: before ? 0.35 : 0.18,
    fall: 0.17,
    ...(before ? {} : seasons[app?.motion]),
  },
  draw(m) {
    m.land(SNOW, hills(0.04), { r: 0.89 });
    if (!app || winter) {
      // When the letters are put away the snowman keeps watch in their place.
      m.pine(-0.48, -0.26, 0.75);
      m.pine(0.48, -0.14, 0.54);
      m.pine(0.36, -0.37, 0.76);
      snowman(m, 0, 0.18, 0.57);
      return;
    }
    if (!before) {
      const ink =
        { attract: '#ff5235', orbit: '#f5b82a', pour: '#3ad7f1' }[app.motion] ?? INKS[(i + 1) % INKS.length];
      const g = new T.ExtrudeGeometry(shapes(loops), {
        depth: 0.1,
        bevelEnabled: true,
        bevelSize: 0.009,
        bevelThickness: 0.025,
        bevelSegments: 2,
        curveSegments: 2,
      });
      const gilt = { rough: 0.24, metal: 0.78, snow: 0.14 };
      m.cyl([0.41, 0.36], 0.1, 0, FLOOR - 0.015, 0, '#804727');
      m.cyl(0.37, 0.035, 0, FLOOR + 0.08, 0, '#edc067', gilt);
      m.cyl(0.08, 0.12, 0, FLOOR + 0.1, -0.08, '#bd7435', gilt);
      m.add(g, (x, y, z) => (z > 0.055 ? ink : '#f8c465'), {
        s: 1.24,
        y: 0.143,
        z: -0.072,
        rough: 0.26,
        glow: 0.23,
        snow: 0.12,
      });
      // Blow a few glass beads into the arch. The tiny metal pins are
      // set behind the carving so its cut-outs still read in silhouette.
      for (let k = -5; k <= 5; k++) {
        const a = k * 0.327;
        const x = Math.sin(a) * 0.713;
        const y = Math.cos(a) * 0.713 + 0.065;
        m.ball(Math.abs(k) % 2 ? 0.014 : 0.027, x, y, -0.14, k % 2 ? ink : '#ffd881', {
          rough: 0.18,
          metal: 0.3,
          glow: 0.42,
          snow: 0,
        });
      }
      m.many(7, (k) =>
        m.pine(Math.cos(k * 0.75 + 2.6) * 0.72, Math.sin(k * 0.75 + 2.6) * 0.62 - 0.05, m.any(0.2, 0.36)),
      );
      return;
    }
    const tiles = [...(burst ? after : before)];
    const { top, end } = blocks(m, tiles, before.length);
    if (app.guest) penguin(m, end + 0.03, top, 0.2, 0.29, -0.4);
    if (burst) snowman(m, -0.12, -0.3, 0.66);
    else bomb(m, -end, top, 0.18, 0.3, 0.4);
    m.many(6, (k) =>
      m.pine(Math.cos(k * 0.55 + 3.4) * 0.74, Math.sin(k * 0.55 + 3.4) * 0.62, m.any(0.3, 0.52)),
    );
  },
});

// a post: its first letter, cut from wood, in a clearing. The older it is, the deeper it stands in snow and the taller the trees
export const forPost = (title, age) => ({
  back: ['#22384f', 0.6],
  weather: { kind: 'snow', n: 240, size: 0.017, cover: 0.5, fall: 0.16 },
  draw(m) {
    const letter = (title.match(/[\p{L}\p{N}]/u)?.[0] ?? '*').toUpperCase();
    const deep = 0.05 + age * 0.2;
    m.land(SNOW, (x, z) => hills(0.045)(x, z) + deep * Math.exp(-3 * (x * x + z * z)), { r: 0.89 });
    m.word(
      letter,
      0.8,
      0,
      FLOOR + 0.07 + age * 0.1,
      0.02,
      ['#b5682f', '#a34a2c', '#c08a3c'][Math.floor(age * 7) % 3],
      { r: 0.15, rough: 0.5, snow: 0.8 },
    );
    m.many(9, (k) =>
      m.pine(
        Math.cos(k * 0.62 + 2.9) * 0.7,
        Math.sin(k * 0.62 + 2.9) * 0.6 - 0.04,
        m.any(0.22, 0.34) * (1 + age * 0.9),
      ),
    );
    if (age < 0.15)
      m.cyl(0.012, 0.42, 0.5, m.up(0.5, 0.35), 0.35, '#2a2a2e').ball(
        0.05,
        0.5,
        m.up(0.5, 0.35) + 0.45,
        0.35,
        '#ffb14a',
        { glow: 3, snow: 0 },
      );
  },
});

/* ---- towns ---- */
const lit = (roll) => (roll() < 0.55 ? { colour: '#ffbe62', glow: 1.7 } : { colour: '#26313d', glow: 0 });
// tall narrow houses with stepped gables, side by side along the water
const gables = (m, roll) => {
  m.land('#58707f', () => 0, { r: 0.9 }).box(1.5, 0.05, 0.26, 0, FLOOR, 0.02, '#6d5140');
  const inks = ['#8f3b2c', '#d9c49a', '#4e5f4b', '#a8562f', '#e6e0d0', '#33464f', '#b98a4a'];
  let x = -0.68;
  for (let i = 0; x < 0.62; i++) {
    const [w, h] = [0.15 + roll() * 0.07, 0.42 + roll() * 0.24];
    const c = inks[i % 7];
    m.at(x + w / 2, FLOOR + 0.04, -0.08 - Math.abs(x) * 0.12, () => {
      m.box(w, h, 0.26, 0, 0, 0, c);
      for (let k = 0; k < 4; k++) m.box(w * (1 - k * 0.24), 0.045, 0.05, 0, h + k * 0.045, 0.1, c);
      m.cut(
        [
          [-w / 2, 0],
          [w / 2, 0],
          [0, 0.17],
        ],
        0.24,
        '#5a3a30',
        { y: h, z: -0.02 },
      );
      for (let r = 0; r < 4; r++)
        for (const u of [-1, 1]) {
          const a = lit(roll);
          m.box(w * 0.26, h * 0.13, 0.012, u * w * 0.22, h * (0.12 + r * 0.22), 0.131, a.colour, {
            glow: a.glow,
            snow: 0,
          });
        }
    });
    x += w + 0.012;
  }
  // a hump of a bridge, two boats and bare trees
  m.many(9, (k) => {
    const t = (k - 4) / 4;
    m.box(0.09, 0.05, 0.2, t * 0.3 + 0.1, FLOOR + 0.12 - t * t * 0.1, 0.42, '#7a4a38', { rz: -t * 0.5 });
  });
  m.tube(
    [
      [-0.24, FLOOR + 0.14, 0.52],
      [0.1, FLOOR + 0.27, 0.52],
      [0.44, FLOOR + 0.14, 0.52],
    ],
    0.012,
    '#2a2a2c',
  );
  for (const [a, b] of [
    [-0.45, 0.5],
    [0.52, 0.62],
  ])
    m.at(a, FLOOR + 0.01, b, () =>
      m
        .lathe(
          [
            [0, 0],
            [0.5, 0],
            [0.6, 0.35],
            [0.5, 0.35],
            [0, 0.3],
          ],
          0,
          0,
          0,
          '#2f5a4a',
          { s: [0.28, 0.14, 0.12], sides: 14 },
        )
        .box(0.12, 0.05, 0.07, 0, 0.04, 0, '#e8dcc0'),
    );
};
const palm = (m, x, z, h) => {
  const y = m.up(x, z);
  m.tube(
    [
      [x, y, z],
      [x + h * 0.05, y + h * 0.5, z],
      [x + h * 0.02, y + h, z],
    ],
    (t) => 0.022 - 0.008 * t,
    '#8a6a48',
  );
  m.many(8, (i) => {
    const a = i * 0.785 + x * 9;
    m.skin(
      5,
      2,
      (u, v) => {
        const [r, w] = [u * h * 0.4, (v - 0.5) * 0.07 * Math.sin(Math.min(1, u + 0.15) * 3.1)];
        return [
          x + h * 0.02 + Math.cos(a) * r - Math.sin(a) * w,
          y + h + 0.05 * Math.sin(u * 2.2) - u * u * h * 0.24 - Math.abs(v - 0.5) * 0.03,
          z + Math.sin(a) * r + Math.cos(a) * w,
        ];
      },
      '#3f7a3e',
    );
  });
};
// a bay with palms, towers and dry hills
const sunny = (m, roll, towers) => {
  m.land(
    (x, y, z) => (z > 0.5 ? '#e3c58e' : '#9a8f58'),
    (x, z) => 0.34 * Math.exp(-6 * (z + 0.62) ** 2) * (0.7 + 0.3 * Math.sin(x * 6)),
    { r: 0.9 },
  );
  const inks = ['#e9d9bd', '#c9826a', '#8fb1b8', '#d8b26a', '#b7c3b0'];
  m.many(towers, (i) => {
    const [x, z] = [(i / (towers - 1) - 0.5) * 1.15, -0.16 + roll() * 0.18];
    const [w, h] = [0.1 + roll() * 0.07, 0.24 + roll() * 0.5 * (1 - Math.abs(x))];
    m.box(w, h, w, x, m.up(x, z) - 0.02, z, inks[i % 5]);
    for (let r = 0; r < h / 0.075 - 1; r++)
      for (const u of [-1, 0, 1]) {
        const a = lit(roll);
        m.box(w * 0.2, 0.03, 0.01, x + u * w * 0.3, m.up(x, z) + 0.03 + r * 0.075, z + w / 2, a.colour, {
          glow: a.glow,
          snow: 0,
        });
      }
  });
  m.many(8, (i) => palm(m, (i / 7 - 0.5) * 1.35, 0.32 + Math.sin(i * 2) * 0.1, 0.3 + roll() * 0.22));
};
// any other place: a church, a square, houses up a hill
const town = (m, roll) => {
  m.land(SNOW, (x, z) => 0.26 * Math.exp(-3.4 * (x * x + (z + 0.2) ** 2)), { r: 0.89 });
  const inks = ['#c96f4a', '#e3c98f', '#8aa5a0', '#d8d2c0', '#a9566a', '#6d86a8'];
  m.many(13, (i) => {
    const [a, r] = [i * 2.4 + roll() * 0.4, 0.2 + 0.5 * Math.sqrt(i / 13)];
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r * 0.85];
    m.house(x, z, 0.15 + roll() * 0.05, 0.13 + roll() * 0.08, inks[Math.floor(roll() * 6)], '#5b3a33', {
      ry: roll() - 0.5,
    });
  });
  m.box(0.15, 0.42, 0.15, 0, m.up(0, -0.15), -0.15, '#e8e0cf').cone(
    0.13,
    0.32,
    0,
    m.up(0, -0.15) + 0.4,
    -0.15,
    '#3f5a66',
    { sides: 4 },
  );
};
const KNOWN = [
  [/amsterdam|rotterdam|utrecht|delft|copenhagen|bruges|ghent|hamburg/i, gables, ['#31485a', 0.7], 'snow'],
  [
    /los angeles|san jose|san diego|san francisco|miami|goa|honolulu|california|florida/i,
    sunny,
    ['#c9743f', 0.75],
    'spark',
  ],
];
export const forPlace = (place) => {
  const roll = rng([...place].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11));
  const [, build, back, kind] = KNOWN.find(([name]) => name.test(place)) ?? [
    0,
    town,
    ['#3a4f78', 0.65],
    'snow',
  ];
  const tall = 5 + Math.floor(roll() * 6);
  return {
    back,
    weather:
      kind === 'spark'
        ? { kind, ink: ['#ffd98a', '#ffb45a'], n: 130, size: 0.02, fall: 0.09 }
        : { kind, n: 300, size: 0.016, cover: 0.45, fall: 0.16 },
    draw: (m) => build(m, roll, tall),
  };
};
