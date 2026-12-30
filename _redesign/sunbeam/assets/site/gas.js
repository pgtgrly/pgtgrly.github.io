/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The crowd inside the Sun: some hundreds of balls that push each other about and flow around the letters and the words.
// A piece of light gets through it the way it really does, one bump at a time.
import { TAU, between, clamp, dice, eyes, stamp } from './draw.js';
import { orb } from './finish.js';
import { along } from './letters.js';

export const KINDS = [
  { name: 'hydrogen', r: [8, 13], share: 0.6, tones: ['#ff8238', '#d12c5e', '#ffe39a'] },
  { name: 'helium', r: [15, 21], share: 0.2, tones: ['#ff4a86', '#96207c', '#ffc4c0'] },
  { name: 'electron', r: [3.4, 4.8], share: 0.2, tones: ['#ffe25a', '#ff9430', '#ffffff'] },
];
const FIELD = 14; // px between two places where the push of the letters is known
const LEAN = -2.2; // where the bright side of a ball is painted: up and to the left

export class Gas {
  // `letters` are points on the name, `words` a part of the window that has to stay clear, `roof` how high they may go
  constructor({ count, W, H, letters, thick, words, scale, roof }) {
    Object.assign(this, { W, H, scale, roof, words, name: 0 });
    this.balls = Array.from({ length: count }, (_, i) => {
      let pick = dice(i * 3.3),
        kind = KINDS.find((k) => (pick -= k.share) < 0) ?? KINDS[0];
      const r = between(i * 5.1, ...kind.r) * scale;
      return {
        x: (dice(i * 1.7) - 0.5) * W,
        y: roof + dice(i * 2.9) * (H / 2 - roof),
        home: [(dice(i * 1.7) - 0.5) * W, roof + dice(i * 2.9) * (H / 2 - roof)], // it comes back here in the end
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
    this.cell = 44 * scale;
    // Fixed buckets double as the broad phase for the 40 warm-up ticks.
    // Keep a border around the stage for balls caught in a blast.
    this.wide = Math.ceil(W / this.cell) + 8;
    this.rows = Math.ceil(H / this.cell) + 8;
    this.first = new Uint16Array(this.wide * this.rows);
    this.next = new Uint16Array(count);
    for (let i = 0; i < 40; i++) this.tick(1 / 30, i / 30);
  }

  // which way is out of the letters, on a coarse grid. How hard they push is `name`, 0 while there are none
  field(letters, thick) {
    const nx = Math.ceil(this.W / FIELD) + 1,
      ny = Math.ceil(this.H / FIELD) + 1,
      halfW = this.W / 2,
      halfH = this.H / 2;
    this.nx = nx;
    this.push = new Float32Array(nx * ny * 2);
    // Each point only repels gas within the glowing edge. Visit that disk,
    // in stroke order so that a tie still favours the first stroke.
    const nearest = new Float64Array(nx * ny).fill(thick * thick);
    for (const [ax, ay] of letters) {
      const west = Math.max(0, Math.ceil((ax + halfW - thick) / FIELD)),
        east = Math.min(nx - 1, Math.floor((ax + halfW + thick) / FIELD)),
        north = Math.max(0, Math.ceil((ay + halfH - thick) / FIELD)),
        south = Math.min(ny - 1, Math.floor((ay + halfH + thick) / FIELD));
      for (let j = north; j <= south; j++) {
        const y = j * FIELD - halfH - ay;
        for (let i = west; i <= east; i++) {
          const x = i * FIELD - halfW - ax,
            d2 = x * x + y * y,
            id = j * nx + i;
          if (d2 >= nearest[id]) continue;
          nearest[id] = d2;
          const d = Math.sqrt(d2) || 1,
            k = clamp((thick - d) / thick) * 900;
          this.push[id * 2] = (x / d) * k;
          this.push[id * 2 + 1] = (y / d) * k;
        }
      }
    }
  }

  // everything around a place is thrown outwards
  blast(x, y, far, hard) {
    for (const b of this.balls) {
      const dx = b.x - x,
        dy = b.y - y,
        d = Math.hypot(dx, dy) || 1;
      if (d > far) continue;
      const k = ((1 - d / far) * hard) / d;
      b.vx += dx * k;
      b.vy += dy * k;
    }
  }

  tick(dt, time) {
    const { balls, cell, wide, rows, W, H, first, next } = this;
    // Zero is the end of a list. Insert backwards so neighbours still
    // resolve in their original order and exchange the same impulses.
    first.fill(0);
    for (let i = balls.length; i-- > 0;) {
      const b = balls[i],
        x = clamp(Math.floor((b.x + W / 2) / cell) + 4, 1, wide - 2),
        y = clamp(Math.floor((b.y + H / 2) / cell) + 4, 1, rows - 2);
      b.at = x + y * wide;
      next[i] = first[b.at];
      first[b.at] = i + 1;
    }
    for (const b of balls) {
      // heat: a slow swirl for all, and a shiver of its own
      b.vx += (Math.sin(b.y * 0.006 + time * 0.5) * 26 + Math.sin(time * 9 + b.i * 2.3) * 90) * dt;
      b.vy += (Math.cos(b.x * 0.005 - time * 0.4) * 26 + Math.cos(time * 8 + b.i * 3.1) * 90) * dt;
      b.vx += clamp(b.home[0] - b.x, -160, 160) * dt * 0.8;
      b.vy += clamp(b.home[1] - b.y, -160, 160) * dt * 0.8;
      const i = clamp(Math.round((b.x + W / 2) / FIELD), 0, this.nx - 1),
        j = clamp(Math.round((b.y + H / 2) / FIELD), 0, this.push.length / 2 / this.nx - 1);
      b.vx += (this.push[(j * this.nx + i) * 2] || 0) * dt * this.name;
      b.vy += (this.push[(j * this.nx + i) * 2 + 1] || 0) * dt * this.name;
      for (let gy = -1; gy < 2; gy++)
        for (let gx = -1; gx < 2; gx++)
          for (let head = first[b.at + gx + gy * wide]; head; head = next[head - 1]) {
            const o = balls[head - 1];
            if (o.i <= b.i) continue;
            const dx = o.x - b.x,
              dy = o.y - b.y,
              reach = (b.r + o.r) * 1.1;
            if (dx * dx + dy * dy >= reach * reach) continue;
            const d = Math.hypot(dx, dy) || 1,
              over = reach - d;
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
    const slow = Math.exp(-dt * 1.1),
      w = W / 2 + 30,
      h = H / 2 + 30,
      { words: q } = this;
    for (const b of balls) {
      b.vx *= slow;
      b.vy *= slow;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.vx * dt * 0.02;
      if (b.x > w) b.x -= w * 2;
      if (b.x < -w) b.x += w * 2;
      if (b.y > h) b.vy = -Math.abs(b.vy);
      if (b.y < this.roof + b.r) {
        b.y = this.roof + b.r;
        b.vy = Math.abs(b.vy) * 0.6;
      }
      // the words are as solid as anything else here: whatever flies at them bounces off, on the side it came from
      const dx = b.x - q.x,
        dy = b.y - q.y,
        ox = q.w + b.r - Math.abs(dx),
        oy = q.h + b.r - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) {
        b.x += Math.sign(dx) * Math.min(ox, 6);
        b.vx = Math.sign(dx) * Math.abs(b.vx) * 0.8;
      } else {
        b.y += Math.sign(dy) * Math.min(oy, 6);
        b.vy = Math.sign(dy) * Math.abs(b.vy) * 0.8;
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

  // every ball turns its bright side to the light at `lx`, `ly`, or to the name when that is nearer. `z` is how big it is
  // seen, `window` the part [x, y, w, h] that is seen, and with `rest` they are where they were before anything happened
  draw(
    c,
    time,
    sharp,
    [lx, ly],
    z = 1,
    { window: [x, y, w, h] = [-1e9, -1e9, 2e9, 2e9], rest = false } = {},
  ) {
    // one call puts a ball in its place, turned: there can be four thousand of them in a picture
    const { a: m, e: ox, f: oy } = c.getTransform();
    for (const b of this.balls) {
      const bx = rest ? b.home[0] : b.x,
        by = rest ? b.home[1] : b.y;
      if (bx < x - b.r || bx > x + w + b.r || by < y - b.r || by > y + h + b.r || b.r * z < 1) continue;
      const size = b.r * 2.6,
        sheet = stamp(b.kind.name, size, sharp, (k) => PAINT[b.kind.name](k, b.r, b.kind.tones)),
        dx = lx - bx,
        dy = ly - by,
        near = 1 / (1 + (dx * dx + dy * dy) / 9e4),
        way = Math.atan2(dy * near - by * 0.0009 * this.name, dx * near - bx * 0.0004 * this.name);
      const turn = way - LEAN + (b.kind.name === 'helium' ? Math.sin(b.turn) * 0.4 : 0),
        [cos, sin] = [Math.cos(turn) * m, Math.sin(turn) * m];
      c.setTransform(cos, sin, -sin, cos, ox + bx * m, oy + by * m);
      c.drawImage(sheet, -size / 2, -size / 2, size, size);
      if (!b.face || z <= 0.4) continue;
      c.setTransform(m, 0, 0, m, ox, oy);
      eyes(c, bx, by - b.r * 0.05, b.r * 0.15, b.r * 0.32, '#4a0d2e', time + b.i, {
        look: [clamp(dx / 200, -1, 1), clamp(dy / 200, -1, 1)],
      });
    }
    c.setTransform(m, 0, 0, m, ox, oy);
  }
}

const ball = (c, x, y, r, tones) => orb(c, x, y, r, tones, { way: LEAN });
export const PAINT = {
  hydrogen: (c, r, tones) => ball(c, 0, 0, r, tones),
  electron: (c, r, tones) => ball(c, 0, 0, r, tones),
  helium(c, r, tones) {
    const other = ['#ffa040', '#d8414e', '#fff0b0'];
    [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ].forEach(([x, y], i) => ball(c, x * r * 0.42, y * r * 0.42, r * 0.58, i % 3 ? other : tones));
  },
};
export const inkOf = (letters, gap) => letters.flatMap((l) => along(l.strokes, gap));
