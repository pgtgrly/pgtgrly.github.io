/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as this workshop made them: lacquer over wood, gilt fittings, silk at the joints. Botch is the armourer.
// Fetch wears a suit of dog armour, laced like everybody else's; he has been told he looks fierce.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, pipe, ring, turn, V } from '../kit/geo.js';
import { FETCH_POSES, Puppet, ROBOT_POSES } from '../kit/mascot.js';
import { rng, TAU } from '../kit/shape.js';
import { Cords } from './silk.js';
import { SCALE, Scales } from './scales.js';
import { lace } from './lace.js';
import { fade } from './name.js';
import { clothed, cord, gilded, glowing, ironed, lacquered, matter, TONE } from './matter.js';

const TALL = 225; // mm to one unit of the kit's poses: Botch comes out at 450
const LONG = 235; // the same for Fetch
const EYES = '#f3ead2';
const SHELL = TONE.orange,
  DEEP = '#7d2410',
  CLOTH = '#22335f';
const both = (f) => [-1, 1].flatMap(f);
const band = (r, y, thick = 0.022, squash = [1, 1, 1]) =>
  gilded(at(ring(r, thick, 40, 8), 0, y, 0, Math.PI / 2, 0, 0, squash));

// eyes: tall and open, two little roofs when happy, two lines when shut
function eyes(p, [x, y, z], w, h) {
  const each = (f) => both((s) => f(s)).map((g) => glowing(g, EYES, 2.6));
  p.add(
    'open',
    'head',
    [0, y, z],
    each((s) => at(box(w, h, 0.02, 0.01), s * x, 0, 0)),
    'glow',
  );
  p.add(
    'happy',
    'head',
    [0, y + 0.02, z],
    each((s) =>
      [-1, 1].map((k) =>
        at(box(w * 1.25, w * 0.46, 0.02, 0.01), s * x + k * w * 0.42, 0, 0, 0, 0, k * -0.75),
      ),
    ),
    'glow',
  );
  p.add(
    'shut',
    'head',
    [0, y - 0.03, z],
    each((s) => at(box(w * 1.7, w * 0.38, 0.02, 0.01), s * x, 0, 0)),
    'glow',
  );
}

const POSES = {
  ...ROBOT_POSES,
  // both hands on the mask, held low, to see what is wrong with it
  study: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-1.02, 0, 0.32],
    armR: [-1.02, 0, -0.32],
    foreL: [-0.62],
    foreR: [-0.62],
    head: [0.34, Math.sin(t * 0.7) * 0.12, Math.sin(t * 0.45) * 0.14],
  }),
  // held out for you to say something nice about
  show: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-1.5, 0, 0.26],
    armR: [-1.5, 0, -0.26],
    foreL: [-0.3],
    foreR: [-0.3],
    head: [-0.06, 0, -0.16 + Math.sin(t * 1.3) * 0.05],
    eyes: 'happy',
  }),
  // wearing it: hands on the hips
  wear: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [0.1, 0, -0.85],
    armR: [0.1, 0, 0.85],
    foreL: [0, 0, 1.5],
    foreR: [0, 0, -1.5],
    head: [-0.12, Math.sin(t * 1.6) * 0.3, 0],
    body: [-0.05, 0, 0],
  }),
  hammer: (t) => {
    const s = (t * 1.5) % 1,
      up = s < 0.72 ? s / 0.72 : 1 - (s - 0.72) / 0.28;
    return {
      ...ROBOT_POSES.stand(t),
      armR: [-0.75 - up * 1.05, 0, -0.1],
      foreR: [-0.35 - up * 0.5],
      armL: [-0.8, 0, 0.1],
      foreL: [-0.4],
      head: [0.3, -0.1, 0],
      body: [0.06, 0, 0],
    };
  },
};

