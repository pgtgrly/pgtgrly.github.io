/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch the robot dog, cut from pale hide: he runs, sits, jumps, and carries whatever the play needs next.
import { DYE, piece, smooth, circle, box, inset } from '../hide.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';
import { eyeHoles, lids } from './botch.js';

const { black: K, soot, red, gold, orange, teal, ivory } = DYE;
const EYES = [4, 38],
  EYE_UP = -46;

const PARTS = {
  body: () =>
    piece([-104, -52, 96, 50], (H) => {
      const P = smooth([
        [-90, -20],
        [-64, -42],
        [0, -38],
        [58, -44],
        [84, -20],
        [80, 20],
        [40, 32],
        [-20, 30],
        [-72, 36],
        [-94, 12],
      ]);
      H.cut(P, ivory, 4.2);
      H.row(inset(P, 8), 8.4, 'dot', 1.9, true, '#d9812e');
      // a saddle cloth
      const S = smooth([
        [-22, -40],
        [36, -41],
        [40, 8],
        [8, 18],
        [-24, 8],
      ]);
      H.cut(S, teal, 3).row(inset(S, 7), 8, 'dot', 1.9, true);
      H.rosette(8, -12, 15, 8, gold, red);
      // the pad on his hip
      H.cut(circle(-58, -2, 23, 36), teal, 3);
      H.dye(box(-62.5, -16, 9, 28, 2), '#fff').dye(box(-72, -6.5, 28, 9, 2), '#fff');
    }),
  leg: () =>
    piece([-22, -14, 22, 50], (H) => {
      const P = smooth([
        [-13, -8],
        [13, -8],
        [11, 40],
        [-9, 40],
      ]);
      H.cut(P, ivory, 3.4).row(
        [
          [0, 2],
          [0, 30],
        ],
        8,
        'petal',
        2.4,
        false,
        '#d9812e',
      );
    }),
  paw: () =>
    piece([-20, -12, 34, 34], (H) => {
      H.cut(box(-9, -8, 18, 28, 6), soot, 3);
      const P = smooth([
        [-14, 27],
        [-14, 12],
        [2, 8],
        [22, 14],
        [27, 27],
      ]);
      H.cut(P, teal, 3).row(
        [
          [-6, 19],
          [20, 20],
        ],
        7,
        'dot',
        1.7,
      );
      H.ribbon(
        [
          [-10, 4],
          [10, 4],
        ],
        7,
        gold,
        { step: 6, r: 1.5, ink: 1.6 },
      );
    }),
  head: () =>
    piece([-52, -118, 92, 28], (H) => {
      H.cut(box(-20, -12, 34, 28, 8), soot, 3);
      // the ear that stands up, and a stub with an orange tip
      H.cut(
        smooth([
          [-4, -80],
          [6, -110],
          [24, -82],
        ]),
        ivory,
        3.4,
      ).punch(9, -90, 0, 'petal', 4, red);
      H.line(
        [
          [40, -82],
          [44, -98],
        ],
        4,
      ).cut(circle(45, -102, 7, 18), orange, 3);
      const P = smooth([
        [-40, -70],
        [-20, -86],
        [40, -86],
        [66, -70],
        [70, -40],
        [84, -24],
        [78, -4],
        [50, 4],
        [-20, 2],
        [-42, -14],
      ]);
      H.cut(P, ivory, 4.2).row(inset(P, 7), 8, 'dot', 1.8, true, '#d9812e');
      const S = box(-18, -74, 80, 56, 21);
      H.line(inset(S, -3.5), 6, true, teal).row(inset(S, -3.5), 8, 'dot', 1.3, true);
      H.cut(S, K, 2.6);
      eyeHoles(H, EYES, EYE_UP, 13, 28);
      H.cut(circle(80, -22, 8, 18, 6.5), K, 2);
      H.line(
        smooth(
          [
            [80, -14],
            [66, -8],
            [48, -10],
          ],
          false,
        ),
        2.6,
      );
      H.ribbon(
        smooth(
          [
            [-34, 0],
            [0, 9],
            [34, 5],
          ],
          false,
        ),
        15,
        orange,
        { kind: 'diamond', step: 10, r: 2.8 },
      );
      H.cut(circle(8, 20, 8, 18), gold, 2.6).punch(8, 21, 0, 'slit', 2.2, K);
    }),
  blink: () => lids(EYES, EYE_UP, 13, 28),
  glad: () => lids(EYES, EYE_UP, 13, 28, 'glad'),
  ear: () =>
    piece([-46, -14, 18, 74], (H) => {
      const P = smooth([
        [-8, -8],
        [10, -2],
        [4, 34],
        [-10, 62],
        [-32, 60],
        [-34, 34],
        [-22, 8],
      ]);
      H.cut(P, teal, 3.8).row(inset(P, 8), 8, 'dot', 2, true).punch(-16, 36, 0.4, 'petal', 6);
    }),
  wire: () =>
    piece([-8, -6, 8, 28], (H) =>
      H.line(
        [
          [0, 0],
          [0, 22],
        ],
        7,
      ),
    ),
  tip: () =>
    piece([-18, -6, 18, 38], (H) =>
      H.line(
        [
          [0, 0],
          [0, 14],
        ],
        7,
      )
        .cut(circle(0, 21, 12, 24), ivory, 3.6)
        .punch(0, 21, 0, 'flower', 3.4, red),
    ),
  // a stick with one end on fire
  torch: () =>
    piece([-34, -74, 40, 16], (H) => {
      H.line(
        [
          [-8, 8],
          [12, -40],
        ],
        8,
      ).line(
        [
          [-8, 8],
          [12, -40],
        ],
        3.6,
        false,
        '#c9702a',
      );
      H.cut(
        smooth([
          [4, -34],
          [2, -50],
          [16, -70],
          [18, -56],
          [28, -46],
          [18, -34],
        ]),
        gold,
        2.4,
      ).punch(14, -46, 0.3, 'petal', 5, '#fff');
    }),
};
const part = (name) => once('fetch ' + name, PARTS[name]);

