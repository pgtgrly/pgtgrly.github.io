/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch the robot, cut from hide like the rest of the company: he drums for the play, with his coffee on his head.
import { TAU } from '../kit/shape.js';
import { DYE, piece, smooth, circle, box, inset } from '../hide.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';

const { black: K, soot, red, green, gold, orange, teal, ivory } = DYE;
export const EYES = [-25, 27]; // where they are on the screen, across
const EYE_UP = -84,
  RUST = '#d8430f';

/** Two tall eyes are holes, so the lamp itself looks out of them. A lid hangs over them for a blink, another for a smile. */
export const eyeHoles = (H, places, y, w, h) =>
  places.forEach((x) => H.dye(box(x - w / 2, y - h / 2, w, h, w * 0.48), '#fff'));
export const lids = (places, y, w, h, kind) =>
  piece([places[0] - w, y - h, places.at(-1) + w, y + h], (H) => {
    for (const x of places) {
      H.dye(box(x - w * 0.75, y - h * 0.6, w * 1.5, h * 1.2, w * 0.4), K);
      const up = kind === 'glad' ? h * 0.2 : 0;
      H.line(
        smooth(
          [
            [x - w * 0.42, y + up],
            [x, y - up * 1.2],
            [x + w * 0.42, y + up],
          ],
          false,
        ),
        w * 0.24,
        false,
        '#fff',
      );
    }
  });

