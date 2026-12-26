/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The crowd inside the Sun: a few hundred balls that push each other about and flow around the letters. A piece of light
// gets through it the way it really does, one bump at a time.
import { TAU, between, clamp, dice, disc, eyes, stamp } from './draw.js';
import { along } from './letters.js';

const KINDS = [
  { name: 'hydrogen', r: [8, 12], share: 0.62, tones: ['#ff7b3d', '#d93a46', '#ffc27a'] },
  { name: 'helium', r: [15, 19], share: 0.18, tones: ['#ff4f7b', '#b3265f', '#ffb0a6'] },
  { name: 'electron', r: [3.4, 4.6], share: 0.2, tones: ['#ffd95a', '#ff9f33', '#fffbe0'] },
];
const FIELD = 14; // px between two places where the push of the letters is known
const STIR = 150; // how far a pointer pushes

export class Gas {
  constructor(count, W, H, letters, thick, scale, roof) {
    Object.assign(this, { W, H, scale, roof });
    this.balls = Array.from({ length: count }, (_, i) => {
      let pick = dice(i * 3.3),
        kind = KINDS.find((k) => (pick -= k.share) < 0) ?? KINDS[0];
      const r = between(i * 5.1, ...kind.r) * scale;
      return {
        x: (dice(i * 1.7) - 0.5) * W,
        y: roof + dice(i * 2.9) * (H / 2 - roof),
        vx: 0,
        vy: 0,
        r,
        kind,
        turn: dice(i) * TAU,
        face: kind.name !== 'electron' && i % 6 === 0,
        i,
      };
    });
    this.field(letters, thick);
    this.cell = 40 * scale;
    this.wide = Math.ceil(W / this.cell) + 4;
    for (let i = 0; i < 60; i++) this.tick(1 / 30, i / 30);
  }