export const TALL = 92; // from the middle of his body to the floor
const LEGS = [
  ['A', -70, 0],
  ['B', -46, Math.PI],
  ['C', 44, Math.PI * 1.15],
  ['D', 66, Math.PI * 0.15],
];

export class Fetch extends Puppet {
  /** carries: things he may have in his mouth, by name, as cut pieces. A torch is always among them. */
  constructor({ carries = {}, ...o } = {}) {
    super({ d: 0.17, tilt: 0.001, ...o });
    this.add('body', part('body'));
    for (const [n, x] of LEGS)
      this.add('leg' + n, part('leg'), 'body', [x, 22], { k: 20 }).add(
        'paw' + n,
        part('paw'),
        'leg' + n,
        [0, 38],
        {
          k: 20,
        },
      );
    this.chain(
      'tail',
      [0, 1, 2, 3].map((i) => part(i < 3 ? 'wire' : 'tip')),
      'body',
      [-88, -20],
      21,
      { a: 2.4, k: 16 },
    );
    this.add('head', part('head'), 'body', [74, -28], { k: 10 });
    this.carries = { torch: part('torch'), ...carries };
    for (const [name, piece] of Object.entries(this.carries)) {
      this.add(name, piece, 'head', [84, -8], { a: name === 'torch' ? 0.2 : 1.3, k: 10 });
      this.by[name].hide = true;
    }
    this.add('blink', part('blink'), 'head')
      .add('glad', part('glad'), 'head')
      .add('ear', part('ear'), 'head', [-28, -72], { swing: 30, drag: 2, limit: 1.1 });
    this.rod('body', [-40, 10], 480, -0.05).rod('body', [44, 10], 480, 0.05);
    this.step_ = 0; // where he is in his stride
    this.glee = 0;
    this.sits = 0;
    this.seen = 0;
  }
  carry(name) {
    for (const n of Object.keys(this.carries)) this.by[n].hide = n !== name;
    return this;
  }
  get mouth() {
    return this.point('torch', 16, -54);
  }
  /** Runs as fast as he is moved. o: sit 0..1, air 0..1 (in a jump), look (head up), wag. */
  live(dt, t, { sit = 0, air = 0, look = 0, wag = 1 } = {}) {
    const gone = this.x - this.seen,
      v = Math.abs(gone) > 1 ? 0 : gone / Math.max(dt, 0.001); // put down somewhere else is not running
    this.seen = this.x;
    const run = this.held ? 0 : Math.min(1, Math.abs(v) * 0.55) * (1 - air);
    if (!this.held && Math.abs(v) > 0.25) this.turnTo = v > 0 ? 0 : Math.PI;
    this.sits += ((run > 0.2 ? 0 : sit) - this.sits) * Math.min(1, dt * 6);
    this.glee = Math.max(0, this.glee - dt / 1.6);
    this.step_ += (Math.abs(v) * dt * 3.4) / Math.max(0.2, this.scale);
    const s = this.sits,
      up = Math.max(air, this.held ? 1 : 0),
      kick = this.held ? Math.sin(t * 14) * 0.4 : 0;
    this.by.body.to = -s * 0.5 - air * 0.45 + Math.sin(this.step_ * 2) * 0.07 * run;
    for (const [n, , o] of LEGS) {
      const back = n < 'C',
        a = this.step_ + o;
      this.set(
        'leg' + n,
        Math.sin(a) * 0.85 * run +
          (back ? s * -0.75 + up * 0.75 : s * 0.5 - up * 0.8) +
          (up ? kick * (n === 'A' || n === 'D' ? 1 : -1) : 0),
        24,
      ).set('paw' + n, Math.max(0, Math.cos(a)) * 1 * run + (back ? s * 1.25 : 0) + up * 0.5, 24);
    }
    for (let i = 0; i < 4; i++)
      this.set(
        'tail' + i,
        i ? Math.sin(t * 15 - i * 0.5) * 0.16 * wag - 0.3 : 2.5 + Math.sin(t * 15) * 0.42 * wag,
        26,
      );
    this.set(
      'head',
      s * 0.42 - look * 0.45 + Math.sin(this.step_ * 2 + 1) * 0.08 * run + Math.sin(t * 1.3) * 0.04,
      10,
    );
    const shut = (t + 1.7) % 3.7 < 0.13;
    this.by.glad.hide = !(this.glee > 0);
    this.by.blink.hide = this.glee > 0 || !shut;
  }
}