const PARTS = {
  head: () =>
    piece([-122, -176, 122, 14], (H) => {
      for (const s of [-1, 1]) {
        H.cut(circle(s * 98, -82, 25, 36, 30), RUST, 4);
        H.rosette(s * 101, -82, 15, 8, gold);
      }
      H.cut(box(-20, -14, 40, 24, 6), soot, 3);
      const P = box(-98, -158, 196, 150, 62);
      H.cut(P, orange, 4.6);
      H.row(inset(P, 9), 9, 'dot', 2.2, true);
      // a crown of petals over the brow, as every hero of these plays has
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.2;
        H.punch(Math.sin(a) * 118, -26 - Math.cos(a) * 113, a, 'petal', 5.4, i % 2 ? green : red);
        H.punch(Math.sin(a) * 118, -26 - Math.cos(a) * 113, a, 'petal', 2.2);
      }
      const S = box(-72, -128, 146, 94, 38);
      H.line(inset(S, -5), 9, true, gold);
      H.line(inset(S, -9.5), 2.4, true);
      H.row(inset(S, -5), 9.4, 'dot', 1.6, true);
      H.cut(S, K, 3);
      H.row(inset(S, 9), 8, 'dot', 1.1, true, '#ffb45a');
      eyeHoles(H, EYES, EYE_UP, 19, 44);
      H.line(
        smooth(
          [
            [-8, -52],
            [2, -47],
            [12, -52],
          ],
          false,
        ),
        3.4,
        false,
        '#ffd58a',
      );
      for (const s of [-1, 1]) H.punch(s * 84, -34, 0, 'flower', 4);
    }),
  blink: () => lids(EYES, EYE_UP, 19, 44),
  glad: () => lids(EYES, EYE_UP, 19, 44, 'glad'),
  aerial: () =>
    piece([-16, -74, 58, 10], (H) => {
      H.line(
        smooth(
          [
            [0, 6],
            [-2, -22],
            [4, -40],
            [24, -46],
          ],
          false,
        ),
        7,
      );
      H.cut(box(20, -64, 32, 32, 5), orange, 4);
      H.punch(36, -48, 0, 'diamond', 6);
    }),
  mug: () =>
    piece([-34, -104, 40, 8], (H) => {
      H.line(
        smooth(
          [
            [16, -36],
            [34, -34],
            [32, -14],
            [15, -12],
          ],
          false,
        ),
        6,
      );
      H.cut(
        smooth([
          [-20, -44],
          [20, -44],
          [18, -4],
          [0, 0],
          [-18, -4],
        ]),
        ivory,
        3.6,
      );
      H.ribbon(
        [
          [-19, -30],
          [19, -30],
        ],
        8,
        teal,
        { step: 8, r: 1.8 },
      );
      H.punch(0, -14, 0, 'flower', 3.4, red);
      // steam: a chain of holes in a wisp of thin black hide
      for (const [x, y, r] of [
        [-4, -56, 4],
        [-8, -66, 3.6],
        [-3, -76, 3.2],
        [2, -85, 2.6],
        [-1, -94, 2],
      ])
        H.line(circle(x, y, r, 12), 1.8, true, '#8a4a1c');
    }),
  body: () =>
    piece([-72, -72, 72, 84], (H) => {
      const P = smooth([
        [-46, -58],
        [0, -66],
        [46, -58],
        [62, -10],
        [56, 40],
        [0, 56],
        [-56, 40],
        [-62, -10],
      ]);
      H.cut(P, orange, 4.4);
      H.row(inset(P, 9), 9, 'dot', 2.2, true);
      H.cut(circle(2, -4, 33, 40), ivory, 3);
      H.rosette(2, -4, 27, 10, null, red);
      // a short skirt of pleats, and a scarf
      for (let i = -3; i <= 3; i++)
        H.cut(
          smooth([
            [i * 15 - 9, 34 - Math.abs(i)],
            [i * 15 + 9, 34 - Math.abs(i)],
            [i * 17 + 10, 70 - Math.abs(i) * 3],
            [i * 17, 78 - Math.abs(i) * 3],
            [i * 17 - 10, 70 - Math.abs(i) * 3],
          ]),
          i % 2 ? red : green,
          2.8,
        ).punch(i * 16.4, 58 - Math.abs(i) * 2, 0, 'petal', 3.6);
      H.ribbon(
        smooth(
          [
            [-54, 34],
            [0, 45],
            [54, 34],
          ],
          false,
        ),
        12,
        gold,
        { kind: 'diamond', step: 10, r: 2.6 },
      );
      H.ribbon(
        smooth(
          [
            [-44, -54],
            [0, -46],
            [44, -54],
          ],
          false,
        ),
        15,
        teal,
        { step: 9, r: 2.4 },
      );
    }),
  scarf: () =>
    piece([-22, -8, 22, 66], (H) => {
      const P = smooth([
        [-8, -4],
        [8, -4],
        [16, 46],
        [0, 58],
        [-16, 46],
      ]);
      H.cut(P, teal, 3).row(
        [
          [0, 6],
          [0, 40],
        ],
        8,
        'petal',
        2.6,
      );
      H.row(
        [
          [-12, 46],
          [12, 46],
        ],
        6,
        'dot',
        1.8,
      );
    }),
  arm: () =>
    piece([-20, -16, 20, 66], (H) => {
      H.cut(box(-11, -10, 22, 70, 9), soot, 3);
      for (const y of [8, 24, 40])
        H.ribbon(
          [
            [-11, y],
            [11, y],
          ],
          9,
          orange,
          { step: 7, r: 1.7, ink: 1.6 },
        );
    }),
  hand: () =>
    piece([-28, -14, 30, 84], (H) => {
      H.cut(box(-10, -8, 20, 48, 8), orange, 3).row(
        [
          [0, 0],
          [0, 26],
        ],
        7,
        'dot',
        1.8,
      );
      H.ribbon(
        [
          [-13, 36],
          [13, 36],
        ],
        8,
        gold,
        { step: 7, r: 1.8 },
      );
      const P = smooth([
        [-14, 42],
        [14, 42],
        [22, 58],
        [12, 76],
        [-12, 76],
        [-22, 58],
      ]);
      H.cut(P, RUST, 3.4).row(inset(P, 7), 7, 'dot', 1.6, true);
      H.line(
        [
          [0, 60],
          [0, 75],
        ],
        2.4,
      );
    }),
  leg: () =>
    piece([-20, -12, 20, 52], (H) => {
      H.cut(box(-12, -8, 24, 56, 8), soot, 3);
      H.ribbon(
        [
          [-12, 24],
          [12, 24],
        ],
        10,
        orange,
        { step: 7, r: 1.8, ink: 1.6 },
      );
    }),
  foot: () =>
    piece([-34, -16, 46, 34], (H) => {
      const P = smooth([
        [-22, 26],
        [-24, 2],
        [-6, -10],
        [16, -4],
        [38, 10],
        [38, 26],
      ]);
      H.cut(P, teal, 3.6).row(inset(P, 7), 7, 'dot', 1.7, true);
      // bells round the ankle: he drums with his feet too
      for (const x of [-16, -3, 10]) H.cut(circle(x, -8, 6, 14), gold, 2).punch(x, -7, 0, 'slit', 1.6, K);
    }),
  drum: () =>
    piece([-104, -54, 104, 54], (H) => {
      const B = smooth([
        [-76, -36],
        [-30, -47],
        [30, -47],
        [76, -36],
        [84, 0],
        [76, 36],
        [30, 47],
        [-30, 47],
        [-76, 36],
        [-84, 0],
      ]);
      H.cut(B, '#8e3a12', 4.4);
      // laces from head to head
      for (let i = 0; i < 9; i++) {
        const x = -72 + i * 16;
        H.line(
          [
            [x, -42],
            [x + 8, 42],
            [x + 16, -42],
          ],
          3,
          false,
          '#f0c27a',
        );
      }
      H.ribbon(
        [
          [-22, 0],
          [24, 0],
        ],
        26,
        red,
        { kind: 'flower', step: 16, r: 4 },
      );
      for (const s of [-1, 1]) {
        H.cut(circle(s * 82, 0, 13, 36, 40), ivory, 4);
        H.cut(circle(s * 84, 0, 6, 28, 19), K, 2);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU;
          H.punch(s * 82 + Math.cos(a) * 10.5, Math.sin(a) * 32, a, 'dot', 1.7);
        }
      }
    }),
  strap: () =>
    piece([-60, -70, 60, 26], (H) => {
      H.ribbon(
        smooth(
          [
            [-50, 18],
            [-34, -40],
            [-14, -58],
          ],
          false,
        ),
        9,
        gold,
        { step: 8, r: 1.8 },
      ).ribbon(
        smooth(
          [
            [50, 18],
            [36, -40],
            [16, -58],
          ],
          false,
        ),
        9,
        gold,
        { step: 8, r: 1.8 },
      );
    }),
};
const part = (name) => once('botch ' + name, PARTS[name]);