  // which way is out of the letters, on a coarse grid
  field(letters, thick) {
    const nx = Math.ceil(this.W / FIELD) + 1,
      ny = Math.ceil(this.H / FIELD) + 1,
      ink = letters;
    this.nx = nx;
    this.push = new Float32Array(nx * ny * 2);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = i * FIELD - this.W / 2,
          y = j * FIELD - this.H / 2;
        let near = 1e9,
          px = 0,
          py = 0;
        for (const [ax, ay] of ink) {
          const d = (ax - x) ** 2 + (ay - y) ** 2;
          if (d < near) [near, px, py] = [d, ax, ay];
        }
        const d = Math.sqrt(near) || 1,
          k = clamp((thick - d) / thick) * 900;
        this.push[(j * nx + i) * 2] = ((x - px) / d) * k;
        this.push[(j * nx + i) * 2 + 1] = ((y - py) / d) * k;
      }
  }

  tick(dt, time, pointer) {
    const { balls, cell, wide, W, H } = this,
      grid = new Map();
    for (const b of balls) {
      const at = Math.floor((b.x + W / 2) / cell) + 2 + (Math.floor((b.y + H / 2) / cell) + 2) * wide;
      b.at = at;
      if (grid.has(at)) grid.get(at).push(b);
      else grid.set(at, [b]);
    }
    for (const b of balls) {
      // heat: a slow swirl for all, and a shiver of its own
      b.vx += (Math.sin(b.y * 0.006 + time * 0.5) * 26 + Math.sin(time * 9 + b.i * 2.3) * 90) * dt;
      b.vy += (Math.cos(b.x * 0.005 - time * 0.4) * 26 + Math.cos(time * 8 + b.i * 3.1) * 90) * dt;
      const i = clamp(Math.round((b.x + W / 2) / FIELD), 0, this.nx - 1),
        j = clamp(Math.round((b.y + H / 2) / FIELD), 0, this.push.length / 2 / this.nx - 1);
      b.vx += (this.push[(j * this.nx + i) * 2] || 0) * dt;
      b.vy += (this.push[(j * this.nx + i) * 2 + 1] || 0) * dt;
      if (pointer) {
        const dx = b.x - pointer[0],
          dy = b.y - pointer[1],
          d = Math.hypot(dx, dy) || 1;
        if (d < STIR) {
          const k = (1 - d / STIR) * 2600 * dt;
          b.vx += (dx / d) * k;
          b.vy += (dy / d) * k;
        }
      }
      for (let gy = -1; gy < 2; gy++)
        for (let gx = -1; gx < 2; gx++)
          for (const o of grid.get(b.at + gx + gy * wide) ?? []) {
            if (o.i <= b.i) continue;
            const dx = o.x - b.x,
              dy = o.y - b.y,
              d = Math.hypot(dx, dy) || 1,
              over = (b.r + o.r) * 1.1 - d;
            if (over <= 0) continue;
            const m = b.r / (b.r + o.r),
              nx = dx / d,
              ny = dy / d;
            b.x -= nx * over * (1 - m) * 0.5;
            b.y -= ny * over * (1 - m) * 0.5;
            o.x += nx * over * m * 0.5;
            o.y += ny * over * m * 0.5;
            const hit = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
            if (hit < 0) {
              b.vx += hit * nx * (1 - m);
              b.vy += hit * ny * (1 - m);
              o.vx -= hit * nx * m;
              o.vy -= hit * ny * m;
            }
          }
    }
    const slow = Math.exp(-dt * 1.1);
    for (const b of balls) {
      b.vx *= slow;
      b.vy *= slow;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.vx * dt * 0.02;
      const [w, h] = [W / 2 + 30, H / 2 + 30];
      if (b.x > w) b.x -= w * 2;
      if (b.x < -w) b.x += w * 2;
      if (b.y > h) b.vy = -Math.abs(b.vy);
      if (b.y < this.roof + b.r) {
        b.y = this.roof + b.r;
        b.vy = Math.abs(b.vy) * 0.6;
      }
    }
  }

  // the ball nearest to a place, of those that will do
  near(x, y, will = () => true) {
    let best = null,
      d = 1e9;
    for (const b of this.balls) {
      const at = Math.hypot(b.x - x, b.y - y);
      if (at < d && b.r > 6 * this.scale && will(b)) [best, d] = [b, at];
    }
    return best;
  }

  draw(c, time, sharp) {
    for (const b of this.balls) {
      const size = b.r * 2.6,
        sheet = stamp(b.kind.name, size, sharp, (k) => KIND_PAINT[b.kind.name](k, b.r, b.kind.tones));
      if (b.kind.name === 'helium') {
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.turn);
        c.drawImage(sheet, -size / 2, -size / 2, size, size);
        c.restore();
      } else c.drawImage(sheet, b.x - size / 2, b.y - size / 2, size, size);
      if (b.face)
        eyes(c, b.x, b.y - b.r * 0.05, b.r * 0.15, b.r * 0.32, '#4a0d2e', time + b.i, {
          look: [clamp(b.vx / 60, -1, 1), clamp(b.vy / 60, -1, 1)],
        });
    }
  }
}

const ball = (c, x, y, r, [base, dark, bright]) => {
  disc(c, x, y, r, dark);
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  disc(c, x - r * 0.22, y - r * 0.24, r, base);
  c.restore();
  disc(c, x - r * 0.42, y - r * 0.45, r * 0.2, bright);
};
const KIND_PAINT = {
  hydrogen: (c, r, tones) => ball(c, 0, 0, r, tones),
  electron: (c, r, tones) => ball(c, 0, 0, r, tones),
  helium(c, r, tones) {
    const other = ['#ff9a4d', '#e0553f', '#ffe0a8'];
    [
      [-1, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
    ].forEach(([x, y], i) => ball(c, x * r * 0.42, y * r * 0.42, r * 0.58, i < 2 ? tones : other));
  },
};
export const inkOf = (letters, gap) => letters.flatMap((l) => along(l.strokes, gap));
