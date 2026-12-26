/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The film projector: two reels for ears, a lens for a nose, a crank where a tail would be. It is proud of its work.
import { PAINT, oval } from '../draw/ink.js';
import { Body } from './body.js';

const TAU = Math.PI * 2;
export const CRANK = 25; // how long the arm of the crank is

export class Projector extends Body {
  constructor() {
    super({
      hips: [-17, 17, 4],
      sides: [-20, 26, 16],
      high: 70,
      face: [6, 53, 21, 0, 0, 0],
      limb: PAINT.ochre,
      shoes: PAINT.brick,
      leg: 62,
      arm: 40,
      thick: 3.8,
    });
    this.turn = 0; // how far the crank has gone, radians
    this.spill = 0; // film that has come off the reel
  }
  on(x, y) {
    const [a, b] = this.warp(x, y);
    return [this.x + a * this.size, this.y + b * this.size];
  }
  get lens() {
    return this.on(56, 34);
  }
  get hub() {
    return this.on(-36, 24);
  }
  reel(pen, x, y, r) {
    pen.shape(oval(x, y, r, r, 0, 20), { fill: PAINT.brick, line: 1.1 });
    pen.shape(oval(x, y, r * 0.8, r * 0.8, 0, 18), { fill: PAINT.ink, line: 0 });
    for (let i = 0; i < 3; i++) {
      const a = this.turn * 0.8 + (i / 3) * TAU;
      pen.tubes(
        [
          {
            p: [
              [x, y],
              [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86],
            ],
            r: r * 0.1,
          },
        ],
        { fill: PAINT.ochre, line: 0.5 },
      );
    }
    pen.shape(oval(x, y, r * 0.24), { fill: PAINT.cream, line: 0.8 });
  }
  skin(pen) {
    const w = (x, y) => this.warp(x, y),
      W = (l) => l.map(([x, y]) => w(x, y));
    // the film runs from one reel to the other
    pen.stroke(
      W([
        [-44, 66],
        [-34, 46],
        [-24, 40],
      ]),
      { line: 1.6, ends: [0.9, 0.9] },
    );
    this.reel(pen, ...w(-26, 72), 25);
    this.reel(pen, ...w(38, 78), 20);
    pen.push(5, 4);
    pen.shape(
      W([
        [-36, 0],
        [36, 0],
        [38, 50],
        [-34, 52],
      ]),
      { fill: PAINT.deep, soft: false },
    );
    pen.pop();
    pen.shape(
      W([
        [-36, 0],
        [36, 0],
        [38, 50],
        [-34, 52],
      ]),
      { fill: PAINT.teal, soft: false, line: 1.15 },
    );
    pen.shape(
      W([
        [-28, 6],
        [28, 6],
        [29, 12],
        [-28, 12],
      ]),
      { fill: PAINT.ochre, line: 0.6, soft: false },
    );
    // the nose
    pen.shape(
      W([
        [36, 22],
        [52, 20],
        [52, 46],
        [37, 44],
      ]),
      { fill: PAINT.ochre, soft: false },
    );
    pen.shape(
      W([
        [51, 16],
        [58, 16],
        [58, 50],
        [51, 50],
      ]),
      { fill: PAINT.brick, soft: false },
    );
    pen.shape(oval(...w(58, 33), 4, 14), { fill: '#fff6d8', line: 0.8 });
    // the crank
    const h = w(-36, 24),
      k = [h[0] + Math.cos(this.turn) * CRANK, h[1] + Math.sin(this.turn) * CRANK];
    pen.tubes([{ p: [h, k], r: 3 }], { fill: PAINT.bone });
    pen.shape(oval(...h, 6), { fill: PAINT.ochre, line: 0.9 });
    if (this.spill > 0.02) this.film(pen, w(-30, 60));
  }
  // too fast: it comes off in loops
  film(pen, [x, y]) {
    const p = [],
      n = 46,
      s = this.spill;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = t * TAU * 3.3 + this.turn * 0.4;
      p.push([
        x - 78 * t * s + Math.cos(a) * 24 * s * Math.sin(Math.PI * Math.min(1, t * 1.6)),
        y - 64 * s * Math.sin(t * 2.4) + Math.sin(a) * 20 * s,
      ]);
    }
    pen.tubes([{ p, r: 3.6 }], { fill: PAINT.brown, line: 0.7 });
    for (let i = 2; i < n; i += 2) pen.shape(oval(...p[i], 1.2), { fill: PAINT.cream, line: 0 });
  }
}
