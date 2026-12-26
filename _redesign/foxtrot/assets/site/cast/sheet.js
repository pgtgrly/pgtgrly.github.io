/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cards his words stand on. The words are the page's own; the card under them is a drawing with hands, feet and eyes,
// and it walks in with the street and out again.
import { PAINT } from '../draw/ink.js';
import { Hose } from '../draw/hose.js';
import { eyes, hand, shoe } from './parts.js';
import { foot, wrap } from './steps.js';

const EDGE = 11; // how much further the card goes than the words' box
export class Sheet {
  // kind: card, letter, bill, sign, news. paint: the arms and legs. side: 1 when the scene is on its right
  constructor({ kind = 'card', paint = PAINT.red, shoes = PAINT.brown, side = 1, me = 0 } = {}) {
    Object.assign(this, { kind, paint, shoes, side, me });
    this.legs = [0, 1].map(() => new Hose(74, { thick: 4.6, points: 9, stiff: 0.6, heavy: 0.1 }));
    this.arms = [0, 1].map(() => new Hose(92, { thick: 4.4, points: 12, stiff: 0.5, heavy: 0.8 }));
    this.c = 0;
  }
  // box: left, top, right, bottom in the units of the drawings. rel: how far it went over the ground. bare: no room for arms.
  // ground: how far down the street is, when that is further than its legs are long. perch: where on the upper edge its eyes sit, 0 to 1
  step(b, box, { rel = 0, bare = false, size = 1.25, wave = 0, floor = 1e9, perch = 0, ground = null } = {}) {
    const [l, t, r, d] = (this.box = [
        box[0] - EDGE * size,
        box[1] - EDGE * size,
        box[2] + EDGE * size,
        box[3] + EDGE * size,
      ]),
      s = (this.size = size),
      w = r - l,
      going = Math.abs(rel) > 0.8,
      tall = Math.max(62 * s, (ground ?? d) - d), // on its own feet, or on stilts
      i = Math.floor(wrap(b) * 4),
      odd = (Math.floor(b) + Math.floor(this.me * 7)) % 2;
    this.c = wrap(this.c + Math.max(-0.14, Math.min(0.14, Math.abs(rel) / (130 * s))));
    this.dir = rel < 0 ? -1 : 1;
    this.bare = bare;
    this.perch = perch;
    this.legless = d + 30 * s > floor; // its feet would be under the edge of the window
    this.going = going;
    this.feet = [0.3, 0.7].map((k, j) => {
      const x = l + w * k,
        [fx, fy, ft] = going
          ? foot(wrap(this.c + j * 0.5), 0.34, 0.26)
          : [0, 0, odd === j && i > 1 ? -0.5 : 0];
      return [x + fx * 100 * s * this.dir, d + tall - fy * 100 * s, ft];
    });
    this.legs.forEach((h, j) => {
      h.length = tall + 12 * s;
      h.thick = 4.6 * s;
      h.step([l + w * [0.3, 0.7][j], d - 2], [this.feet[j][0], this.feet[j][1] - 13 * s], {
        pole: [going ? 0.6 * this.dir : j ? 0.6 : -0.6, 0],
        into: [0, 1],
      });
    });
    const bob = [6, 2, -4, -1][i] * s;
    this.at = [-1, 1].map((k) => {
      const x = k < 0 ? l : r,
        y = t + Math.min(120, (d - t) * 0.45);
      if (k === this.side)
        return wave
          ? [x + k * 52 * s, y - 62 * s + bob * 2.4, k > 0 ? -0.9 : -2.2, 'open']
          : [x + k * 60 * s, y - 14 * s + bob, k > 0 ? -0.12 : Math.PI + 0.12, 'point'];
      return [x + k * 9 * s, y + 44 * s, k > 0 ? 2.8 : 0.35, 'fist']; // a hand on its hip
    });
    this.arms.forEach((h, j) => {
      h.length = 92 * s;
      h.thick = 4.4 * s;
      h.step([j ? r - 2 : l + 2, t + Math.min(120, (d - t) * 0.45)], this.at[j], {
        pole: [j ? 0.8 : -0.8, 0.3],
      });
    });
  }
  draw(pen, b) {
    const [l, t, r, d] = this.box,
      s = this.size,
      w = r - l,
      h = d - t,
      i = Math.floor(wrap(b) * 4),
      line = (list, o) => pen.stroke(list, { soft: false, ends: [0.9, 0.9], ...o });
    if (!this.legless)
      this.legs.forEach((q, j) => {
        pen.tubes([q.line()], { fill: this.paint });
        shoe(pen, ...this.feet[j], this.going ? this.dir : j ? 1 : -1, { paint: this.shoes, size: 1.1 * s });
      });
    if (!this.bare) this.arms.forEach((q) => pen.tubes([q.line()], { fill: this.paint }));
    // eyes that sit on the upper edge like two birds on a wall
    const shut = !this.calm && Math.floor(b + this.me * 9) % 11 === 0 && i < 1,
      ex = this.perch
        ? l + w * this.perch
        : this.side > 0
          ? r - Math.min(70 * s, w * 0.2)
          : l + Math.min(70 * s, w * 0.2);
    eyes(pen, ex, t - 10 * s + [3, 1, -2, 0][i], 34 * s, {
      look: this.eye ?? [0.55 * this.side, 0.25],
      open: shut ? 0.22 : 1,
    });
    // the board, with some thickness to it
    const box = (e, f = e) => [
        [l + e, t + f],
        [r - e, t + f],
        [r - e, d - f],
        [l + e, d - f],
      ],
      news = this.kind === 'news';
    pen.push(5 * s, 6 * s);
    pen.shape(box(0), { fill: news ? PAINT.bone : PAINT.brick, soft: false });
    pen.pop();
    pen.shape(box(0), { fill: PAINT.cream, soft: false, line: 1.2 });
    if (this.kind === 'letter') {
      // the edge of an airmail envelope
      const n = Math.round(w / 34),
        m = Math.round(h / 34),
        k = 7;
      for (let q = 0; q < n; q++)
        for (const [y, u] of [
          [t + 3, 0],
          [d - 3 - k, 1],
        ]) {
          const x = l + 6 + ((q + 0.2) / n) * (w - 12),
            e = ((w - 12) / n) * 0.56;
          pen.shape(
            [
              [x + 4, y],
              [x + e + 4, y],
              [x + e, y + k],
              [x, y + k],
            ],
            { fill: (q + u) % 2 ? PAINT.teal : PAINT.red, line: 0, soft: false },
          );
        }
      for (let q = 1; q < m; q++)
        for (const [x, u] of [
          [l + 3, 0],
          [r - 3 - k, 1],
        ]) {
          const y = t + (q / m) * h,
            e = (h / m) * 0.5;
          pen.shape(
            [
              [x, y + 3],
              [x + k, y],
              [x + k, y + e],
              [x, y + e + 3],
            ],
            { fill: (q + u) % 2 ? PAINT.teal : PAINT.red, line: 0, soft: false },
          );
        }
    } else if (news) {
      for (const [e, k] of [
        [7, 0.5],
        [10, 0.9],
      ])
        line(
          [
            [l + e, t + e],
            [r - e, t + e],
          ],
          { line: k },
        );
    } else {
      const ink = { card: PAINT.brick, bill: PAINT.deep, sign: PAINT.brick }[this.kind];
      pen.shape(box(6), { line: 0.7, ink, soft: false, under: 0 });
      // a little fan in every corner
      for (const [x, y, a] of [
        [l + 6, t + 6, 0],
        [r - 6, t + 6, 1],
        [r - 6, d - 6, 2],
        [l + 6, d - 6, 3],
      ]) {
        pen.push(x, y, (a * Math.PI) / 2);
        pen.shape(
          [
            [0, 0],
            [15, 0],
            [13.8, 6],
            [10.4, 10.4],
            [6, 13.8],
            [0, 15],
          ],
          { fill: ink, line: 0, soft: false },
        );
        pen.pop();
      }
    }
    if (!this.bare)
      this.at.forEach(([x, y, a, kind], j) =>
        hand(pen, x, y, a, { kind, side: j ? 1 : -1, size: 1.15 * s, cuff: this.paint }),
      );
  }
}
