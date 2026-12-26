/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small stuff that flies about: dust, drops, notes, stars, screws, and the lines that say "look here". All of it slides along with the street.
import { PAINT, oval } from '../draw/ink.js';

const DRAW = {
  puff(pen, b, t) {
    const r = b.size * 11 * (0.55 + 0.75 * Math.min(1, t * 2.2)) * (1 - Math.max(0, t - 0.45) * 1.7);
    if (r < 1) return;
    pen.shape(oval(0, 0, r, r * 0.86), { fill: b.paint ?? PAINT.cream, line: 0.75 });
    pen.stroke(
      [
        [-r * 0.35, r * 0.3],
        [0, r * 0.5],
        [r * 0.4, r * 0.22],
      ],
      { line: 0.5 },
    );
  },
  drop(pen, b) {
    const s = b.size * 5;
    pen.push(0, 0, Math.atan2(b.vy, b.vx) + Math.PI);
    pen.shape(
      [
        [-s, 0],
        [-s * 0.6, -s * 0.85],
        [s * 0.3, -s * 0.6],
        [s * 2, 0],
        [s * 0.3, s * 0.6],
        [-s * 0.6, s * 0.85],
      ],
      { fill: b.paint ?? PAINT.sea, line: 0.6 },
    );
    pen.pop();
  },
  note(pen, b, t) {
    const s = b.size * (t < 0.12 ? 0.6 : 1),
      ink = b.paint ?? PAINT.ink;
    pen.push(0, 0, Math.sin(t * 14) * 0.25, s);
    pen.stroke(
      [
        [5, 0],
        [5, -22],
      ],
      { line: 1.1, ink, ends: [0.8, 0.8], soft: false },
    );
    pen.shape(oval(0, 1, 6, 4.4, -0.35), { fill: ink, line: 0 });
    if (b.two) {
      pen.stroke(
        [
          [23, -4],
          [23, -26],
        ],
        { line: 1.1, ink, ends: [0.8, 0.8], soft: false },
      );
      pen.shape(oval(18, -3, 6, 4.4, -0.35), { fill: ink, line: 0 });
      pen.shape(
        [
          [4.2, -22],
          [23.6, -26],
          [23.6, -20],
          [4.2, -16],
        ],
        { fill: ink, line: 0, soft: false },
      );
    } else
      pen.shape(
        [
          [4.4, -23],
          [12, -15],
          [11, -7],
          [9.4, -12],
          [4.4, -15],
        ],
        { fill: ink, line: 0 },
      );
    pen.pop();
  },
  star(pen, b, t) {
    const r = b.size * 9 * (1 - t * 0.6);
    pen.shape(
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2,
          q = i % 2 ? r * 0.45 : r;
        return [Math.sin(a) * q, -Math.cos(a) * q];
      }),
      { fill: b.paint ?? PAINT.ochre, line: 0.75, soft: false },
    );
  },
  screw(pen, b) {
    const s = b.size;
    pen.shape(oval(0, 0, 6 * s, 5.4 * s, 0, 6), { fill: PAINT.ochre, line: 0.8, soft: false });
    pen.stroke(
      [
        [-3.6 * s, 0],
        [3.6 * s, 0],
      ],
      { line: 0.9, ends: [0.9, 0.9] },
    );
  },
  line(pen, b, t) {
    const a = 12 * b.size * (0.6 + t * 1.6),
      l = 22 * b.size * (1 - t * 0.7);
    pen.stroke(
      [
        [a, 0],
        [a + l, 0],
      ],
      { line: 1.3 * b.size, ink: b.paint ?? PAINT.ink, ends: [0.2, 0.9] },
    );
  },
};

export class Bits {
  constructor() {
    this.list = [];
  }
  add(
    kind,
    x,
    y,
    { vx = 0, vy = 0, g = 0, turn = 0, spin = 0, size = 1, life = 14, late = 0, paint, two } = {},
  ) {
    if (this.list.length < 90)
      this.list.push({ kind, x, y, vx, vy, g, turn, spin, size, life, age: -late, paint, two });
  }
  // dust where something comes down
  thump(x, y, size = 1) {
    for (const s of [-1, 1])
      for (const k of [0, 1])
        this.add('puff', x + s * 14 * size, y - 4 * size, {
          vx: s * (5 - 2 * k) * size,
          vy: -(0.6 + 1.7 * k) * size,
          size: size * (0.9 - 0.25 * k),
          life: 11,
        });
  }
  splash(x, y, n = 7, size = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.12 + (0.76 * (i + 0.5)) / n);
      this.add('drop', x, y, {
        vx: Math.cos(a) * 9 * size,
        vy: Math.sin(a) * (9 + (i % 3) * 3) * size,
        g: 1.5,
        size: size * (0.7 + 0.3 * (i % 2)),
        life: 13,
      });
    }
  }
  // short lines all round something that has just been noticed
  shout(x, y, size = 1, n = 7, from = -Math.PI, to = 0) {
    for (let i = 0; i < n; i++)
      this.add('line', x, y, { turn: from + ((to - from) * i) / (n - 1), size, life: 7 });
  }
  step(slid) {
    for (const b of this.list) {
      if (++b.age <= 0) {
        b.x += slid;
        continue;
      }
      b.vy += b.g;
      b.x += b.vx + slid;
      b.y += b.vy;
      b.turn += b.spin;
      if (b.kind === 'puff') {
        b.vx *= 0.8;
        b.vy *= 0.85;
      }
    }
    this.list = this.list.filter((b) => b.age < b.life);
  }
  draw(pen) {
    for (const b of this.list) {
      if (b.age <= 0) continue;
      pen.push(b.x, b.y, b.turn);
      DRAW[b.kind](pen, b, b.age / b.life);
      pen.pop();
    }
  }
}
