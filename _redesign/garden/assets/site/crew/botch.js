/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the gardener: flowerpots. His head is a wide pot on its side, his face the black glaze inside it, and something grows out of the top all year.
import * as T from '../kit/three.min.js';
import { TAU, mix, rng } from '../kit/shape.js';
import { V, at, ball, box, can, join, mesh, paint, pipe, ring, sheet, turn } from '../kit/geo.js';
import { Puppet } from '../kit/mascot.js';
import { thinStuff } from '../kit/nature.js';
import { CREAM, EMBER, INK, cane, glazed, raw, shine } from './pottery.js';
import { botchPoses } from './poses.js';

const both = (f) => [-1, 1].flatMap(f),
  pill = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);

// a pot turned on a wheel and then pressed a little square
function squared(g, wide, high, p = 3.1) {
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      r = Math.hypot(x, y) || 1,
      k = Math.pow(Math.pow(Math.abs(x / r), p) + Math.pow(Math.abs(y / r), p), -1 / p);
    a.setXY(i, x * (r > 1e-3 ? k : 1) * wide, y * (r > 1e-3 ? k : 1) * high);
  }
  g.computeVertexNormals();
  return g;
}
// the mouth of the pot looks along z
const facing = (pts, n = 56) => at(turn(pts, n), 0, 0, 0, Math.PI / 2);

const HEAD = [
    [0, -0.5],
    [0.27, -0.5],
    [0.33, -0.49],
    [0.42, -0.42],
    [0.5, -0.26],
    [0.545, -0.05],
    [0.56, 0.1],
    [0.565, 0.13],
    [0.625, 0.145],
    [0.64, 0.17],
    [0.645, 0.36],
    [0.63, 0.395],
    [0.6, 0.405],
    [0.565, 0.39],
    [0.55, 0.34],
    [0.545, 0.22],
  ],
  FACE = [
    [0.55, 0.24],
    [0.42, 0.3],
    [0.2, 0.335],
    [0, 0.34],
  ],
  BODY = [
    [0, 0],
    [0.25, 0],
    [0.27, 0.02],
    [0.335, 0.44],
    [0.34, 0.46],
    [0.385, 0.47],
    [0.395, 0.49],
    [0.4, 0.6],
    [0.385, 0.625],
    [0.35, 0.625],
    [0.33, 0.6],
    [0.325, 0.53],
    [0, 0.53],
  ],
  BOOT = [
    [0.21, 0.0],
    [0.205, 0.07],
    [0.195, 0.085],
    [0.16, 0.09],
    [0.125, 0.23],
    [0.1, 0.25],
    [0, 0.25],
  ],
  SAUCER = [
    [0, 0.0],
    [0.15, 0.0],
    [0.2, 0.05],
    [0.235, 0.1],
    [0.22, 0.11],
    [0.17, 0.06],
    [0, 0.045],
  ];

export const ARM = [0.36, 0.4]; // upper arm, lower arm
// a length of bamboo with a knot in it
const stick = (l, r = 0.055) => [
  cane(at(can(r, r * 1.02, l, 12), 0, -l / 2, 0)),
  cane(at(ring(r * 1.02, r * 0.2, 14, 6), 0, -l * 0.42, 0, Math.PI / 2), '#8d6d3a'),
];
const cord = (R, y, n = 3) =>
  Array.from({ length: n }, (_, i) =>
    paint(at(ring(R, 0.018, 16, 6), 0, y + i * 0.03, 0, Math.PI / 2 + 0.1), '#8a6a3c', 0.95),
  );

const EYES = {
  open: () => both((s) => shine(at(pill(0.058, 0.17), s * 0.17, 0, 0, 0, 0, 0, [1, 1, 0.4]))),
  happy: () =>
    both((s) =>
      shine(
        pipe(
          [V(s * 0.17 - 0.085, -0.055, 0), V(s * 0.17, 0.065, 0.01), V(s * 0.17 + 0.085, -0.055, 0)],
          0.027,
          8,
          12,
        ),
      ),
    ),
  shut: () => both((s) => shine(at(pill(0.024, 0.13), s * 0.17, 0, 0, 0, 0, Math.PI / 2, [1, 1, 0.6]))),
};

function head(p) {
  const r = rng(12),
    moss = Array.from({ length: 34 }, () => {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 0.27;
      return paint(
        at(ball(1, 8, 6), 0.1 + Math.cos(a) * d * 1.2, 0.97 - d * 0.1, -0.1 + Math.sin(a) * d, 0, 0, 0, [
          0.075 + r() * 0.04,
          0.055,
          0.075,
        ]),
        r() < 0.5 ? '#52631a' : '#6d7d22',
        0.95,
      );
    });
  p.add(
    'head',
    'body',
    [0, 0.61, 0],
    [
      raw(at(squared(facing(HEAD), 1.1, 0.88), 0, 0.5, 0.06)),
      glazed(at(squared(facing(FACE), 1.1, 0.88), 0, 0.5, 0.06), INK),
      ...both((s) => [
        raw(at(turn(SAUCER, 32), s * 0.6, 0.48, 0.0, 0, 0, -s * Math.PI * 0.5), '#8f5534'),
        raw(at(ball(0.07, 14, 10), s * 0.68, 0.48, 0.0), EMBER),
      ]),
      ...moss,
      cane(at(can(0.14, 0.16, 0.16, 14), 0, 0.0, 0), '#8d6d3a'),
    ],
  );
  p.add('open', 'head', [0, 0.52, 0.405], EYES.open(), 'glow');
  p.add('happy', 'head', [0, 0.52, 0.405], EYES.happy(), 'glow');
  p.add('shut', 'head', [0, 0.48, 0.405], EYES.shut(), 'glow');
  p.add(
    'antenna',
    'head',
    [-0.33, 0.88, 0.02],
    [
      cane(pipe([V(0, -0.05, 0), V(0.01, 0.16, 0), V(-0.05, 0.3, 0.01), V(-0.17, 0.44, 0.03)], 0.028, 8, 18)),
      cane(at(ball(0.036, 10, 8), 0.005, 0.17, 0), '#8d6d3a'),
      paint(at(box(0.17, 0.17, 0.17, 0.04, 3), -0.2, 0.5, 0.03, 0.2, 0.3, 0.35), EMBER, 0.35, 0, 0.35),
    ],
  );
}

