/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few shapes everything is built from: box, wheel, drum, tube, ball, dome, tree, people.
import { mix, TAU } from './kit/shape.js';
import { figures } from './figures.js';
import { SOFTNESS } from './puppet.js';

const wheel = (u) => [Math.cos(u * TAU), Math.sin(u * TAU)];
// the box everything square is made of, 1 long, 1 wide, 1 high, standing on its foot
function box(g, face) {
  const P = [],
    N = [],
    I = [];
  for (const n of face) {
    const b = P.length / 3,
      u = n[1] ? [1, 0, 0] : [n[2], 0, -n[0]],
      v = n[1] ? [0, 0, 1] : [0, 1, 0];
    for (const [a, c] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ]) {
      P.push(n[0] * 0.5 + u[0] * a + v[0] * c, n[1] * 0.5 + v[1] * c + 0.5, n[2] * 0.5 + u[2] * a + v[2] * c);
      N.push(...n);
    }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  g.add('box', P, N, I);
}
// barrels, pipes, heads of trees, domes. A shape with a number behind its name is the same with fewer sides, for far away
function round(g) {
  const side = (nu, a, b) => [
      nu,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * a, v, s * a],
          [c * b, 0, s * b],
        ];
      },
    ],
    lid = (nu, y, a, b = 0) => [
      nu,
      1,
      (u, v) => {
        const [c, s] = wheel(u),
          q = mix(a, b, v);
        return [
          [c * q, y, s * q],
          [0, 1, 0],
        ];
      },
    ],
    drum = (nu, r) => [side(nu, r, 1), lid(nu, 1, 0, r)],
    ball = (nu, nv, r) => [
      [
        nu,
        nv,
        (u, v) => {
          const [c, s] = wheel(u),
            a = v * Math.PI,
            q = Math.sin(a),
            y = -Math.cos(a);
          return [
            [c * q * r, y * 0.5 + 0.5, s * q * r],
            [c * q, y, s * q],
          ];
        },
      ],
    ];
  g.skin('drum', drum(12, 0.5));
  g.skin('drum1', drum(6, 0.525));
  g.skin('tube', [
    side(14, 0.5, 1),
    lid(14, 1, 0.5, 0.4),
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * 0.4, mix(1, 0.55, v), s * 0.4],
          [-c, 0, -s],
        ];
      },
    ],
    lid(14, 0.56, 0, 0.4),
  ]);
  g.skin('tube1', [side(6, 0.525, 1), lid(6, 0.79, 0, 0.525)]);
  g.skin('ball', ball(8, 5, 0.5));
  g.skin('ball1', ball(6, 4, 0.52));
  g.skin('ball2', ball(5, 3, 0.55));
  g.skin('dome', [
    [
      20,
      7,
      (u, v) => {
        const [c, s] = wheel(u),
          a = (v * Math.PI) / 2,
          q = Math.cos(a),
          y = Math.sin(a);
        return [
          [c * q * 0.5, y, s * q * 0.5],
          [c * q, y * 0.6, s * q],
        ];
      },
    ],
  ]);
}
// a pointed roof, and a house roof
function roofs(g) {
  {
    const P = [],
      N = [],
      I = [];
    for (let k = 0; k < 4; k++) {
      const [c, s] = wheel(k / 4 + 0.125),
        [c2, s2] = wheel(k / 4 + 0.375),
        q = Math.SQRT1_2,
        b = P.length / 3;
      P.push(c * q, 0, s * q, c2 * q, 0, s2 * q, 0, 1, 0);
      const n = [(c + c2) / 2, 0.5, (s + s2) / 2],
        l = Math.hypot(...n);
      for (let j = 0; j < 3; j++) N.push(...n.map((v) => v / l));
      I.push(b, b + 1, b + 2);
    }
    g.add('spire', P, N, I);
  }
  {
    const P = [],
      N = [],
      I = [],
      q = [
        [-0.5, 0, -0.5],
        [0.5, 0, -0.5],
        [0.5, 0, 0.5],
        [-0.5, 0, 0.5],
        [-0.5, 1, 0],
        [0.5, 1, 0],
      ];
    for (const [f, n] of [
      [
        [3, 2, 5, 4],
        [0, 0.5, 1],
      ],
      [
        [1, 0, 4, 5],
        [0, 0.5, -1],
      ],
      [
        [0, 3, 4],
        [-1, 0, 0],
      ],
      [
        [2, 1, 5],
        [1, 0, 0],
      ],
    ]) {
      const b = P.length / 3,
        l = Math.hypot(...n);
      for (const k of f) {
        P.push(...q[k]);
        N.push(n[0] / l, n[1] / l, n[2] / l);
      }
      I.push(b, b + 1, b + 2);
      if (f.length > 3) I.push(b, b + 2, b + 3);
    }
    g.add('gable', P, N, I);
  }
}
// the smooth ones, for the two on the raft: a soft box, a ball, a rod
function soft(g) {
  const smooth = (p, nu, nv) => [
    [
      nu,
      nv,
      (u, v) => {
        const a = u * TAU,
          b = (v - 0.5) * Math.PI,
          d = [Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)],
          k = d.reduce((s, c) => s + Math.abs(c) ** p, 0) ** (-1 / p),
          q = d.map((c) => c * k);
        return [q, q.map((c) => Math.sign(c) * Math.abs(c) ** (p - 1))];
      },
    ],
  ];
  g.skin('soft', smooth(SOFTNESS, 28, 18));
  g.skin('orb', smooth(2, 22, 12));
  g.skin('rod', [
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(-u);
        return [
          [c, v, s],
          [c, 0, s],
        ];
      },
    ],
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(-u);
        return [
          [c * (1 - v), 1, s * (1 - v)],
          [0, 1, 0],
        ];
      },
    ],
  ]);
}
export function meshes({ g, face }) {
  box(g, face);
  round(g);
  roofs(g);
  soft(g);
  const { POSE, person, kid } = figures();
  return { wheel, POSE, person, kid };
}
