/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end of the line: each stone is almost half as large again as the one before it, and the last one is taller than you are.
import { place, times } from './gpu.js';
import { Thing } from './things.js';

const FIRST = 0.068;
const GROW = 1.4;
const COUNT = 11;
const THICK = 0.156; // of its height
const GAP = 0.55; // from the front of one to the back of the next, as a part of its height
const TOUCH = Math.asin(GAP);
const INKS = ['green', 'blue', 'red', 'orange', 'yellow'];
const HEX = { red: '#d42a20', orange: '#ef7a1c', yellow: '#f6bf26', green: '#1c8a55', blue: '#1c5cb0' };
const TIP = 64; // how long the last one takes, in ordinary stones
const { sin, cos, PI } = Math;

// how far the last one leans: a long time on its edge, then all at once, and one small bounce
function last(k) {
  if (k <= 0) return 0;
  if (k < 0.6) return 0.2 * (k / 0.6) ** 1.5;
  if (k < 0.93) return 0.2 + (PI / 2 - 0.2) * (0.18 * ((k - 0.6) / 0.33) + 0.82 * ((k - 0.6) / 0.33) ** 3);
  const q = Math.min(1, (k - 0.93) / 0.05);
  return PI / 2 - 0.02 * 4 * q * (1 - q);
}

export class Giants {
  constructor({ x, z, from }) {
    this.x = x;
    this.list = [];
    let front = z + 0.03;
    let t = from;
    for (let i = 0; i < COUNT; i++) {
      const h = FIRST * GROW ** i;
      front += h * THICK;
      const end = i === COUNT - 1;
      const ink = end ? '#d42a20' : HEX[INKS[i % 5]];
      const it = new Thing((pen) =>
        pen.at([0, 0.5, 0], (p) =>
          p.slab(0.5, 1, THICK, 0.035, 0.018, ink, { back: '#f1e7d0', split: 0.4, round: 5 }),
        ),
      );
      this.list.push({ h, front, t, it, long: end ? TIP : 1.5 * GROW ** (i / 2) });
      t += end ? TIP : 1.5 * GROW ** (i / 2);
      front += h * GAP;
    }
    const top = this.list.at(-1);
    this.last = {
      from: top.t,
      to: top.t + TIP * 0.93,
      end: top.t + TIP,
      h: top.h,
      z: top.front,
      w: top.h / 2,
    };
    this.from = from;
    this.things = this.list.map((g) => g.it);
  }
  // the angle at which one rests on the next, when that one leans by b
  #rest(a, c, b) {
    const d = c.h * THICK;
    const [bx, by] = [c.front - d * cos(b), d * sin(b)];
    let [low, high] = [0, 1.56];
    for (let i = 0; i < 22; i++) {
      const m = (low + high) / 2;
      const off = (a.front + a.h * sin(m) - bx) * -cos(b) + (a.h * cos(m) - by) * sin(b);
      off > 0 ? (low = m) : (high = m);
    }
    return low;
  }
  pose(wave) {
    const { list } = this;
    let next = 0;
    for (let i = list.length - 1; i >= 0; i--) {
      const g = list[i];
      const s = wave - g.t;
      let a = 0;
      if (i === list.length - 1) a = last(s / TIP);
      else if (s > 0) {
        const k = s / g.long;
        a = k < 1 ? TOUCH * (0.3 * k + 0.7 * k * k) : this.#rest(g, list[i + 1], next);
      }
      next = g.lean = a;
      g.it.model = times(
        place([this.x, 0, g.front], [a, 0, 0]),
        place([0, 0, (-g.h * THICK) / 2], [0, 0, 0], g.h),
      );
    }
  }
  /* the four corners of the last one's upper side once it lies there, beyond what leans on it */
  get table() {
    const { h, z, w } = this.last;
    const y = h * THICK;
    return [
      [this.x - w / 2, y, z + h * 0.4],
      [this.x + w / 2, y, z + h * 0.4],
      [this.x + w / 2, y, z + h],
      [this.x - w / 2, y, z + h],
    ];
  }
}
