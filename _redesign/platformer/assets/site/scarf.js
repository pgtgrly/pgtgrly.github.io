/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scarf: two ends of red crayon that hang from the neck and feel the air. They live in the world, so they trail behind.
import { RED } from './pen.js';
const { sin, abs, hypot } = Math;
const N = 7,
  LINK = 0.135,
  LOOSE = new Set(['swing', 'up', 'down', 'sit']); // when the ground is too far below to lie on

export class Scarf {
  constructor() {
    this.ends = [0, 1].map((k) =>
      Array.from({ length: N }, (_, i) => ({ x: -0.1 * i, y: 1.05, px: -0.1 * i, py: 1.05, k })),
    );
  }
  // where the neck is, and where the ground is, in the figure's own measure but not turned with it
  step(dt, { x, y, ground, face, v, t, pose }) {
    const h = Math.min(0.033, dt);
    this.ends.forEach((end, s) => {
      this.follow(end, x, y);
      end[0].x = end[0].px = x - 0.12 * face;
      end[0].y = end[0].py = y;
      for (let i = 1; i < N; i++) {
        const p = end[i],
          g = sin(t * 5 + i * 0.9 + s * 1.7),
          vx = (p.x - p.px) * 0.86,
          vy = (p.y - p.py) * 0.86;
        p.px = p.x;
        p.py = p.y;
        p.x += vx - face * h * h * (6 + 5 * g) * (pose === 'sleep' ? 0 : 1);
        p.y += vy - h * h * (15 - 6 * g * abs(v) * 0.14);
      }
      for (let k = 0; k < 4; k++) this.links(end, LOOSE.has(pose) ? -1e9 : ground + 0.06);
    });
  }
  // he was somewhere else a moment ago: the scarf goes with him
  follow(end, x, y) {
    const a = end[0].x - x,
      b = end[0].y - y;
    if (a * a + b * b <= 9) return;
    for (const p of end) {
      p.x -= a;
      p.px -= a;
      p.y -= b;
      p.py -= b;
    }
  }
  links(end, ground) {
    for (let i = 1; i < N; i++) {
      const a = end[i - 1],
        b = end[i],
        dx = b.x - a.x,
        dy = b.y - a.y,
        L = hypot(dx, dy) || 1e-4,
        e = (L - LINK) / L,
        half = i > 1 ? 0.5 : 0;
      a.x += dx * e * half;
      a.y += dy * e * half;
      b.x -= dx * e * (1 - half);
      b.y -= dy * e * (1 - half);
      if (b.y < ground) b.y = ground;
    }
  }
  draw(fig, x, y) {
    const p = fig.pen;
    for (const s of [1, 0]) {
      const pts = this.ends[s].map((q) => [q.x - x, q.y - y]);
      fig.rub(pts, 0.19 - s * 0.03);
      p.line(pts, { w: 0.135 - s * 0.02, ink: RED, taper: 0, press: (t) => 1.2 - 0.2 * t });
      p.line(
        pts.slice(1).map(([a, b]) => [a + 0.02, b + 0.03]),
        { w: 0.035, ink: RED, press: 0.8 },
      );
      const [a, b] = pts[N - 1],
        [c, d] = pts[N - 2];
      for (const k of [-0.05, 0, 0.05])
        p.line(
          [
            [a, b + k],
            [a + (a - c) * 0.6, b + (b - d) * 0.6 + k * 1.6],
          ],
          { w: 0.026, ink: RED, taper: 0 },
        );
    }
  }
  // the turn round the neck
  knot(fig, [a, b], turn = 0) {
    const w = [
      [a - 0.17, b + 0.02 - turn * 0.1],
      [a, b - 0.04],
      [a + 0.17, b + 0.02 + turn * 0.1],
    ];
    fig.rub(w, 0.21);
    fig.pen.line(w, { w: 0.16, ink: RED, taper: 0, press: 1.25 });
    fig.pen.line(
      w.map(([x, y]) => [x, y + 0.035]),
      { w: 0.028, ink: RED, press: 1.2 },
    );
  }
}