export function botch(flame) {
  const p = new Puppet(POSES, { mat: matter(flame, { scale: TALL }), seed: 1 });
  // a twisted headband, the way people wear one when they mean to get something done
  const round = Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      k = 1 / (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** 0.25;
    return V(s * k * 0.545, 0.79 + 0.03 * c, c * k * 0.43);
  });
  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      lacquered(at(box(0.72, 0.64, 0.56, 0.25, 5), 0, 0.3, 0), SHELL),
      lacquered(at(ball(1, 28, 18), 0, 0.33, 0.17, 0, 0, 0, [0.25, 0.26, 0.135]), TONE.ivory),
      // the apron, and its string
      clothed(at(box(0.62, 0.3, 0.05, 0.02, 3), 0, 0.09, 0.285), CLOTH),
      clothed(at(box(0.6, 0.2, 0.045, 0.02, 3), 0, -0.1, 0.3, -0.08), CLOTH),
      cord(
        [
          V(-0.3, 0.22, 0.27),
          V(-0.37, 0.24, 0),
          V(-0.2, 0.22, -0.29),
          V(0.2, 0.22, -0.29),
          V(0.37, 0.24, 0),
          V(0.3, 0.22, 0.27),
        ],
        0.02,
        TONE.ivory,
      ),
      band(0.17, 0.63, 0.026),
      ironed(at(can(0.14, 0.16, 0.14), 0, 0.66, 0)),
      ...both((s) => [
        lacquered(at(ball(0.13, 20, 14), s * 0.37, 0.47, 0), DEEP),
        gilded(at(ball(0.035, 10, 8), s * 0.49, 0.47, 0)),
      ]),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.7, 0],
    [
      lacquered(at(box(1.2, 0.94, 0.96, 0.29, 7), 0, 0.47, 0), SHELL),
      gilded(at(box(1.0, 0.74, 0.1, 0.05, 4), 0, 0.45, 0.45)),
      lacquered(at(box(0.92, 0.66, 0.1, 0.045, 4), 0, 0.45, 0.468), TONE.screen, 0.07),
      ...both((s) => [-1, 1].map((k) => gilded(at(ball(0.022, 10, 8), s * 0.475, 0.45 + k * 0.34, 0.5)))),
      ...both((s) => [
        lacquered(at(can(0.25, 0.28, 0.12, 32), s * 0.63, 0.42, -0.04, 0, 0, s * -Math.PI * 0.5), DEEP),
        gilded(
          at(
            turn(
              [
                [0, 0.03],
                [0.1, 0.05],
                [0.13, 0.02],
                [0.17, 0.02],
                [0.175, -0.02],
                [0, -0.02],
              ],
              28,
            ),
            s * 0.7,
            0.42,
            -0.04,
            0,
            0,
            s * -Math.PI * 0.5,
          ),
        ),
      ]),
      cord(round, 0.05, '#e9dfc6', 90),
      // the knot stands up on one side
      ...[
        [0.56, 0.86, 0.12, 0.9],
        [0.57, 0.86, -0.1, -0.6],
      ].map(([x, y, z, lean]) =>
        clothed(at(ball(1, 14, 10), x + 0.05, y + 0.06, z, lean, 0, -0.5, [0.045, 0.12, 0.05]), '#e9dfc6'),
      ),
      clothed(at(ball(0.062, 14, 10), 0.56, 0.8, 0.02), '#e9dfc6'),
    ],
  );
  eyes(p, [0.2, 0.47, 0.522], 0.11, 0.3);
  p.add(
    'antenna',
    'head',
    [-0.32, 0.9, -0.08],
    [
      ironed(pipe([V(0, 0, 0), V(-0.02, 0.18, 0), V(-0.03, 0.25, 0), V(-0.12, 0.4, 0.02)], 0.027, 9, 16)),
      lacquered(at(box(0.17, 0.17, 0.17, 0.035, 3), -0.15, 0.48, 0.02, 0, 0, 0.35), SHELL, 0.16),
      glowing(at(box(0.08, 0.08, 0.02, 0.01, 2), -0.15, 0.48, 0.108, 0, 0, 0.35), '#ffb070', 1.2),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.42, 0.48, 0],
      [
        lacquered(at(new T.CapsuleGeometry(0.086, 0.15, 8, 18), 0, -0.13, 0), SHELL),
        clothed(at(ring(0.082, 0.026, 24, 8), 0, -0.25, 0, Math.PI / 2), CLOTH),
        clothed(at(ring(0.082, 0.026, 24, 8), 0, -0.285, 0, Math.PI / 2), CLOTH),
      ],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.27, 0],
      [
        lacquered(at(new T.CapsuleGeometry(0.08, 0.12, 8, 18), 0, -0.12, 0), SHELL),
        at(band(0.088, 0), 0, -0.19, 0),
        lacquered(at(ball(0.125, 20, 14), 0, -0.27, 0.01), TONE.ivory),
      ],
    );
    // split-toed socks
    p.add(
      'leg' + side,
      'body',
      [s * 0.19, 0.04, 0],
      [
        lacquered(at(can(0.13, 0.12, 0.26, 24), 0, -0.12, 0), DEEP),
        at(band(0.13, 0), 0, -0.2, 0),
        clothed(at(box(0.27, 0.19, 0.3, 0.085, 4), 0, -0.29, 0.0), '#e9dfc6'),
        clothed(at(ball(1, 16, 12), s * -0.07, -0.31, 0.19, 0, 0, 0, [0.06, 0.075, 0.1]), '#e9dfc6'),
        clothed(at(ball(1, 16, 12), s * 0.055, -0.31, 0.18, 0, 0, 0, [0.085, 0.08, 0.11]), '#e9dfc6'),
        lacquered(at(box(0.31, 0.05, 0.47, 0.02, 2), 0, -0.4, 0.06), TONE.black),
      ],
    );
  }
  p.add(
    'tool',
    'foreR',
    [0, -0.3, 0.02],
    [
      lacquered(at(can(0.025, 0.03, 0.62, 12), 0, 0, 0.2, Math.PI / 2), TONE.wood, 0.4),
      ironed(at(box(0.11, 0.3, 0.11, 0.03, 2), 0, 0, 0.48), '#6a5246'),
    ],
  );
  p.group.scale.setScalar(TALL);
  return p.tick(0);
}

