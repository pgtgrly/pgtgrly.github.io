/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, in orange enamel. He sits on the one part that he should not sit on, with his mug. His tummy is a small seconds dial, and it keeps the time.
import { at, ball, box, pipe, ring, turn } from '../kit/geo.js';
import { smooth as ease, mix } from '../kit/shape.js';
import { plate, teeth } from '../metal.js';
import { Toy, E, disc, jewel } from './toy.js';

const SIP = 9; // seconds from one sip to the next

const crown = (side) => {
  // his ears are two crowns off a watch
  const g = plate(teeth(22, 0.034), [], -0.13, 0.13, 0.03);
  g.rotateY((side * Math.PI) / 2);
  return g.translate(side * 1.24, 0.92, 0);
};
const mug = () => [
  [
    [
      turn(
        [
          [0, -0.32],
          [0.3, -0.32],
          [0.34, -0.26],
          [0.34, 0.32],
          [0.29, 0.34],
          [0.27, 0.3],
          [0.27, 0.16],
          [0, 0.16],
        ],
        36,
      ),
      at(ring(0.18, 0.05, 24, 10), 0.4, 0, 0),
    ],
    E.pale(),
  ],
  [
    turn(
      [
        [0, 0.2],
        [0.27, 0.2],
      ],
      30,
    ),
    E.coffee(),
  ],
  [at(ring(0.335, 0.022, 36, 8), 0, 0.31, 0, Math.PI / 2), E.gold()],
];

export class Botch extends Toy {
  constructor() {
    super();
    this.blink = 0.3;
    const body = this.piece(
      [0, 0, 0],
      [
        [at(ball(1, 40, 28), 0, 0.78, 0, 0, 0, 0, [0.86, 0.82, 0.72]), E.orange()],
        [
          [at(disc(0.56, 0, 0.1, 0.5), 0, 0.78, 0.66), at(ring(0.3, 0.09, 30, 10), 0, 1.6, 0, Math.PI / 2)],
          E.steel(),
        ],
        [at(disc(0.51, 0, 0.06), 0, 0.78, 0.66), E.pale()],
        [
          Array.from({ length: 12 }, (_, i) =>
            at(box(0.03, i % 3 ? 0.06 : 0.12, 0.02), 0, 0.42, 0, 0, 0, (i * Math.PI) / 6).translate(
              0,
              0.78,
              0.73,
            ),
          ),
          E.onyx(),
        ],
      ],
      { fly: [0.4, -5, 1] },
    );
    this.hand = this.piece(
      [0, 0.78, 0.75],
      [[[at(box(0.05, 0.42, 0.03), 0, 0.14, 0), at(ball(0.06, 14, 10), 0, 0, 0)], E.blue()]],
      { on: body },
    );
    this.head = this.piece(
      [0, 1.62, 0],
      [
        [box(2.3, 1.76, 1.5, 0.56, 6).translate(0, 0.94, 0), E.orange()],
        [[crown(-1), crown(1)], E.gold()],
        [[-1, 1].map((s) => jewel(s * 1.4, 0.92, 0, 0.13)), E.ruby()],
      ],
      { fly: [-3, 6, 4] },
    );
    this.screen(this.head, [0, 0.95, 0.7], [0.86, 0.6], 0.31);
    this.antenna = this.piece(
      [0.25, 1.78, 0],
      [
        [
          pipe(
            [
              [0, 0, 0],
              [0, 0.34, 0],
              [0.12, 0.52, 0],
              [0.42, 0.66, 0],
            ],
            0.05,
            10,
            24,
          ),
          E.blue(),
        ],
        [box(0.3, 0.3, 0.3, 0.05, 2).translate(0.52, 0.7, 0), E.orange()],
        [disc(0.16, -0.02, 0.07).rotateX(-Math.PI / 2), E.gold()],
      ],
      { on: this.head, fly: [2, 4, 1] },
    );
    const arm = (to, bend) => [
      [pipe([[0, 0, 0], bend, to], 0.1, 12, 18), E.steel()],
      [jewel(0, 0, 0, 0.17), E.ruby()],
      [at(ball(0.23, 22, 16), ...to), E.orange()],
    ];
    this.right = this.piece([0.8, 1.12, 0.12], arm([0.42, -0.36, 0.72], [0.34, -0.34, 0.2]), {
      fly: [6, 1, 3],
    });
    this.mug = this.piece([0.42, -0.1, 0.86], mug(), { on: this.right, fly: [3, 3, 2] });
    this.left = this.piece([-0.8, 1.12, 0.12], arm([-0.52, -0.62, 0.3], [-0.4, -0.22, 0.05]), {
      fly: [-6, 2, 3],
    });
    this.legs = [-1, 1].map((s) =>
      this.piece(
        [s * 0.42, 0.3, 0.46],
        [
          [
            pipe(
              [
                [0, 0, 0],
                [s * 0.06, 0.02, 0.42],
                [s * 0.1, -0.42, 0.72],
              ],
              0.12,
              12,
              18,
            ),
            E.steel(),
          ],
          [jewel(0, 0, 0, 0.19), E.ruby()],
          [box(0.52, 0.34, 0.74, 0.16, 4).translate(s * 0.12, -0.58, 0.86), E.orange()],
          [disc(0.1, 0, 0.05).translate(s * 0.12, -0.56, 1.21), E.gold()],
        ],
        { fly: [s * 4, -5, 3] },
      ),
    );
  }
  greet() {
    this.glad = 2.2;
    this.waving = 1.8;
  }
  /** seconds: what the watch says. look: where his eyes go. alarm: 0 to 1, how near the bang is. far: how far apart he is. */
  live(dt, t, { seconds, look, alarm = 0, far = 0 }) {
    this.see(dt, t, look);
    this.waving = Math.max(0, (this.waving ?? 0) - dt);
    const wave = ease(0, 0.3, this.waving) * (this.glad > 0 ? 1 : 0),
      s = (t % SIP) / SIP,
      sip = ease(0.62, 0.7, s) * (1 - ease(0.84, 0.92, s)) * (1 - alarm) * (this.glad > 0 ? 0 : 1),
      shake = Math.sin(t * 46) * alarm;
    this.hand.rotation.z = -seconds * (Math.PI / 30);
    this.head.rotation.set(
      mix(look[1] * -0.12, -0.16, sip) + alarm * 0.1,
      look[0] * 0.34 + shake * 0.05,
      Math.sin(t * 0.9) * 0.035 + (this.glad > 0 ? Math.sin(t * 9) * 0.08 : 0),
    );
    this.antenna.rotation.set(
      0,
      0,
      Math.sin(t * 2.1) * 0.05 + shake * 0.2 + (this.glad > 0 ? Math.sin(t * 13) * 0.18 : 0),
    );
    this.right.rotation.set(-0.62 * sip - alarm * 0.3, -0.62 * sip, 0.1 * sip + shake * 0.06);
    this.mug.rotation.set(-0.5 * sip, 0.5, 0.05 + 0.4 * sip);
    this.left.rotation.set(-0.3 * alarm, 0, -wave * (2.35 + Math.sin(t * 11) * 0.28) - alarm * 0.5);
    this.legs.forEach((leg, i) => leg.rotation.set(Math.sin(t * 1.7 + i * 2.4) * 0.16 - alarm * 0.35, 0, 0));
    this.pieces[0].g.rotation.set(0, 0, 0);
    this.scatter(far);
  }
}
