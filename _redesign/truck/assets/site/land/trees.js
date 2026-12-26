/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What has leaves: shade trees with painted feet, thorn trees, palms, and tea in clipped cushions under tall thin ones.
import * as T from '../kit/three.min.js';
import { at, ball, join, paint, pipe, V } from '../kit/geo.js';
import { leaf, tree } from '../kit/nature.js';
import { mix, rng, TAU } from '../kit/shape.js';
import { phase as P, share } from './shape.js';
import { Row } from './row.js';
import { farLeaf, lean } from './spare.js';

// painted white and red at the foot, as the roads department does
const band = (g, c1 = '#5a4030') => {
  paint(g, c1, 0.9);
  const p = g.attributes.position,
    c = g.attributes.color,
    a = new T.Color('#f1ead8'),
    b = new T.Color('#b8361f');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < 1.35 && Math.hypot(p.getX(i), p.getZ(i)) < 1) {
      const q = y > 0.5 && y < 0.9 ? b : a;
      c.setXYZ(i, q.r, q.g, q.b);
    }
  }
  return g;
};
// gives wood and leaves, once as they are close by and once for further on
const NEAR_LEAF = lean(leaf(0.38, 1.05, 0.16, 2)),
  FAR_LEAF = farLeaf(0.38, 1.05);
const leafy = (low, seed, o, col, size, each) => {
  const t = tree({ seed, ...o }),
    r = rng(seed),
    L = [[], []],
    q = new T.Object3D(),
    n = Math.min(low ? 380 : 640, Math.floor(t.tips.length * each));
  for (let i = 0; i < n; i++) {
    const [p] = t.tips[Math.floor(r() * t.tips.length)],
      s = mix(size[0], size[1], r());
    q.position.set(p.x + (r() - 0.5) * 0.7, p.y + (r() - 0.5) * 0.6, p.z + (r() - 0.5) * 0.7);
    q.rotation.set(r() * 2 - 0.4, r() * TAU, r() * 1.4 - 0.7);
    q.scale.setScalar(s);
    q.updateMatrix();
    const c = new T.Color(col[Math.floor(r() * col.length)]);
    [NEAR_LEAF, FAR_LEAF].forEach((g, i) => L[i].push(paint(g.clone().applyMatrix4(q.matrix), c, 0.6)));
  }
  return {
    near: [band(t.wood), join(L[0])],
    far: [band(tree({ seed, ...o, sides: 5 }).wood), join(L[1])],
  };
};
// what the trees of one kind are drawn with: n of them. Only those close by throw a shadow that can be seen
const planted = ({ inst, bark, lm }, [wood, leaves], n, shadow) => [
  inst(wood, bark, n, shadow),
  inst(leaves, lm, n, shadow),
];

// Broad trees over the road.
export function shade(k) {
  const { rows, low } = k;
  const kinds = [
      leafy(
        low,
        3,
        { height: 9, girth: 0.34, levels: 4, spread: 0.62, bare: 0.3 },
        ['#4f7a24', '#3c6a1e', '#6d9430'],
        [0.7, 1.2],
        6,
      ),
      leafy(
        low,
        8,
        { height: 8, girth: 0.3, levels: 4, spread: 0.7, bare: 0.27 },
        ['#587f28', '#42701f', '#7a9a34'],
        [0.7, 1.2],
        6,
      ),
    ],
    nT = 34,
    trees = (at, shadow) => kinds.map((t) => planted(k, t[at], nT, shadow));
  rows.push(
    new Row(
      trees('near', true),
      13,
      34,
      (s, r, j) => {
        const p = P(s),
          k = share(1, p) * 0.75 + share(2, p) * 0.55 + share(5, p) * 0.5;
        const L = r() < 0.5;
        return r() < k
          ? [r() * 5, L ? -6.6 - r() * 2.5 : 15.4 + r() * 3, 0.8 + r() * 0.45, r() * TAU, 0, j & 1]
          : null;
      },
      trees('far', false),
    ),
  );
}

// Thin thorn trees for the dry places.
export function thorns(k) {
  const { rows, low } = k;
  const kj = leafy(
    low,
    12,
    { height: 5, girth: 0.2, levels: 4, spread: 0.95, up: 0.02, bare: 0.34, twist: 0.9 },
    ['#7d8240', '#959a50', '#6a7036'],
    [0.22, 0.42],
    7,
  );
  for (const [wood] of [kj.near, kj.far]) paint(wood, '#6b4a30', 0.9);
  rows.push(
    new Row(
      [planted(k, kj.near, 40, true)],
      11,
      40,
      (s, r) => {
        const p = P(s),
          k = share(0, p) * 0.5 + share(4, p) * 0.55,
          L = r() < 0.55;
        return r() < k
          ? [r() * 8, L ? -8 - r() ** 2 * 50 : 17 + r() ** 2 * 50, 0.7 + r() * 0.6, r() * TAU]
          : null;
      },
      [planted(k, kj.far, 40, false)],
    ),
  );
}