function limbs(p) {
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add('arm' + side, 'body', [s * 0.41, 0.5, 0], [raw(ball(0.085, 16, 12)), ...stick(ARM[0])]);
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -ARM[0], 0],
      [
        ...cord(0.062, -0.03),
        ...stick(ARM[1] - 0.06, 0.05),
        glazed(at(ball(0.115, 18, 12), 0, -ARM[1], 0.01), EMBER),
        glazed(at(ball(0.05, 12, 8), -s * 0.08, -ARM[1] + 0.02, 0.06), EMBER),
      ],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.17, 0.02, 0],
      [
        cane(at(can(0.07, 0.07, 0.24, 12), 0, -0.1, 0)),
        raw(at(turn(BOOT, 28), 0, -0.41, 0.05, 0, 0, 0, [1, 1, 1.25]), '#8f5534'),
      ],
    );
  }
}

/* What grows on his head follows the year: a flower in spring, leaves in summer, the same leaves red, then a bare twig. */
function sprout(w) {
  const g = new T.Group(),
    leaf = (l) =>
      sheet(4, 5, (a, b) => {
        const x = (a - 0.5) * 2,
          k = 0.3 * l * Math.sin(Math.PI * Math.pow(b, 0.8));
        return [x * k, 0.12 * b - 0.5 * b * b * l + 0.25 * k * x * x, b * l];
      }),
    round = (n, y, l, o = 0) =>
      Array.from({ length: n }, (_, i) => at(leaf(l), 0, y, 0, 0, o + (i / n) * TAU, 0)),
    green = thinStuff(w.wind, {
      color: '#6f9a2c',
      rough: 0.5,
      back: 1.1,
      vary: 0,
      key: 'sprout',
      cut: 'diffuseColor.rgb*=(.75+.45*vL.y)*(1.-.35*smoothstep(.06,.0,abs(vL.x-.5)));',
    }),
    pink = thinStuff(w.wind, {
      color: '#ffffff',
      rough: 0.6,
      vary: 0,
      key: 'spbloom',
      cut: 'diffuseColor.rgb=mix(vec3(.93,.36,.50),vec3(1.,.80,.86),smoothstep(0.,.7,vL.y));',
    }),
    leaves = mesh(join([...round(5, 0.2, 0.36), ...round(4, 0.32, 0.27, 0.6)]), green),
    petals = (y, x, s) =>
      Array.from({ length: 5 }, (_, i) =>
        at(
          sheet(3, 3, (a, b) => {
            const u = (a - 0.5) * 2;
            return [
              u * 0.085 * Math.sin(Math.PI * Math.pow(b, 0.6)) * s,
              0.05 * b + 0.04 * u * u * b,
              0.17 * b * s,
            ];
          }),
          x,
          y,
          0,
          0,
          (i / 5) * TAU,
          0,
        ),
      ),
    bloom = mesh(join([...petals(0.42, 0, 1), ...petals(0.29, 0.1, 0.75)]), pink);
  g.add(leaves, bloom);
  g.userData.step = () => {
    const k = w.uLeaf.value,
      red = Math.min(1, Math.max(0, (w.sand.u.uSeas.value - 1.9) * 2.2));
    leaves.scale.setScalar(Math.max(0.001, 0.25 * w.uBloom.value + k * 1.05));
    leaves.visible = k > 0.02 || w.uBloom.value > 0.02;
    green.color.setRGB(mix(0.16, 0.72, red), mix(0.33, 0.1, red), mix(0.03, 0.015, red));
    bloom.scale.setScalar(Math.max(0.001, w.uBloom.value));
    bloom.visible = w.uBloom.value > 0.02;
  };
  return g;
}

export function makeBotch(w, clay) {
  const me = { walked: 0 },
    p = new Puppet(botchPoses(me), { mat: clay, seed: 3 });
  p.me = me;
  p.add(
    'body',
    null,
    [0, 0.41, 0],
    [
      raw(turn(BODY, 40)),
      paint(at(can(0.3, 0.32, 0.12, 24), 0, 0.59, 0), '#1d130c', 0.95),
      glazed(at(ball(1, 30, 20), 0, 0.27, 0.19, -0.16, 0, 0, [0.21, 0.2, 0.13]), CREAM),
    ],
  );
  head(p);
  limbs(p);
  const twig = p.add(
    'twig',
    'head',
    [0.12, 0.96, -0.1],
    [cane(pipe([V(0, -0.02, 0), V(0.02, 0.18, 0), V(0, 0.4, 0)], 0.018, 6, 10), '#5d5a28')],
  );
  const plant = sprout(w);
  twig.add(plant);
  p.grow = plant.userData.step;
  return p.tick(0);
}
