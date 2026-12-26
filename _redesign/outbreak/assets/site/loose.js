/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small windows that nobody ordered. They can be dragged, and then they write; closed, and then there are two;
// and the smaller they are, the shier.
import { clamp, rng } from './kit/shape.js';
import { ink } from './hues.js';

const GAP = 4; // dots between one copy and the next
const MOST = 56; // no more than this at once
const SMALLEST = 17; // a window narrower than this is gone when it closes
const SHY = 120; // how near the hand may come, in dots, before a small one runs
const SLOW = 3.2; // how quickly a pushed window stops

export class Loose {
  constructor(screen, sound) {
    this.screen = screen;
    this.sound = sound;
    this.list = [];
    this.r = rng(31);
    this.n = 0;
  }
  add(x, y, w, h, hue, rest = {}) {
    if (this.list.length >= MOST) this.list.shift();
    const it = {
      x,
      y,
      w,
      h,
      hue,
      vx: 0,
      vy: 0,
      say: this.n++,
      age: 0,
      sx: x,
      sy: y,
      shy: 0,
      writes: true,
      ...rest,
    };
    this.list.push(it);
    return it;
  }
  remove(it) {
    const i = this.list.indexOf(it);
    if (i >= 0) this.list.splice(i, 1);
  }
  clear() {
    this.list.length = 0;
  }
  // whatever hangs below this line has lost its desktop, and falls off
  shake(line) {
    for (const it of this.list)
      if (it.y > line && !it.falls && !it.held)
        Object.assign(it, {
          falls: true,
          writes: false,
          vy: -60 - this.r() * 120,
          vx: (this.r() - 0.5) * 160,
        });
  }
  // `reach` is half the smallest thing the hand can hit: a finger is not a mouse
  hit(x, y, reach = 11) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const it = this.list[i];
      const more = Math.max(0, reach - it.w / 2);
      if (!it.carried && Math.abs(x - it.x) < it.w / 2 + more && Math.abs(y - it.y) < it.h / 2 + more)
        return it;
    }
    return null;
  }
  // is this the corner with the closing button?
  onButton(it, x, y) {
    return x > it.x + it.w / 2 - 13 && y < it.y - it.h / 2 + 13;
  }
  // a hold on one window: it goes where the hand goes and leaves its copies there
  grab(it, x, y) {
    const dx = it.x - x;
    const dy = it.y - y;
    this.remove(it);
    this.list.push(it);
    it.held = true;
    it.vx = it.vy = 0;
    this.sound('grab', it.x);
    return {
      drag: (px, py) => this.move(it, px + dx, py + dy),
      drop: () => {
        it.held = false;
        this.sound('drop', it.x);
      },
    };
  }
  move(it, x, y) {
    const far = Math.hypot(x - it.sx, y - it.sy);
    if (it.writes && far >= (it.gap ?? GAP)) {
      const gap = it.gap ?? GAP;
      const n = Math.min(it.face ? 24 : 160, Math.floor(far / gap));
      const [sx, sy] = [it.sx, it.sy];
      for (let i = 1; i <= n; i++) {
        const k = (i * gap) / far;
        it.hue += 0.0016;
        this.print(it, sx + (x - sx) * k, sy + (y - sy) * k);
      }
      it.sx = sx + ((x - sx) * n * gap) / far;
      it.sy = sy + ((y - sy) * n * gap) / far;
    }
    it.x = x;
    it.y = y;
  }
  print(it, x, y) {
    if (it.face) return it.face(it, x, y, true);
    this.screen.stamp(x - it.w / 2, y - it.h / 2, it.w, it.h, ink(it.hue), { say: it.say, shade: 0.15 });
  }
  // two where one was, a little smaller, and off they go
  close(it, x, y) {
    this.remove(it);
    this.sound('close', it.x);
    if (it.w * 0.72 < SMALLEST) return [];
    const away = Math.atan2(it.y - y, it.x - x) || this.r() * 6.28;
    return [-1, 1].map((side) => {
      const a = away + side * (0.5 + this.r() * 0.6);
      const quick = 260 + this.r() * 220;
      return this.add(it.x, it.y, it.w * 0.72, it.h * 0.72, it.hue + side * 0.09, {
        vx: Math.cos(a) * quick,
        vy: Math.sin(a) * quick,
        shy: (it.shy ?? 0) + 1,
        bred: true,
      });
    });
  }
  // `box` is where they may be: [left, top, right, bottom]
  tick(dt, hand, box) {
    for (const it of [...this.list]) {
      it.age += dt;
      if (it.held || it.carried) continue;
      if (it.falls) {
        it.vy += 1900 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        if (it.y > this.screen.h + it.h) this.remove(it);
        continue;
      }
      if (it.shy && hand.over && !hand.held) {
        const dx = it.x - hand.x;
        const dy = it.y - hand.y;
        const d = Math.hypot(dx, dy) || 1;
        const near = SHY * (0.4 + it.shy * 0.22);
        if (d < near) {
          const push = (1 - d / near) * 900 * it.shy * dt;
          it.vx += (dx / d) * push;
          it.vy += (dy / d) * push;
        }
      }
      if (it.home) {
        it.vx += (it.home[0] - it.x) * 30 * dt;
        it.vy += (it.home[1] - it.y) * 30 * dt;
      }
      const slow = Math.exp(-SLOW * dt);
      it.vx *= slow;
      it.vy *= slow;
      if (Math.abs(it.vx) + Math.abs(it.vy) < 2) continue;
      let x = it.x + it.vx * dt;
      let y = it.y + it.vy * dt;
      const [l, t, r, b] = [box[0] + it.w / 2, box[1] + it.h / 2, box[2] - it.w / 2, box[3] - it.h / 2];
      if (x < l || x > r) it.vx *= -0.6;
      if (y < t || y > b) it.vy *= -0.6;
      x = clamp(x, l, Math.max(l, r));
      y = clamp(y, t, Math.max(t, b));
      this.move(it, x, y);
    }
  }
  draw() {
    for (const it of this.list)
      if (it.face) it.face(it, it.x, it.y, false);
      else
        this.screen.window(it.x - it.w / 2, it.y - it.h / 2, it.w, it.h, ink(it.hue), {
          say: it.say,
          shade: it.held ? 0.55 : 0.4,
          dim: it.held ? 1.04 : 1,
        });
  }
}