export function dog(flame) {
  const p = new Puppet(FETCH_POSES, { mat: matter(flame, { scale: LONG }), seed: 2 });
  const { ivory, teal } = TONE;
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      lacquered(at(box(0.48, 0.42, 1.0, 0.19, 5), 0, 0, 0), teal),
      lacquered(at(can(0.17, 0.19, 0.24, 24), 0, 0.17, 0.5, 0.75), teal),
      cord(
        Array.from({ length: 17 }, (_, i) => {
          const a = (i / 16) * TAU;
          return V(Math.sin(a) * 0.2, 0.2 - Math.cos(a) * 0.145, 0.53 + Math.cos(a) * 0.135);
        }),
        0.045,
        SHELL,
        60,
      ),
      gilded(at(ball(0.062, 16, 12), 0, 0.03, 0.72)), // a bell, so they always know where he is
      lacquered(at(box(0.09, 0.012, 0.01, 0.004), 0, 0.01, 0.782), TONE.screen),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      lacquered(at(box(0.58, 0.54, 0.5, 0.18, 6), 0, 0.24, 0.04), ivory),
      gilded(at(box(0.5, 0.31, 0.05, 0.025, 3), 0, 0.29, 0.27)),
      lacquered(at(box(0.46, 0.27, 0.06, 0.025, 3), 0, 0.29, 0.28), TONE.screen, 0.07),
      lacquered(at(box(0.36, 0.2, 0.36, 0.085, 5), 0, 0.06, 0.38), ivory),
      lacquered(at(box(0.3, 0.06, 0.3, 0.025, 2), 0, -0.05, 0.36), teal),
      lacquered(at(box(0.13, 0.09, 0.09, 0.035, 3), 0, 0.17, 0.55), TONE.black, 0.1),
      // a plate for the forehead, with a small crest of its own
      gilded(at(box(0.3, 0.05, 0.34, 0.02, 3), 0, 0.5, 0.1, 0.12)),
      gilded(at(box(0.05, 0.16, 0.03, 0.012), 0, 0.59, 0.25)),
      gilded(at(box(0.16, 0.05, 0.03, 0.012), 0, 0.59, 0.25)),
    ],
  );
  eyes(p, [0.11, 0.3, 0.317], 0.066, 0.16);
  p.add(
    'ear',
    'head',
    [0, 0.42, -0.02],
    both((s) => [
      lacquered(at(box(0.08, 0.4, 0.24, 0.035, 4), s * 0.34, -0.15, -0.04, 0, 0, s * 0.12), teal),
      gilded(at(ball(0.04, 12, 9), s * 0.37, 0.03, 0.02)),
    ]),
  );
  p.add(
    'antenna',
    'head',
    [-0.17, 0.5, -0.05],
    [
      ironed(at(can(0.016, 0.016, 0.17, 10), 0, 0.08, 0)),
      lacquered(at(box(0.1, 0.1, 0.1, 0.025, 3), 0, 0.2, 0), SHELL, 0.16),
    ],
  );
  p.add(
    'tail',
    'body',
    [0, 0.12, -0.48],
    [
      ironed(
        pipe(
          [V(0, 0, 0), V(0, 0.13, -0.19), V(0, 0.2, -0.22), V(0, 0.33, -0.17), V(0, 0.52, -0.3)],
          (t) => 0.036 - t * 0.008,
          10,
          26,
        ),
        '#2f6660',
      ),
      lacquered(at(box(0.11, 0.13, 0.11, 0.03, 3), 0, 0.57, -0.33), ivory),
    ],
  );
  for (const [end, z] of [
    ['F', 0.36],
    ['B', -0.34],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(
        'leg' + end + side,
        'body',
        [s * 0.18, -0.1, z],
        [
          gilded(at(ball(0.07, 16, 10), s * 0.04, 0, 0)),
          lacquered(at(can(0.066, 0.055, 0.4, 18), 0, -0.22, 0), teal),
          at(band(0.062, 0, 0.016), 0, -0.36, 0),
          lacquered(at(box(0.17, 0.11, 0.25, 0.05, 4), 0, -0.465, 0.05), ivory),
        ],
      );
  p.joints.body.add(coat(flame));
  p.group.scale.setScalar(LONG);
  return p.tick(0);
}

// his armour: two small skirts over the back, laced from saffron to scarlet, and a gilt plus on each hip
function coat(flame) {
  const g = new T.Group(),
    scales = new Scales(flame, { seed: 31 }),
    cords = new Cords(flame, { detail: [3, 6], seed: 32 }),
    any = rng(8),
    cols = 35,
    rows = 4;
  for (const s of [-1, 1])
    lace({
      cols,
      rows,
      // over the spine and down one side, standing a little clear of him
      sheet(x, y) {
        const d = -y / (rows * SCALE.row),
          a = 0.12 + d * 1.5,
          r = 72 + d * 14;
        const out = V(s * Math.sin(a), Math.cos(a), 0),
          down = V(s * Math.cos(a), -Math.sin(a), 0);
        const side = V(0, 0, -s);
        return {
          at: V(s * Math.sin(a) * r * 0.92, Math.cos(a) * r - 10 - d * 34, -s * x - 4),
          side,
          out: out.addScaledVector(down, -0.0001).normalize(),
        };
      },
      dye: (c, r) => fade(r / (rows - 1)),
      loose: () => 0.4 * any(),
      pick: () => ({ scales, cords }),
      last: 'none',
      any,
    });
  g.add(scales.mesh(), cords.mesh());
  const plus = both((s) => [
    gilded(at(box(7, 34, 12, 2), s * 94, 2, -74)),
    gilded(at(box(7, 12, 34, 2), s * 94, 2, -74)),
  ]);
  const spine = cord([V(0, 68, 112), V(0, 74, 40), V(0, 74, -60), V(0, 66, -116)], 6, TONE.indigo);
  for (const piece of [...plus, spine]) g.add(new T.Mesh(piece, matter(flame)));
  g.scale.setScalar(1 / LONG);
  return g;
}
