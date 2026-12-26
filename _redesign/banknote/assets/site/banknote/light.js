/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Held up to a lamp: a big moth in the paper, small ones round it, and a vine that opens at night.
import { M4, mix } from './gl.js';
import * as F from './vine.js';
import { Side } from './side.js';

export class Light extends Side {
  constructor(cx, plan, hear, W, H, small) {
    super(cx);
    this.plan = plan;
    this.vine = this.put({ mesh: this.mesh(F.vine(W, H, small)), halo: 2.4 });
    const [x, y, s] = plan.moth;
    this.at = new Float32Array(28);
    this.k = new Float32Array(28);
    this.big = { x, y, s, open: 0 };
    this.fly = Array.from({ length: 6 }, (_, i) => ({
      x: x + (i - 3) * 40,
      y: y - 90 + i * 25,
      vx: 0,
      vy: 0,
      s: s * (0.13 + 0.035 * (i % 3)),
      p: i * 2.1,
    }));
  }
  tap(x, y) {
    for (const f of this.fly) {
      const dx = f.x - x,
        dy = f.y - y,
        d = Math.hypot(dx, dy) || 1;
      f.vx += (dx / d) * 1500;
      f.vy += (dy / d) * 1500;
    }
    return true;
  }
  step(t, dt, hand) {
    this.vine.m = M4.rz(Math.sin(t * 0.6) * 0.004);
    const b = this.big,
      wake = hand.lit || 0;
    b.open += (wake - b.open) * (1 - Math.exp(-dt * 1.6));
    const beat = Math.pow(Math.max(0, Math.sin(t * 0.9)), 6) * 0.34 + 0.05 * Math.sin(t * 2.3);
    this.at.set([b.x, b.y + Math.sin(t * 0.7) * 5, b.s, Math.sin(t * 0.37) * 0.05]);
    this.k.set([1 - beat - (1 - b.open) * 0.55, mix(0.35, 1, b.open), 0, 0]);
    const lx = hand.x ?? b.x + Math.cos(t * 0.4) * 260,
      ly = hand.y ?? b.y + Math.sin(t * 0.53) * 150;
    this.fly.forEach((f, i) => {
      const a = t * (1.1 + i * 0.17) + f.p,
        r = 70 + 46 * Math.sin(t * 0.7 + f.p * 3),
        tx = lx + Math.cos(a) * r,
        ty = ly + Math.sin(a * 1.3) * r * 0.8;
      f.vx += ((tx - f.x) * 5 - f.vx * 2.4 + Math.sin(t * 13 + f.p) * 300) * dt;
      f.vy += ((ty - f.y) * 5 - f.vy * 2.4 + Math.cos(t * 11 + f.p * 2) * 300) * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      this.at.set(
        [f.x, f.y, f.s * (1 + 0.12 * Math.sin(t * 3 + i)), Math.atan2(f.vy, f.vx) - Math.PI / 2],
        4 + i * 4,
      );
      this.k.set([0.62 + 0.36 * Math.sin(t * 34 + f.p), 0.95 * Math.min(1, b.open * 1.4), 0, 0], 4 + i * 4);
    });
  }
}
