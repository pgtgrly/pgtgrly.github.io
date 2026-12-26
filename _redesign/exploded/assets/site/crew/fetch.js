/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, in ivory enamel, with a hairspring for a tail. He runs along the teeth of the letter disc, and that is what turns it.
import { at, ball, box, pipe, ring } from '../kit/geo.js';
import { mix, smooth as ease, smin } from '../kit/shape.js';
import { coil, disc as inDisc, plate, rod, trace } from '../metal.js';
import { Toy, E, disc, jewel } from './toy.js';

const STRIDE = 1.15; // millimetres of rim for one swing of a leg

const ear = () => {
  // hangs from its top end
  const q = trace(
    (x, y) => smin(rod(x, y, 0, 0, 0.12, -0.42, 0.17, 0.27), inDisc(x, y, 0.14, -0.5, 0.26), 0.1),
    -0.6,
    -1,
    0.7,
    0.4,
    0.03,
  );
  return plate(q.outer[0], [], -0.06, 0.06, 0.04);
};
const plus = (r, w) => {
  const L = [];
  for (const [x, y] of [
    [w, r],
    [-w, r],
    [-w, w],
    [-r, w],
    [-r, -w],
    [-w, -w],
    [-w, -r],
    [w, -r],
    [w, -w],
    [r, -w],
    [r, w],
    [w, w],
  ])
    L.push([x, y]);
  return L;
};

export class Fetch extends Toy {
  constructor() {
    super();
    this.blink = 0.7;
    this.way = 1; // which way he faces: 1 is to the right
    this.step = 0;
    this.body = this.piece(
      [0, 1.18, 0],
      [
        [box(2.0, 1.02, 1.0, 0.44, 6), E.ivory()],
        [at(ring(0.43, 0.1, 40, 12), 0.76, 0.3, 0, 0, Math.PI / 2 - 0.1, 0.55), E.orange()],
        [
          [
            at(ball(0.13, 18, 12), 1.13, -0.02, 0),
            at(ring(0.44, 0.035, 40, 8), -0.42, 0, 0, 0, Math.PI / 2, 0, [1, 1.16, 1.14]),
          ],
          E.gold(),
        ],
        [
          [-1, 1].map((s) =>
            at(plate(plus(0.23, 0.08), [], 0, 0.07, 0.02), -0.62, 0.06, s > 0 ? 0.47 : -0.54),
          ),
          E.teal(),
        ],
      ],
      { fly: [0, -2, 3] },
    );
    this.legs = [
      [0.62, 0.3],
      [0.62, -0.3],
      [-0.62, 0.3],
      [-0.62, -0.3],
    ].map(([x, z]) =>
      this.piece(
        [x, -0.28, z],
        [
          [
            pipe(
              [
                [0, 0, 0],
                [x > 0 ? 0.03 : -0.1, -0.3, 0],
                [0, -0.66, 0],
              ],
              0.095,
              10,
              14,
            ),
            E.steel(),
          ],
          [jewel(0, -0.04, z > 0 ? 0.13 : -0.13, 0.13), E.ruby()],
          [box(0.36, 0.24, 0.32, 0.11, 3).translate(0.06, -0.78, 0), E.ivory()],
        ],
        { on: this.body, fly: [x * 5, -4, z * 9] },
      ),
    );
    this.tail = this.piece(
      [-0.98, 0.3, 0],
      [
        [
          [
            coil(0.05, 0.4, 3.2, 0.035, 0.13).translate(-0.3, 0.42, 0),
            pipe(
              [
                [0.02, -0.02, 0],
                [-0.12, 0.05, 0],
                [-0.3, 0.42, 0],
              ],
              0.035,
              8,
              12,
            ),
            pipe(
              [
                [0.095, 0.3, 0],
                [0.06, 0.62, 0],
                [-0.1, 0.95, 0],
              ],
              0.03,
              8,
              10,
            ),
          ],
          E.blue(),
        ],
        [at(ball(0.13, 18, 12), -0.12, 1.0, 0), E.pale()],
      ],
      { on: this.body, fly: [-4, 3, 2] },
    );
    this.head = this.piece(
      [0.98, 0.5, 0],
      [
        [box(1.42, 1.1, 1.05, 0.38, 6).translate(0, 0.5, 0.06), E.ivory()],
        [
          [
            at(ball(0.11, 16, 12), 0, 0.09, 0.62),
            pipe(
              [
                [0.42, 0.98, 0],
                [0.45, 1.24, 0],
                [0.62, 1.42, 0],
              ],
              0.04,
              8,
              14,
            ),
          ],
          E.blue(),
        ],
        [box(0.21, 0.21, 0.21, 0.04, 2).translate(0.67, 1.47, 0), E.orange()],
        [
          disc(0.12, -0.02, 0.06)
            .rotateX(-Math.PI / 2)
            .translate(0.42, 1.03, 0),
          E.gold(),
        ],
      ],
      { on: this.body, fly: [5, 5, 3] },
    );
    this.screen(this.head, [0, 0.56, 0.54], [0.54, 0.36], 0.19);
    this.ear = this.piece(
      [-0.62, 0.94, 0.1],
      [
        [ear().rotateY(-0.5), E.teal()],
        [jewel(0, 0, 0.05, 0.1), E.ruby()],
      ],
      { on: this.head, fly: [-3, 3, 1] },
    );
  }
  greet() {
    this.glad = 2.4;
  }
  /** run: how fast the rim goes by, in millimetres a second, with its direction. hop: how high he is, in millimetres. */
  live(dt, t, { run, look, hop = 0, alarm = 0, far = 0 }) {
    this.see(dt, t, look);
    const fast = Math.min(1, Math.abs(run) / 3);
    if (fast > 0.03) this.way = run > 0 ? 1 : -1;
    this.faces = mix(this.faces ?? 1, this.way, 1 - Math.exp(-dt * 9));
    this.step += (Math.abs(run) * dt * Math.PI) / STRIDE;
    const up = ease(0.02, 0.5, hop),
      bounce =
        Math.abs(Math.sin(this.step)) * 0.22 * fast + (this.glad > 0 ? Math.abs(Math.sin(t * 9)) * 0.2 : 0),
      turn = ((1 - this.faces) / 2) * Math.PI;
    this.mesh.rotation.y = turn;
    this.body.position.y = 1.18 + hop + bounce;
    this.pieces[0].home.y = this.body.position.y;
    this.body.rotation.set(0, 0, Math.sin(this.step * 2 + 0.6) * 0.07 * fast + up * 0.12);
    this.legs.forEach((leg, i) => {
      const swing = Math.sin(this.step + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.75 * fast;
      leg.rotation.set(0, 0, swing + up * (i < 2 ? 0.7 : -0.7) + alarm * Math.sin(t * 40 + i) * 0.06);
    });
    // he always looks at whoever is looking at him
    const to = this.faces > 0 ? -0.18 : 0.18;
    this.head.rotation.set(
      look[1] * -0.14,
      -turn + mix(0.42 * this.way, look[0] * 0.5, 1 - fast) + to,
      Math.sin(t * 1.3) * 0.06 + (this.glad > 0 ? Math.sin(t * 8) * 0.12 : 0) - this.body.rotation.z,
    );
    this.ear.rotation.set(0, 0, -bounce * 2.2 - hop * 0.6 + Math.sin(t * 2) * 0.05);
    this.tail.rotation.set(
      Math.sin(t * (this.glad > 0 ? 17 : 6)) * (this.glad > 0 ? 0.6 : 0.28),
      0,
      fast * 0.3,
    );
    this.scatter(far);
  }
}