export const STANDS = 120; // from the middle of his body to the floor
const DRUM = [
  [-104, 22],
  [104, 22],
]; // where the two hands come down

export class Botch extends Puppet {
  constructor({ drum = true, ...o } = {}) {
    super({ d: 0.2, tilt: 0.001, ...o });
    this.add('body', part('body'));
    for (const [s, x] of [
      ['L', -26],
      ['R', 26],
    ])
      this.add('leg' + s, part('leg'), 'body', [x, 52], { k: 14 }).add(
        'foot' + s,
        part('foot'),
        'leg' + s,
        [0, 44],
        { k: 14 },
      );
    this.add('scarf', part('scarf'), 'body', [30, -46], { swing: 24, drag: 1.7, limit: 0.9 });
    if (drum) this.add('strap', part('strap'), 'body', [0, 0]).add('drum', part('drum'), 'body', [0, 26]);
    this.add('head', part('head'), 'body', [0, -62], { k: 9 })
      .add('blink', part('blink'), 'head')
      .add('glad', part('glad'), 'head')
      .add('aerial', part('aerial'), 'head', [44, -152], { k: 12 })
      .add('mug', part('mug'), 'head', [-26, -157], { k: 7 });
    for (const [s, x] of [
      ['L', -56],
      ['R', 56],
    ])
      this.add('arm' + s, part('arm'), 'body', [x, -38], { k: 13 }).add(
        'hand' + s,
        part('hand'),
        'arm' + s,
        [0, 52],
        { k: 13 },
      );
    this.rod('body', [0, 30], 620, 0.03).rod('handL', [0, 60], 560, -0.2).rod('handR', [0, 60], 560, 0.2);
    this.roll = 0; // a drum roll, 1 to 0
    this.glee = 0; // how glad he is, 1 to 0
    this.toss = null; // his mug, when it has left his head
    this.beats = [0, 0];
  }
  /** Drums, blinks, keeps the mug up. o: beats [left, right] 0..1 just struck, look -1..1, cheer 0..1, back 0..1 (blown backwards), bow 0..1, walk: where he is in his stride. */
  live(dt, t, { beats = [0, 0], look = 0, cheer = 0, back = 0, bow = 0, walk = null } = {}) {
    this.roll = Math.max(0, this.roll - dt / 1.5);
    this.glee = Math.max(0, this.glee - dt / 1.6);
    const up = Math.max(cheer, this.held ? 0.8 : 0),
      sway = Math.sin(t * 1.9) * 0.05,
      s = this.scale / 100,
      f = Math.cos(this.turn) < 0 ? -1 : 1;
    beats.forEach((b, i) => {
      const roll = this.roll > 0 ? Math.max(0, Math.sin(t * 34 + i * Math.PI)) : 0;
      this.beats[i] = Math.max(b, roll);
    });
    for (const [i, side] of ['L', 'R'].entries()) {
      const o = i ? 1 : -1,
        lift = 1 - this.beats[i],
        [x, y] = DRUM[i];
      if (up > 0.03) {
        this.set('arm' + side, -o * (2.5 * up + Math.sin(t * 13) * 0.16), 12).set(
          'hand' + side,
          -o * 0.35,
          12,
        );
        continue;
      }
      this.reach(
        'arm' + side,
        'hand' + side,
        52,
        62,
        this.x + (x + o * lift * 34) * s * f,
        this.y - (y - lift * 46) * s,
        o,
        this.beats[i] > 0.6 ? 40 : 15,
      );
    }
    const bob = Math.max(...this.beats);
    this.set('body', sway + back * -0.5 + bow * 0.4, 8)
      .set('head', -sway * 1.4 + look * 0.09 + back * -0.3 + bow * 0.25, 8)
      .set('aerial', Math.sin(t * 2.6) * 0.1 + bob * 0.16, 14);
    const legs = this.held ? Math.sin(t * 9) * 0.5 : walk === null ? 0 : Math.sin(walk) * 0.45;
    for (const [side, o] of [
      ['L', -1],
      ['R', 1],
    ])
      this.set('leg' + side, legs * o - o * 0.06 - this.by.body.a * 0.6, 12).set(
        'foot' + side,
        this.held ? 0.5 : -legs * o,
        12,
      );
    const m = this.by.mug,
      q = this.toss;
    m.to = -(this.by.head.a + this.by.body.a) * 0.8 + Math.sin(t * 3.1) * 0.03;
    if (q) {
      // up it goes, and he gets it back
      q.t += dt;
      const u = q.t / 1.5;
      m.fx = {
        x: Math.sin(u * Math.PI) * q.x,
        y: 4 * u * (1 - u) * q.y,
        a: u * TAU * 2,
        d: 0.4 * Math.sin(u * 3),
        k: 1,
      };
      if (u >= 1) {
        this.toss = m.fx = null;
        this.glee = 1;
      }
    }
    const shut = t % 4.1 < 0.14 || t % 9.7 < 0.12,
      glad = this.glee > 0 || up > 0.4;
    this.by.glad.hide = !glad;
    this.by.blink.hide = glad || !shut;
  }
  throwMug() {
    if (!this.toss) this.toss = { t: 0, x: 0.5, y: 1.9 };
  }
}
