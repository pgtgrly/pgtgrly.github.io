/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The outline of a candle: how far outside it a point is, what holds up what, and where its wicks stand at every height.
import { GLYPH, distance } from '../kit/strokes.js';

const PEN = 0.104; // half the thickness of a stroke, in units (a letter of the name is about 2.2 high)
const LEVELS = 96; // at so many heights the wicks are looked up
const WICKS = 3; // no letter is ever in more pieces than this
const THIN = 0.05; // a piece narrower than this has no wick
const EASE = 0.12; // how fast a wick moves over when its piece of the letter moves, for each level
const HASTE = 0.86; // how much sooner a part goes that hangs from a higher one
const LOOSE = 0.1; // a part that hangs by more than this has no wick of its own

export const wideOf = (c, tall, pen = PEN) =>
  Math.max((0.3 + 0.47 * (GLYPH[c] ?? GLYPH.O)[0]) * (0.72 + 0.133 * tall) * (pen / PEN) ** 0.5, pen * 2.2);

// a stroke that comes down to the foot, or up to the head, goes on past it
function longer(s, tall, pen) {
  const past = (e, q) => {
    const [dx, dy] = [e[0] - q[0], e[1] - q[1]];
    const l = Math.hypot(dx, dy) || 1;
    const ends = e[1] < pen * 1.1 || e[1] > tall - pen * 1.1;
    return ends && Math.abs(dy) > l * 0.6 ? [e[0] + (dx / l) * pen * 1.6, e[1] + (dy / l) * pen * 1.6] : e;
  };
  if (s.length < 2) return s;
  return [past(s[0], s[1]), ...s.slice(1, -1), past(s.at(-1), s.at(-2))];
}

// the strokes of a letter that is w wide
export function lines(c, w, tall, pen) {
  const [narrow, strokes] = GLYPH[c] ?? GLYPH.O;
  return strokes.map((s) =>
    s.map(([x, y]) => [(narrow > 0.05 ? x / narrow - 0.5 : 0) * (w - 2 * pen), pen + y * (tall - 2 * pen)]),
  );
}

// a letter: { w, far(x, y) }. It stands on y = 0 with its middle at x = 0
export function letter(c, tall, pen = PEN) {
  const w = wideOf(c, tall, pen);
  const away = distance(lines(c, w, tall, pen).map((s) => longer(s, tall, pen)));
  return { w, far: (x, y) => Math.max(away(x, y) - pen, -y, y - tall) }; // cut level at the foot and at the head
}

/* The outline on a grid. Some parts hang from a higher part, like the hook of a G. When the bridge between has burnt they can't stay up there:
   `lift` says for each point how much sooner than its height says it has to go. With `held` something behind it holds every part. */
export class Outline {
  constructor(far, nx, ny, min, cell, held) {
    Object.assign(this, { nx, ny, min, cell });
    this.flat = new Float32Array(nx * ny);
    for (let j = 0, n = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, n++) this.flat[n] = far(min[0] + i * cell, min[1] + j * cell);
    this.lift = held ? new Float32Array(nx * ny) : this.hanging();
  }
  high(n) {
    return this.min[1] + ((n / this.nx) | 0) * this.cell;
  }
  hanging() {
    const { flat, nx, ny } = this;
    const all = nx * ny;
    const peak = new Float32Array(all).fill(99);
    const inside = (n) => flat[n] < 0.01;
    for (let n = 0; n < nx * 3; n++) if (inside(n)) peak[n] = this.high(n);
    // the lowest pass on the way to the ground, found by going over the map until nothing changes
    for (let turn = 0, moved = true; moved && turn < 60; turn++) {
      moved = false;
      for (let s = 0; s < all; s++) {
        const n = turn % 2 ? all - 1 - s : s;
        if (!inside(n)) continue;
        const i = n % nx;
        let low = peak[n];
        if (i) low = Math.min(low, peak[n - 1]);
        if (i < nx - 1) low = Math.min(low, peak[n + 1]);
        if (n >= nx) low = Math.min(low, peak[n - nx]);
        if (n < all - nx) low = Math.min(low, peak[n + nx]);
        low = Math.max(low, this.high(n));
        if (low < peak[n] - 1e-4) {
          peak[n] = low;
          moved = true;
        }
      }
    }
    const lift = new Float32Array(all).fill(-1);
    for (let n = 0; n < all; n++) if (inside(n)) lift[n] = Math.min(3, peak[n] - this.high(n)) * HASTE;
    // what runs down the outside goes with the part it runs on
    for (let turn = 0; turn < 16; turn++) {
      const was = lift.slice();
      for (let n = nx; n < nx * (ny - 1); n++)
        if (was[n] < 0) lift[n] = Math.max(was[n - 1], was[n + 1], was[n - nx], was[n + nx]);
    }
    return lift.map((v) => Math.max(v, 0));
  }
  // the pieces at one height that stand on something: [{ x, wide }]
  pieces(y) {
    const { nx, ny, min, cell, flat, lift } = this;
    const j = Math.max(0, Math.min(ny - 1, Math.round((y - min[1]) / cell)));
    const out = [];
    let from = null;
    for (let i = 0; i < nx; i++) {
      const n = i + j * nx;
      const inside = flat[n] < -0.012 && lift[n] < LOOSE && i < nx - 1;
      const x = min[0] + i * cell;
      if (inside && from === null) from = x;
      if (!inside && from !== null) {
        if (x - from > THIN) out.push({ x: (from + x - cell) / 2, wide: x - from });
        from = null;
      }
    }
    return out;
  }
}

const nearest = (list, x) => list.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).x;

// Going down, piece by piece. A wick keeps to its own piece; where one piece becomes two, the wick forks. Gives wicks(y): [{ id, x, w }]
export function wicksOf(outline, h) {
  const levels = [];
  let now = [];
  for (let l = 0; l < LEVELS; l++) {
    const pieces = outline.pieces(h * (1 - l / (LEVELS - 1)) - 0.03);
    const next = [];
    for (const p of pieces.slice(0, WICKS)) {
      const near = now.filter((k) => !next.some((n) => n.id === k.id));
      near.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      const old = near[0] && Math.abs(near[0].x - p.x) < 0.2 ? near[0] : null;
      const id = old ? old.id : ([0, 1, 2].find((i) => ![...now, ...next].some((k) => k.id === i)) ?? 0);
      const start = old ?? { x: now.length ? nearest(now, p.x) : p.x, w: now.length ? 0 : 1 };
      next.push({ id, x: start.x + (p.x - start.x) * EASE * 2, w: start.w + (1 - start.w) * EASE });
    }
    // what is no longer there goes out
    for (const k of now)
      if (!next.some((n) => n.id === k.id) && k.w > 0.02) next.push({ ...k, w: k.w * (1 - EASE * 4) });
    now = next;
    levels.push(now);
  }
  return (y) => {
    const l = Math.max(0, Math.min(LEVELS - 1.001, (1 - y / h) * (LEVELS - 1)));
    const [a, b, f] = [levels[l | 0], levels[(l | 0) + 1], l % 1];
    return [0, 1, 2].flatMap((id) => {
      const [p, q] = [a.find((k) => k.id === id), b.find((k) => k.id === id)];
      if (!p && !q) return [];
      const [s, t] = [p ?? { ...q, w: 0 }, q ?? { ...p, w: 0 }];
      return [{ id, x: s.x + (t.x - s.x) * f, w: s.w + (t.w - s.w) * f }];
    });
  };
}
