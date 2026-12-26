/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The microphone: a round head on a stand that is a hose. He is far too nervous for his line of work: knees knock, drops fly,
// and before he sings one can see him swallow, all the way down.
import { PAINT, oval } from '../draw/ink.js';
import { Hose } from '../draw/hose.js';
import { Body } from './body.js';
import { wait } from './steps.js';

const HEAD = 27;
export class Mike extends Body {
  constructor() {
    super({
      hips: [-9, 9, 8],
      sides: [-7, 7, 70],
      high: 118,
      limb: PAINT.teal,
      shoes: PAINT.brick,
      leg: 34,
      arm: 58,
      thick: 3.6,
    });
    this.stem = new Hose(96, { thick: 5.4, points: 11, stiff: 0.85, heavy: 0.1, keep: 0.78 });
  }
  // nerves: 0 to 1. sing: 0 to 1, how wide his mouth is
  static pose(b, { nerves = 0, sing = 0, big = 0 } = {}) {
    const f = Math.floor(b * 4),
      shake = nerves * (f % 2 ? 1 : -1),
      w = wait(b, 0.05);
    return {
      ...w,
      up: 0.2 - 0.02 * Math.abs(shake) + 0.05 * big,
      squash: sing ? [0.93, 0.98, 1.08, 1.03][f % 4] : 1 - 0.05 * nerves + 0.03 * shake,
      lean: sing ? 0.09 * Math.sin((b * Math.PI) / 2) : 0.05 * shake,
      feet: [
        [-0.12 + 0.05 * shake, 0, 0.2 * shake],
        [0.12 + 0.05 * shake, 0, 0.2 * shake],
      ],
      hands: sing
        ? [
            [-0.42, 0.18 + 0.12 * Math.sin(b * Math.PI), -2.5, 'open'],
            [0.42, 0.18 - 0.12 * Math.sin(b * Math.PI), -0.6, 'open'],
          ]
        : [
            [-0.14 + 0.03 * shake, 0.24, -1, 'fist'],
            [0.1 + 0.03 * shake, 0.27, -2.2, 'fist'],
          ],
      look: sing ? [0.15 * Math.sin(b), -0.35] : [0.7 * Math.sign(Math.sin(b * 0.9)), 0.15],
      sing,
      shake,
      mouth: sing ? 'sing' : 'worry',
    };
  }
  step(pose, x, y, dir, size) {
    super.step(pose, x, y, dir, size);
    const a = this.warp(0, 13),
      b = this.warp(0, 112);
    this.stem.step(a, b, {
      pole: [(pose.shake || 0) * 0.5 + pose.lean * 2, 0],
      from: [0, -1],
      into: [0, -1],
    });
    // the arms grow out of the stand, wherever that has got to
    const m = this.stem.p[7];
    this.arms.forEach((h, i) =>
      h.step([m[0] + (i ? 5 : -5), m[1]], this.at[i], { pole: [i ? 0.45 : -0.45, 0.6] }),
    );
    this.head = b;
  }
  swallow() {
    this.stem.gulp(1.3);
  }
  skin(pen) {
    const f = this.warp(0, 6);
    pen.shape(
      [
        [f[0] - 25, f[1] + 5],
        [f[0] - 20, f[1] - 5],
        [f[0], f[1] - 9],
        [f[0] + 20, f[1] - 5],
        [f[0] + 25, f[1] + 5],
        [f[0], f[1] + 8],
      ],
      { fill: PAINT.ochre },
    );
    pen.tubes([this.stem.line()], { fill: PAINT.ochre });
    const [x, y] = this.head,
      { pose } = this,
      sq = pose.squash;
    pen.push(x, y - HEAD + 4, pose.lean * 2, 1 / Math.sqrt(sq), sq);
    pen.tubes(
      [
        {
          p: [
            [-13, HEAD - 1],
            [13, HEAD - 1],
          ],
          r: 6,
        },
      ],
      { fill: PAINT.brick },
    );
    pen.shape(oval(0, 0, HEAD + 3, HEAD + 5), { fill: PAINT.sea, line: 1.15 });
    // the grille: hoops round a ball
    for (const k of [-0.62, 0, 0.62])
      pen.stroke(
        [
          [HEAD * k * 1.05, -HEAD - 3 + Math.abs(k) * 9],
          [HEAD * k * 1.5, 0],
          [HEAD * k * 1.05, HEAD + 3 - Math.abs(k) * 9],
        ],
        { line: 0.6, ink: PAINT.deep, ends: [0.3, 0.3] },
      );
    for (const k of [-0.62, 0.62])
      pen.stroke(
        [
          [-HEAD - 1 + Math.abs(k) * 6, HEAD * k],
          [0, HEAD * k * 1.3],
          [HEAD + 1 - Math.abs(k) * 6, HEAD * k],
        ],
        { line: 0.6, ink: PAINT.deep, ends: [0.3, 0.3] },
      );
    pen.stroke(
      [
        [-19, -20],
        [-10, -27],
        [2, -29],
      ],
      { line: 1.2, ink: PAINT.cream, ends: [0.3, 0.2] },
    );
    pen.pop();
    this.at0 = [x, y - HEAD + 4];
  }
  look(pen) {
    const [x, y] = this.at0,
      keep = this.warp;
    // the face goes with the head, not with the flat of the body
    this.warp = (u, v) => [x + u, y - v];
    super.look(pen, [0, 9, 25, 0, -9, 13]);
    this.warp = keep;
  }
}
