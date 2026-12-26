/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Eight ways to pack a letter with coils. Each looks where there is still room, puts its own pattern there, and what is left over is filled with rounds.
import { TAU, clamp } from '../kit/shape.js';

const { abs, cos, sin, hypot, atan2 } = Math;
/* the outer turn of a coil as the graphics card will bend it (see RUN in strips/coils.js), as a closed shape */
export function shapeOf({ x, y, r, turn = 0, sharp = 0, sharp2 = 0, width = 1, bend = 0 }, n = 26) {
  const [c, s] = [cos(turn), sin(turn)];
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    const px = cos(a) * r;
    const py =
      sin(a) * r * width * abs(sin(a / 2)) ** sharp * abs(cos(a / 2)) ** sharp2 +
      bend * ((px * px) / r - r * 0.4);
    return [x + px * c - py * s, y + px * s + py * c];
  });
}

export class Fill {
  /* field: the letter; edge: how far to stay off its outline; size: the largest round; u: one unit of paper, in pixels */
  constructor(field, strokes, { r, edge, u, random }) {
    Object.assign(this, { field: field.copy(), strokes, r, u, random, list: [] });
    const { at } = this.field;
    for (let i = 0; i < at.length; i++) at[i] -= edge;
  }
  round(x, y, r, more = {}) {
    this.field.take(x, y, r + this.u * 0.35);
    const turns = more.tight ? r / (1.55 * this.u) : clamp(r / (2.75 * this.u), 3, 11);
    this.list.push({
      x,
      y,
      r,
      inner: more.tight ? 1.1 * this.u : r * 0.07 + this.u,
      turns,
      turn: this.random() * TAU,
      ...more,
    });
  }
  // a pinched coil goes where its whole outline has room; it may be made a third smaller for that. (x, y): its middle; it points along turn
  pinched(x, y, turn, reach, wide, more = {}) {
    for (const k of [1, 0.9, 0.8, 0.7]) {
      const r = reach * k;
      const coil = {
        x: x + cos(turn) * reach * (1 - k), y: y + sin(turn) * reach * (1 - k), r, turn,
        width: wide / reach, inner: r * 0.1, turns: clamp((r + wide * k) / (5.6 * this.u), 3, 9),
        sharp: 1.1, off: more.sharp2 ? 0 : 0.34, pin: 0.3, ...more,
      }; // prettier-ignore
      const shape = shapeOf(coil);
      if (!shape.every(([a, b]) => this.field.depth(a, b) >= -0.3 * this.u)) continue;
      this.field.cover(shape, this.r);
      this.list.push(coil);
      return true;
    }
    return false;
  }
  rest(most = 1, least = 0.17, times = 160) {
    for (let k = 0; k < times; k++) {
      const [x, y, room] = this.field.roomiest();
      const r = Math.min(room, this.r * most);
      if (r < Math.max(this.r * least, 2.6 * this.u)) break;
      this.round(x, y, r, { tight: r < this.r * 0.3, dot: r < this.r * 0.3 });
    }
  }
  // along every stroke: f(x, y, direction, half width there)
  along(gap, f) {
    for (const s of this.strokes) {
      let left = gap * 0.7;
      for (let i = 1; i < s.length; i++) {
        const [[ax, ay, ar], [bx, by, br]] = [s[i - 1], s[i]];
        const l = hypot(bx - ax, by - ay);
        const way = atan2(by - ay, bx - ax);
        while (left < l) {
          const t = left / l;
          f(ax + (bx - ax) * t, ay + (by - ay) * t, way, ar + (br - ar) * t);
          left += gap;
        }
        left -= l;
      }
    }
  }
  // rows of places across the whole letter, every other row moved by half
  grid(dx, dy, f) {
    const { field } = this;
    for (let j = 0, y = field.y0; y < field.y0 + field.ny * field.step; y += dy, j++)
      for (let x = field.x0 + (j % 2 ? dx / 2 : 0); x < field.x0 + field.nx * field.step; x += dx) f(x, y, j);
  }
}

export const FILLS = {
  feathers(f) {
    f.along(f.r * 0.6, (x, y, way, r) => {
      for (const s of [-1, 1]) {
        const a = way + Math.PI + s * 0.92;
        const l = r * 0.86;
        f.pinched(x - cos(a) * l * 0.5, y - sin(a) * l * 0.5, a, l * 0.52, l * 0.46, { tone: s * 0.12 });
      }
    });
    f.rest(0.6);
  },
  eddies(f) {
    f.rest(1.0);
  },
  scales(f) {
    const w = f.r * 0.72;
    f.grid(w, w * 0.8, (x, y, j) => {
      f.pinched(x, y, Math.PI / 2, w * 0.55, w * 0.52, { sharp: 0.55, tone: j % 2 ? 0.14 : -0.06 });
    });
    f.rest(0.5);
  },
  fern(f) {
    f.along(f.r * 0.44, (x, y, way, r) => {
      for (const s of [-1, 1]) {
        const a = way + s * 0.85;
        const l = r * 0.92;
        f.pinched(x + cos(a) * l * 0.52, y + sin(a) * l * 0.52, a, l * 0.46, l * 0.24, {
          sharp: 1.2, sharp2: 1.2, bend: s * 0.004, tone: s * 0.1,
        }); // prettier-ignore
      }
    });
    f.rest(0.5);
  },
  petals(f) {
    for (let k = 0; k < 14; k++) {
      const [x, y, room] = f.field.roomiest();
      const r = Math.min(room, f.r * 0.98);
      if (r < f.r * 0.55) break;
      const [n, first] = [r > f.r * 0.8 ? 7 : 6, f.random() * TAU];
      const heart = r * 0.2;
      f.round(x, y, heart, { tight: true, dot: true });
      const l = (r - heart) / 2;
      for (let i = 0; i < n; i++) {
        const a = first + (i / n) * TAU;
        const d = heart + l;
        f.pinched(x + cos(a) * d, y + sin(a) * d, a + Math.PI, l * 0.98, Math.min(l * 0.95, (d * 3.4) / n), {
          tone: i % 2 ? 0.1 : 0,
        });
      }
    }
    f.rest(0.55);
  },
  honeycomb(f) {
    const r = f.r * 0.31;
    f.grid(r * 2.1, r * 1.82, (x, y, j) => {
      if (f.field.depth(x, y) < r - f.u) return;
      f.round(x, y, r, { tone: ((j + Math.round(x / (r * 2.1))) % 3) * 0.13 - 0.1, turns: 4.4 });
    });
    f.rest(0.32);
  },
  waves(f) {
    // lines that follow the outline inwards: the ribbons are made by whoever asked, from `echo`
    f.echo = [2.2, 5.2, 9.2].map((k) => k * f.u * 1.15);
    const inner = f.echo.at(-1) + 1.6 * f.u;
    for (let i = 0; i < f.field.at.length; i++) f.field.at[i] -= inner;
    f.rest(0.8, 0.12);
  },
  crescents(f) {
    f.along(f.r * 0.5, (x, y, way, r) => {
      f.pinched(x, y, way + Math.PI / 2, r * 0.76, r * 0.36, {
        sharp: 0.9, sharp2: 0.9, bend: 0.011 * (40 / r), tone: 0.05,
      }); // prettier-ignore
    });
    f.rest(0.4);
  },
};
export const KINDS = ['feathers', 'scales', 'eddies', 'waves', 'fern', 'petals', 'honeycomb', 'crescents'];
