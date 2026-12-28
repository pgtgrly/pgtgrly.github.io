/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The clock from the hill: as big as a church, sprung, cross, and never once on time. Its hands are its moustache, so its temper
// can be told from the time. On its hat is a bell that has seen better days.
import { PAINT, oval } from '../draw/ink.js';
import { glyph, tile } from '../draw/glyph.js';
import { Body } from './body.js';
import { eyes } from './parts.js';

const TAU = Math.PI * 2,
  FACE = 208, // how high the middle of its face is
  R = 90;
export const TEMPER = {
  cross: [TAU * 0.68, TAU * 0.32],
  merry: [TAU * 0.84, TAU * 0.16],
  stunned: [TAU * 0.5, 0],
};

export class Clock extends Body {
  constructor() {
    super({
      hips: [-46, 46, 10],
      sides: [-104, 104, 176],
      high: 330,
      limb: PAINT.ochre,
      shoes: PAINT.brick,
      leg: 74,
      arm: 158,
      thick: 8.4,
      foot: 2.2,
      mitt: 1.9,
    });
    this.hands = [...TEMPER.cross];
    this.gone = new Set(); // numbers that it has thrown
    this.word = []; // what is on its plate: letters, or nothing
    this.slots = 0;
    this.spring = { x: 0, v: 0 };
  }
  // where things of it are, in the picture
  on(x, y) {
    const [a, b] = this.warp(x, y);
    return [this.x + a * this.size, this.y + b * this.size];
  }
  slot(i) {
    const n = Math.max(this.slots, 1),
      s = Math.min(30, 184 / n);
    return [...this.on((i - (n - 1) / 2) * s, 93), s * 0.88 * this.size];
  }
  // want: the two hands, in radians clockwise from noon. fast: how quickly they get there
  turnTo(want, fast = 0.3) {
    this.hands = this.hands.map(
      (a, i) => a + Math.atan2(Math.sin(want[i] - a), Math.cos(want[i] - a)) * fast,
    );
  }
  step(pose, x, y, dir, size) {
    const was = this.x ?? x;
    super.step(pose, x, y, dir, size);
    const s = this.spring;
    s.v = (s.v - s.x * 0.35 + (was - x) * 0.4 + (1 - pose.squash) * 26) * 0.84;
    s.x += s.v;
  }
  coil(pen, x, y, a, long, r) {
    const p = [],
      turns = 5;
    for (let i = 0; i <= turns * 10; i++) {
      const t = i / (turns * 10),
        q = t * turns * TAU;
      p.push([
        x + Math.cos(a) * long * t + (Math.cos(q) * r * 0.45 - Math.sin(q) * Math.sin(a) * r) * 0.9,
        y + Math.sin(a) * long * t + Math.sin(q) * Math.cos(a) * r,
      ]);
    }
    pen.tubes([{ p, r: 2.1 }], { fill: PAINT.bone, line: 0.8 });
  }
  skin(pen) {
    const { pose } = this,
      W = (l) => l.map(([x, y]) => this.warp(x, y)),
      s = this.spring.x,
      ring = pose.ring ?? 0;
    // what has come out at the side
    const q = this.warp(104, 118),
      q2 = this.warp(-98, 262);
    this.coil(pen, q[0], q[1], -0.5 + s * 0.02, 62 + s, 12);
    pen.shape(
      oval(
        q[0] + Math.cos(-0.5 + s * 0.02) * (70 + s),
        q[1] + Math.sin(-0.5 + s * 0.02) * (70 + s),
        9,
        8,
        0,
        6,
      ),
      { fill: PAINT.ochre, line: 0.9, soft: false },
    );
    this.coil(pen, q2[0], q2[1], Math.PI + 0.7 - s * 0.02, 40 + s * 0.6, 9);
    const body = [
      [-96, 0],
      [-102, 16],
      [-84, 32],
      [-96, 62],
      [-106, 112],
      [-118, 190],
      [-110, 268],
      [-124, 292],
      [0, 300],
      [124, 292],
      [110, 268],
      [118, 190],
      [106, 112],
      [96, 62],
      [84, 32],
      [102, 16],
      [96, 0],
      [0, -4],
    ];
    pen.push(11, 7);
    pen.shape(W(body), { fill: PAINT.deep });
    pen.pop();
    pen.shape(W(body), { fill: PAINT.teal, line: 1.3 });
    pen.stroke(
      W([
        [-90, 44],
        [-98, 108],
        [-108, 184],
        [-103, 250],
      ]),
      { line: 1.6, ink: PAINT.sea, ends: [0.2, 0.2] },
    );
    // the cupboard with the pendulum
    pen.shape(
      W([
        [-34, 12],
        [-34, 56],
        [0, 70],
        [34, 56],
        [34, 12],
      ]),
      { fill: '#241812', line: 1 },
    );
    const swing = Math.sin((pose.swing ?? 0) * Math.PI) * 0.5,
      a = this.warp(0, 64),
      b = [a[0] + Math.sin(swing) * 40, a[1] + Math.cos(swing) * 40];
    pen.stroke([a, b], { line: 1.4, ink: PAINT.ochre, ends: [0.9, 0.9], soft: false });
    pen.shape(oval(b[0], b[1], 9.5), { fill: PAINT.ochre, line: 0.9 });
    // the plate that a word can be written on
    pen.shape(
      W([
        [-103, 75],
        [-104, 110],
        [0, 114],
        [104, 110],
        [103, 75],
        [0, 78],
      ]),
      { fill: PAINT.brick, line: 1.1 },
    );
    this.hat(pen, W, s, ring);
    this.dial(pen);
    this.word.forEach((c, i) => {
      if (c == null) return;
      const [x, y, w] = this.slot(i);
      tile(
        pen,
        c,
        (x - this.x) / this.size,
        (y - this.y) / this.size,
        w / this.size,
        0.05 * (i % 2 ? 1 : -1),
      );
    });
  }
  hat(pen, W, s, ring) {
    const tip = this.warp(26 + s * 0.8, 408),
      roof = W([
        [-140, 288],
        [-104, 322],
        [-52, 356],
        [-18, 392],
      ]).concat(
        [
          [tip[0] - 16, tip[1] + 2],
          [tip[0] + 8, tip[1]],
          [tip[0] + 6, tip[1] + 22],
        ],
        W([
          [40, 356],
          [106, 322],
          [140, 288],
          [0, 276],
        ]),
      );
    pen.push(10, 7);
    pen.shape(roof, { fill: PAINT.brick });
    pen.pop();
    pen.shape(roof, { fill: PAINT.red, line: 1.3 });
    for (const [y, n, w] of [
      [302, 6, 98],
      [326, 4, 68],
      [350, 2, 36],
    ])
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * ((w * 2) / n);
        pen.stroke(
          W([
            [x - 11, y + 5],
            [x, y - 4],
            [x + 11, y + 5],
          ]),
          { line: 0.9, ink: PAINT.brick, ends: [0.3, 0.3] },
        );
      }
    // the bell, with a crack in it, and something that glows
    const j = ring ? Math.sin(ring * 9) * 6 : 0,
      [x, y] = [tip[0] - 2 + j, tip[1] - 22];
    pen.push(x, y, j * 0.03);
    pen.tubes(
      [
        {
          p: [
            [14, -18],
            [24, -30],
            [36, -26],
          ],
          r: 2.4,
        },
      ],
      { fill: PAINT.bone, line: 0.8 },
    );
    for (let i = 0; i < 3; i++) {
      const t = (i / 3) * Math.PI + (this.pose.swing ?? 0) * 0.5,
        r = 11 + (ring ? 5 : 0);
      pen.tubes(
        [
          {
            p: [
              [40 - Math.cos(t) * r, -26 - Math.sin(t) * r],
              [40 + Math.cos(t) * r, -26 + Math.sin(t) * r],
            ],
            r: 2.6,
          },
        ],
        { fill: PAINT.ochre, line: 0.7 },
      );
    }
    pen.shape(oval(0, 0, 27, 26), { fill: PAINT.ochre, line: 1.25 });
    pen.tubes(
      [
        {
          p: [
            [8, -21],
            [18, -13],
          ],
          r: 5.4,
        },
      ],
      { fill: PAINT.ochre },
    );
    pen.stroke(
      [
        [-14, 20],
        [-8, 9],
        [-14, 2],
        [-6, -8],
      ],
      { line: 1.1, ends: [0.9, 0.2], soft: false },
    );
    pen.stroke(
      [
        [-19, -4],
        [-15, -14],
        [-6, -19],
      ],
      { line: 1.5, ink: PAINT.cream, ends: [0.3, 0.3] },
    );
    pen.pop();
  }
  dial(pen) {
    const { pose } = this,
      c = this.warp(0, FACE),
      sq = pose.squash,
      cross = pose.cross ?? 0;
    pen.push(c[0], c[1], pose.lean * 1.2, 1 / Math.sqrt(sq), Math.sqrt(sq));
    pen.shape(oval(0, 0, R + 11, R + 11, 0, 30), { fill: PAINT.ochre, line: 1.3 });
    pen.shape(oval(0, 0, R, R, 0, 30), { fill: PAINT.cream, line: 0.9 });
    pen.stroke(
      [
        [-R - 4, -20],
        [-R * 0.74, -R * 0.74],
        [-20, -R - 5],
      ],
      { line: 1.3, ink: PAINT.cream, ends: [0.2, 0.2] },
    );
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * TAU,
        x = Math.sin(a) * (R - 14),
        y = -Math.cos(a) * (R - 14);
      if (this.gone.has(i))
        pen.stroke(
          [
            [x - 4, y - 3],
            [x + 4, y + 4],
          ],
          { line: 0.7, ink: PAINT.brown, ends: [0.4, 0.4] },
        );
      else glyph(pen, `${i}`, x, y, 17, { fill: PAINT.ink });
    }
    const [lx] = pose.look;
    eyes(pen, lx * 4, -24, 38, { look: pose.look, open: pose.open, happy: pose.happy });
    if (!pose.happy && pose.open > 0.2)
      for (const k of [-1, 1])
        pen.tubes(
          [
            {
              p: [
                [k * 6 + lx * 4, -56 + 15 * cross],
                [k * 20 + lx * 4, -60 + 4 * cross],
                [k * 36 + lx * 4, -56 - 6 * cross],
              ],
              r: [4.4, 4, 2.6],
            },
          ],
          { fill: PAINT.ink, line: 0.1 },
        );
    this.mouth(pen, pose.mouth, pose.sing ?? 1);
    // the moustache tells the time
    this.hands.forEach((a, i) => {
      const long = i ? 66 : 47,
        s = Math.sin(a),
        k = -Math.cos(a),
        w = i ? 5.4 : 7,
        p = (u, v) => [s * u - k * v, 4 + k * u + s * v];
      pen.shape(
        [
          p(0, -w * 0.7),
          p(long * 0.42, -w),
          p(long * 0.7, -w * 0.72),
          p(long * 0.78, -w * 1.5),
          p(long, 0),
          p(long * 0.78, w * 1.5),
          p(long * 0.7, w * 0.72),
          p(long * 0.42, w),
          p(0, w * 0.7),
        ],
        { fill: PAINT.ink, line: 0.3 },
      );
    });
    pen.shape(oval(0, 4, 13.5, 12.5), { fill: PAINT.red, line: 1 });
    pen.shape(oval(-4, 0, 3.4, 2.4), { fill: PAINT.cream, line: 0 });
    pen.pop();
  }
  mouth(pen, kind, open) {
    const y = 40;
    if (kind === 'grr') {
      // its teeth are cog teeth
      pen.shape(
        [
          [-31, y - 7],
          [0, y - 3],
          [31, y - 7],
          [29, y + 13],
          [0, y + 18],
          [-29, y + 13],
        ],
        { fill: '#5b1d16', line: 1 },
      );
      const teeth = (y0, d) =>
        Array.from({ length: 13 }, (_, i) => [
          -26 + (i * 52) / 12,
          y0 + (i % 2 ? d : 0) + 3 * (1 - ((i - 6) / 6) ** 2),
        ]);
      pen.shape([[-28, y - 6], [0, y - 2.6], [28, y - 6], ...teeth(y + 1, 6).reverse()], {
        fill: PAINT.cream,
        line: 0.6,
        soft: false,
      });
      pen.shape([[-27, y + 13], [0, y + 17], [27, y + 13], ...teeth(y + 10, -6).reverse()], {
        fill: PAINT.cream,
        line: 0.6,
        soft: false,
      });
    } else if (kind === 'laugh') {
      const h = 14 + 16 * open;
      pen.shape(
        [
          [-29, y - 8],
          [0, y - 3],
          [29, y - 8],
          [22, y + h * 0.6],
          [0, y + h],
          [-22, y + h * 0.6],
        ],
        { fill: '#5b1d16', line: 1.1 },
      );
      pen.shape(
        [
          [-14, y + h * 0.66],
          [0, y + h * 0.5],
          [14, y + h * 0.66],
          [0, y + h * 0.94],
        ],
        { fill: PAINT.salmon, line: 0 },
      );
    } else if (kind === 'oh')
      pen.shape(oval(0, y + 4, 9 + 5 * open, 9 + 7 * open), { fill: '#5b1d16', line: 1.1 });
    else if (kind === 'sleep')
      pen.shape(oval(6, y + 4, 5 + 4 * open, 5 + 4 * open), { fill: '#5b1d16', line: 1 });
    else
      pen.stroke(
        [
          [-22, y],
          [0, y + 8],
          [22, y],
        ],
        { line: 1.3, ends: [0.5, 0.5] },
      );
  }
  look() {} // it has its face on the dial
}
