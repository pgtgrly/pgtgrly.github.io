/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, his dog: ivory stoneware, dipped in teal, with a roof tile for an ear and a twig for a tail.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { V, at, ball, box, can, paint, pipe, sheet } from '../kit/geo.js';
import { Puppet } from '../kit/mascot.js';
import { EMBER, INK, IVORY, TEAL, cane, dipped, glazed, shine } from './pottery.js';
import { fetchPoses } from './poses.js';

const both = (f) => [-1, 1].flatMap(f),
  pill = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);

const EYES = {
  open: () => both((s) => shine(at(pill(0.04, 0.095), s * 0.105, 0, 0, 0, 0, 0, [1, 1, 0.4]))),
  happy: () =>
    both((s) =>
      shine(
        pipe(
          [V(s * 0.105 - 0.058, -0.035, 0), V(s * 0.105, 0.045, 0.008), V(s * 0.105 + 0.058, -0.035, 0)],
          0.02,
          8,
          10,
        ),
      ),
    ),
  shut: () => both((s) => shine(at(pill(0.017, 0.085), s * 0.105, 0, 0, 0, 0, Math.PI / 2, [1, 1, 0.6]))),
};
// a curved tile, hung from its upper edge: outside, inside, and the rim between them
const tile = (w, l, bend) =>
  [0, 0.03].map((t) => {
    const g = sheet(8, 8, (a, b) => {
      const q = (a - 0.5) * 2.2;
      return [
        Math.cos(q) * bend - bend + b * 0.1 - t,
        -b * l,
        (t ? 1 : -1) * Math.sin(q) * w * (0.78 + 0.3 * b),
      ];
    });
    return g;
  });
// two strands laid round each other
const rope = (R, r) =>
  [0, Math.PI].map((o) =>
    paint(
      pipe(
        Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * TAU,
            b = a * 11 + o,
            q = R + Math.cos(b) * r * 0.6;
          return V(Math.cos(a) * q, Math.sin(b) * r * 0.6, Math.sin(a) * q);
        }),
        r * 0.72,
        6,
        150,
        true,
      ),
      EMBER,
      0.9,
    ),
  );

function head(p) {
  p.add(
    'head',
    'body',
    [0, 0.33, 0.55],
    [
      glazed(at(box(0.6, 0.54, 0.5, 0.21, 6), 0, 0.24, 0.04), IVORY),
      glazed(at(ball(1, 30, 18), 0, 0.3, 0.2, 0, 0, 0, [0.272, 0.2, 0.13]), INK),
      glazed(at(box(0.34, 0.21, 0.36, 0.1, 5), 0, 0.06, 0.34), IVORY),
      glazed(at(ball(0.075, 16, 12), 0, 0.14, 0.52, 0, 0, 0, [1, 0.75, 0.8]), '#15191a'),
      paint(
        pipe(
          [
            V(-0.105, 0.075, 0.5),
            V(-0.055, 0.035, 0.528),
            V(0, 0.062, 0.532),
            V(0.055, 0.035, 0.528),
            V(0.105, 0.075, 0.5),
          ],
          0.0095,
          6,
          20,
        ),
        '#3c2a20',
        0.8,
      ),
      glazed(at(ball(1, 16, 12), -0.27, 0.5, -0.06, 0, 0, 0.5, [0.06, 0.15, 0.12]), TEAL),
    ],
  );
  p.add('open', 'head', [0, 0.3, 0.325], EYES.open(), 'glow');
  p.add('happy', 'head', [0, 0.3, 0.325], EYES.happy(), 'glow');
  p.add('shut', 'head', [0, 0.28, 0.325], EYES.shut(), 'glow');
  p.add(
    'ear',
    'head',
    [0.26, 0.47, -0.02],
    [
      ...tile(0.17, 0.42, 0.12).map((g) => glazed(g, TEAL)),
      glazed(at(ball(0.075, 14, 10), -0.02, 0, 0), TEAL),
    ],
  );
  p.add(
    'antenna',
    'head',
    [0.04, 0.49, -0.04],
    [
      cane(pipe([V(0, 0, 0), V(0.015, 0.1, 0), V(0.05, 0.2, 0)], 0.02, 8, 10)),
      paint(at(box(0.12, 0.12, 0.12, 0.03, 3), 0.06, 0.25, 0, 0.2, 0.4, -0.2), EMBER, 0.35, 0, 0.35),
    ],
  );
}

export function makeFetch(w, clay) {
  const me = { walked: 0 },
    p = new Puppet(fetchPoses(me), { mat: clay, seed: 2 });
  p.me = me;
  p.add(
    'body',
    null,
    [0, 0.56, 0],
    [
      dipped(at(box(0.5, 0.46, 0.98, 0.22, 6), 0, 0.04, 0)),
      dipped(at(can(0.16, 0.2, 0.26, 24), 0, 0.2, 0.44, 0.7, 0, 0)),
      ...rope(0.185, 0.045).map((g) => at(g, 0, 0.27, 0.51, 0.7, 0, 0)),
      ...both((s) => [
        paint(at(box(0.05, 0.22, 0.075, 0.02, 2), s * 0.25, 0.05, -0.26), '#3d4648', 0.7),
        paint(at(box(0.05, 0.075, 0.22, 0.02, 2), s * 0.25, 0.05, -0.26), '#3d4648', 0.7),
      ]),
    ],
  );
  head(p);
  p.add(
    'tail',
    'body',
    [0, 0.16, -0.46],
    [
      cane(
        pipe(
          [V(0, 0, 0), V(0, 0.1, -0.16), V(0, 0.3, -0.2), V(0, 0.42, -0.32), V(0, 0.6, -0.33)],
          (t) => 0.036 - t * 0.01,
          8,
          22,
        ),
        '#6d5a34',
      ),
      paint(at(ball(0.085, 16, 12), 0, 0.64, -0.33), '#f4efe2', 0.5),
    ],
  );
  for (const [end, z] of [
    ['F', 0.32],
    ['B', -0.32],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(
        'leg' + end + side,
        'body',
        [s * 0.18, -0.08, z],
        [
          glazed(at(ball(0.1, 16, 12), 0, 0, 0), IVORY),
          glazed(at(can(0.07, 0.06, 0.34, 16), 0, -0.2, 0), IVORY),
          glazed(at(box(0.17, 0.12, 0.24, 0.055, 4), 0, -0.42, 0.04), TEAL),
        ],
      );
  return p.tick(0);
}
