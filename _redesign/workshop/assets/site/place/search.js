/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lighthouse looks for whatever Fetch is thinking of. Every islet that has one lights up when the beam finds it.
import { P } from '../art/paints.js';
import { clamp, mix } from '../art/sheet.js';
import { KINDS, TILE, islets, scatter } from './tower.js';
import { lay } from './spell.js';

const turn = (a) => ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

export class Search {
  constructor(w) {
    this.w = w;
    this.art = islets();
    this.from = [w.tower.x, w.tower.head];
    this.way = 0.2;
    this.want = 0;
    this.since = 0;
    this.found = 0; // how long the two go on being pleased
    this.keep(null);
  }

  // islets stay clear of the words, the tower and the ground
  keep(words) {
    const { w } = this;
    const [x0, high] = [w.x[2] - 10, w.ground + (w.tall ? 0 : 40)];
    this.all = scatter(w.tall ? 74 : 130, 6, w.W + 20, high).filter((o) => {
      o.x += x0;
      const [x, y] = [o.x, o.y];
      if (words && x > words[0] - 14 && x < words[2] + 14 && y > words[1] - 16 && y < words[3] + 14)
        return false;
      if (x > w.tower.x - 32 && x < w.tower.x + 70 && y > w.tower.head - 34) return false;
      return y < w.ground - 22 || x > w.x[2] + (w.tall ? 230 : 214);
    });
  }

  get kind() {
    return KINDS[this.want];
  }

  step(dt, t, aim) {
    const { from, w } = this;
    this.since += dt;
    this.found = Math.max(0, this.found - dt);
    const wide = w.tall ? 1.15 : 1;
    const to = aim
      ? Math.atan2(aim[1] - from[1], aim[0] - from[0])
      : -0.05 - Math.sin(t * 0.42) * 0.62 * wide;
    this.way += turn(to - this.way) * Math.min(1, dt * 2.4);
    let left = 0;
    for (const o of this.all) {
      const far = Math.hypot(o.x - from[0], o.y - from[1]);
      const off = Math.abs(turn(Math.atan2(o.y - from[1], o.x - from[0]) - this.way)) * far;
      const seen = far < 640 && off < 8 + far * 0.075;
      const mine = KINDS[o.kind % KINDS.length] === this.kind;
      if (seen && mine && !o.lit) {
        o.lit = 1;
        this.found = 1.6;
        this.news = true;
      }
      if (mine && !o.lit) left++;
      o.seen = clamp(o.seen + (seen ? dt * 6 : -dt * 3) || 0);
      o.up = mix(o.up, o.lit ? 1 : 0, Math.min(1, dt * 3));
    }
    if ((!left && this.since > 3) || this.since > 14) this.next();
  }

  next() {
    this.want = (this.want + 3) % KINDS.length;
    this.since = 0;
    for (const o of this.all) o.lit = 0;
  }

  draw(sheet, t, asleep) {
    for (const o of this.all) {
      const y = o.y + Math.sin(t * 0.7 + o.swing) * 1.6 - o.up * 7;
      lay(sheet, this.art, Math.round(o.x - 12), Math.round(y - 12), {
        u: o.kind * TILE,
        v: o.size * TILE,
        w: TILE,
        h: TILE,
        by: asleep ? -2 : -1.7 + o.size * -0.35 + (o.seen || 0) * 1.7 + o.up * 2,
      });
      if (o.up > 0.4) sheet.put(o.x, y - 10 - o.size * -2, P.lamp, 6 * o.up);
    }
  }

  beam() {
    return { x: this.from[0], y: this.from[1], way: this.way, long: 620, wide: 5, open: 0.075, power: 1 };
  }

  // what Fetch is thinking of, in a bubble over his head
  thought(sheet, x, y) {
    const [w, h] = [27, 22];
    const [u, v] = [Math.round(x + 5), Math.round(y - h - 7)];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const cut = [4, 2, 1, 1][Math.min(j, h - 1 - j)] ?? 0;
        if (i < cut || i >= w - cut) continue;
        sheet.put(u + i, v + j, P.moon, 5.4 - (j > h - 4 ? 1.2 : 0) - (i > w - 3 ? 0.6 : 0), 0, -0.4);
      }
    sheet.box(u + 1, v + h + 1, 4, 3, P.moon, 4.6);
    sheet.box(u - 2, v + h + 5, 2, 2, P.moon, 4);
    lay(sheet, this.art, u + 2, v - 1, { u: this.want * TILE, v: 0, w: TILE, h: TILE });
  }
}