// Palms, by the rice.
const palm = (far) => {
  const fr = [],
    frond = far ? farLeaf : (w, l) => lean(leaf(w, l, 0.1, 2));
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + (i % 2) * 0.2,
      dr = 0.15 + (i % 3) * 0.42,
      pts = [0, 1, 2, 3, 4].map((k) => {
        const t = k / 4;
        return V(Math.cos(a) * t * 2.5, 0.5 * Math.sin(t * 2.2) - dr * t * t * 1.7, Math.sin(a) * t * 2.5);
      }),
      c = new T.CatmullRomCurve3(pts);
    for (let k = 1; k < 16; k++) {
      const t = k / 16,
        p0 = c.getPoint(t);
      for (const q of [-1, 1]) {
        const g = frond(0.055, 0.62 * Math.sin(Math.PI * Math.min(0.95, t * 0.8 + 0.16)));
        g.rotateX(1.9);
        g.rotateY(-a + Math.PI / 2 + q * 1.05);
        g.translate(p0.x, p0.y, p0.z);
        fr.push(paint(g, k % 2 ? '#4c7d22' : '#6c982e', 0.5));
      }
    }
    fr.push(
      paint(
        pipe(pts, (t) => 0.035 * (1 - t * 0.8), far ? 3 : 5, far ? 4 : 8),
        '#8a8a3a',
      ),
    );
  }
  const crown = join(fr);
  crown.translate(0.7, 7.6, 0);
  const trunk = paint(
      pipe(
        [
          [0, -0.2, 0],
          [0.1, 2, 0],
          [0.34, 5, 0],
          [0.7, 7.6, 0],
        ],
        (t) => 0.2 - 0.09 * t + 0.12 * Math.pow(1 - t, 8),
        far ? 5 : 9,
        far ? 9 : 26,
      ),
      '#6d5743',
      0.9,
    ),
    nuts = [0, 1, 2, 3].map((i) =>
      paint(
        at(
          ball(0.13, far ? 5 : 8, far ? 3 : 6),
          0.7 + Math.cos(i * 1.6) * 0.22,
          7.45,
          Math.sin(i * 1.6) * 0.22,
        ),
        '#7a5a20',
      ),
    );
  return [join([trunk, ...nuts]), crown];
};
export function palms(k) {
  k.rows.push(
    new Row(
      [planted(k, palm(false), 24, true)],
      17,
      26,
      (s, r) => {
        const p = P(s),
          k = share(2, p) * 0.75 + share(5, p) * 0.25 + share(1, p) * 0.12,
          L = r() < 0.5;
        return r() < k
          ? [
              r() * 9,
              L ? -9 - r() * 26 : 18 + r() * 30,
              0.85 + r() * 0.45,
              r() * TAU,
              0,
              0,
              (r() - 0.5) * 0.12,
            ]
          : null;
      },
      [planted(k, palm(true), 24, false)],
    ),
  );
}

// Tea in clipped cushions, and the tall thin trees that shade it.
export function teaGarden(k) {
  const { inst, lm, rows, low } = k;
  const oak = leafy(
    low,
    21,
    { height: 13, girth: 0.2, levels: 3, spread: 0.5, bare: 0.5, up: 0.2 },
    ['#2d5a2c', '#3f6e36', '#577f45'],
    [0.6, 1.1],
    9,
  );
  rows.push(
    new Row(
      [planted(k, oak.near, 44, true)],
      9,
      44,
      (s, r) => {
        const p = P(s),
          L = r() < 0.62;
        return r() < share(3, p) * 0.8
          ? [r() * 7, L ? -7 - r() ** 1.5 * 60 : 17 + r() * 24, 0.75 + r() * 0.5, r() * TAU]
          : null;
      },
      [planted(k, oak.far, 44, false)],
    ),
  );
  // n leaves on a dark cushion
  const bush = (n, lg, q) => {
    const L = [],
      r = rng(4);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        z = Math.sqrt(r()),
        g = lg.clone();
      g.rotateX(r() * 1.6);
      g.rotateY(r() * TAU);
      g.translate(Math.cos(a) * z * 0.62, 0.62 * Math.pow(1 - z ** 4, 0.5) + 0.02, Math.sin(a) * z * 0.62);
      L.push(paint(g, ['#5fa02c', '#3f7d20', '#8bc23c'][i % 3], 0.45));
    }
    const c = new T.SphereGeometry(0.62, ...q, 0, TAU, 0, Math.PI / 2);
    c.scale(1, 0.95, 1);
    return join([...L, paint(c, '#1c4212', 0.8)]);
  };
  const nB = low ? 220 : 440,
    tea = [bush(130, farLeaf(0.075, 0.17), [10, 5]), bush(44, farLeaf(0.13, 0.28), [8, 3])].map((g) => [
      [inst(g, lm, nB, false)],
    ]);
  rows.push(
    new Row(
      tea[0],
      0.5,
      nB,
      (s, r, j) => {
        const p = P(s);
        if (r() > share(3, p) * 0.97) return null;
        const q = j % 8,
          L = q < 6;
        return [
          (r() - 0.5) * 0.3,
          L ? -6 - q * 1.55 - r() * 0.2 : 15.2 + (q - 6) * 1.5,
          1.05 + r() * 0.25,
          r() * TAU,
        ];
      },
      tea[1],
    ),
  );
}
