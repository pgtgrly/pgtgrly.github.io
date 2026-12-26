/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things of the street that turned out to be alive: a magnifying glass, an envelope, a newspaper that sells itself.
import { PAINT, oval } from '../draw/ink.js';
import { Body } from './body.js';

// an envelope, w by h, its middle at 0, 0
export function envelope(pen, w, h, { fill = PAINT.cream, line = 0.9, fold = 0.75 } = {}) {
  const [x, y] = [w / 2, h / 2];
  pen.shape(
    [
      [-x, -y],
      [x, -y],
      [x, y],
      [-x, y],
    ],
    { fill, line, soft: false },
  );
  pen.stroke(
    [
      [-x + 1, -y + 1],
      [0, -y * 0.3],
      [x - 1, -y + 1],
    ],
    { line: fold, ends: [0.9, 0.9], soft: false },
  );
  pen.shape(
    [
      [x * 0.62, y * 0.34],
      [x * 0.88, y * 0.34],
      [x * 0.88, y * 0.82],
      [x * 0.62, y * 0.82],
    ],
    { fill: PAINT.red, line: line * 0.6, soft: false },
  );
}

export class Post extends Body {
  constructor(fill) {
    super({
      hips: [-14, 14, 3],
      sides: [-33, 33, 26],
      high: 48,
      face: [0, 34, 19, 0, 15, 8],
      limb: PAINT.salmon,
      leg: 34,
      arm: 36,
      thick: 3.1,
    });
    this.fill = fill;
  }
  skin(pen) {
    const p = (x, y) => this.warp(x, y);
    pen.shape([p(-34, 0), p(34, 0), p(34, 48), p(-34, 48)], { fill: this.fill, soft: false, line: 1.1 });
    pen.stroke([p(-33, 47), p(0, 20), p(33, 47)], { line: 0.9, ends: [0.9, 0.9], soft: false });
    pen.shape([p(22, 3), p(30, 3), p(30, 14), p(22, 14)], { fill: PAINT.red, line: 0.6, soft: false });
  }
}

const RING = 46,
  HIGH = 102;
export class Finder extends Body {
  constructor() {
    super({
      hips: [-8, 8, 4],
      sides: [-9, 9, 38],
      high: 160,
      face: [0, HIGH + RING + 12, 27, 0, 26, 0],
      limb: PAINT.ochre,
      shoes: PAINT.brick,
      leg: 52,
      arm: 56,
      thick: 3.9,
    });
    this.peek = null; // what is to be seen through the glass
  }
  get lens() {
    // where its glass is, on the big sheet of glass
    const [x, y] = this.warp(0, HIGH);
    return [this.x + x * this.size, this.y + y * this.size, RING * this.size];
  }
  skin(pen) {
    const [x, y] = this.warp(0, HIGH),
      lean = this.pose.lean + this.pose.bend,
      a = this.warp(0, 2),
      b = this.warp(0, HIGH - RING - 4);
    pen.tubes([{ p: [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], r: [9.5, 8.6, 7] }], {
      fill: PAINT.brown,
    });
    pen.stroke(
      [
        [a[0] - 4, a[1] - 3],
        [b[0] - 3, b[1] + 6],
      ],
      { line: 1, ink: PAINT.salmon, ends: [0.4, 0.3] },
    );
    pen.push(x, y, lean);
    pen.tubes(
      [
        {
          p: [
            [-5, RING + 9],
            [5, RING + 9],
          ],
          r: 6,
        },
      ],
      { fill: PAINT.ochre },
    );
    pen.clip(oval(0, 0, RING, RING, 0, 30), () => {
      pen.shape(oval(0, 0, RING + 2, RING + 2), { fill: '#3a2418', line: 0 });
      this.peek?.(pen);
      // the shine on it
      pen.shape(
        [
          [-34, 4],
          [-30, -20],
          [-12, -35],
          [-6, -33],
          [-22, -18],
          [-27, 3],
        ],
        { fill: 'rgba(255,250,232,.34)', line: 0 },
      );
      pen.shape(
        [
          [20, 34],
          [31, 23],
          [36, 12],
          [38, 15],
          [33, 27],
          [24, 36],
        ],
        { fill: 'rgba(255,250,232,.26)', line: 0 },
      );
    });
    pen.shape(oval(0, 0, RING + 7.5, RING + 7.5, 0, 26), {
      fill: PAINT.ochre,
      holes: [oval(0, 0, RING, RING, 0, 26)],
      line: 1.15,
    });
    pen.stroke(
      [
        [-RING - 2, -8],
        [-38, -29],
        [-16, -46],
      ],
      { line: 1.1, ink: PAINT.cream, ends: [0.2, 0.2] },
    );
    pen.pop();
  }
}

// a folded newspaper on legs
export class Paper extends Body {
  constructor() {
    super({
      hips: [-13, 13, 3],
      sides: [-28, 28, 44],
      high: 84,
      face: [0, 72, 22, 0, 44, 11],
      limb: PAINT.brick,
      shoes: PAINT.deep,
      leg: 40,
      arm: 48,
    });
  }
  skin(pen) {
    const p = (x, y) => this.warp(x, y),
      W = (l) => l.map(([x, y]) => p(x, y));
    pen.shape(
      W([
        [-24, 3],
        [35, 5],
        [36, 86],
        [-22, 84],
      ]),
      { fill: PAINT.bone, soft: false },
    );
    pen.shape(
      W([
        [-30, 0],
        [30, 0],
        [30, 82],
        [-30, 82],
      ]),
      { fill: PAINT.cream, soft: false, line: 1.1 },
    );
    pen.stroke([p(-25, 56), p(25, 56)], { line: 1.2, ends: [0.8, 0.8] });
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1])
        pen.stroke([p(s * 14 - 10, 30 - i * 6), p(s * 14 + 9 - ((i * 5) % 7), 30 - i * 6)], {
          line: 0.6,
          ends: [0.8, 0.6],
        });
  }
}
