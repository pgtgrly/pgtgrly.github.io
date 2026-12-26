/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// "Clean it up": the robot comes with a mop, wipes the whole glass, slips once, and leaves nothing behind but order.
import { clamp } from './kit/shape.js';
import { BOT } from './crew.js';

const PACE = 2600; // dots a second, wide screen
const WIDE = 74; // how wide the wet stroke is
const SLIP = 0.56; // how far through the job he slips
const HEAD = 48; // from his hand down to the wet end of the mop

export class Cleaner {
  constructor({ screen, loose, sound, bot, dog }) {
    Object.assign(this, { screen, loose, sound, bot, dog });
  }
  // `done` is told when the glass is clean
  start(done) {
    const { screen, bot } = this;
    this.done = done;
    this.path = [];
    const rows = Math.ceil(screen.h / (WIDE * 1.25));
    for (let i = 0; i <= rows; i++) {
      const y = (i / rows) * screen.h;
      const line = [
        [-60, y],
        [screen.w + 60, y],
      ];
      this.path.push(...(i % 2 ? line : line.reverse()));
    }
    this.long = this.path
      .slice(1)
      .reduce((sum, p, i) => sum + Math.hypot(p[0] - this.path[i][0], p[1] - this.path[i][1]), 0);
    this.s = 0;
    this.i = 0;
    this.at = [...this.path[0]];
    this.pace = Math.max(1200, Math.min(PACE, this.long / 2.6));
    bot.scale = screen.w < 600 ? 0.8 : 1.1;
    bot.put(...this.feet(), -1);
    bot.want = { holds: 'mop', arm: 0.5 };
    bot.pose = { holds: 'mop', arm: 0.5 };
    this.slip = 0;
    this.on = true;
    this.sound('sweep', screen.w * 0.8);
  }
  feet() {
    const { scale } = this.bot;
    return [
      this.at[0] - (BOT.hand[0] + 6 - BOT.w / 2) * scale * this.bot.face,
      this.at[1] + (BOT.feet - BOT.hand[1] - HEAD) * scale,
    ];
  }
  wipe(x, y) {
    this.screen.healStroke(...this.at, x, y, WIDE);
    this.at = [x, y];
    for (const it of [...this.loose.list])
      if (!it.falls && Math.hypot(it.x - x, it.y - y) < WIDE + it.w * 0.4)
        Object.assign(it, { falls: true, writes: false, vy: -160, vx: 120 * this.bot.face });
  }
  tick(dt) {
    if (!this.on) return;
    if (this.slip > 0) {
      // his feet go, the mop goes on without him
      this.slip -= dt;
      const k = this.slip / 0.75;
      this.bot.want = { holds: 'mop', arm: 1, oops: 1, lean: 0.9 * Math.sin(k * Math.PI) * this.bot.face };
      this.wipe(
        this.at[0] + Math.sin(k * 13) * 900 * dt,
        clamp(this.at[1] + Math.cos(k * 9) * 700 * dt, 0, this.screen.h),
      );
      if (this.slip <= 0) this.at = [...this.back];
      return;
    }
    let left = this.pace * dt;
    while (left > 0 && this.i < this.path.length - 1) {
      const [tx, ty] = this.path[this.i + 1];
      const far = Math.hypot(tx - this.at[0], ty - this.at[1]);
      const step = Math.min(far, left);
      if (far > 0.5)
        this.wipe(
          this.at[0] + ((tx - this.at[0]) / far) * step,
          this.at[1] + ((ty - this.at[1]) / far) * step,
        );
      this.s += step;
      left -= step;
      if (Math.abs(tx - this.at[0]) > 1) this.bot.face = Math.sign(tx - this.at[0]);
      if (far - step < 0.5) {
        this.i++;
        if (this.i < this.path.length - 1 && this.i % 2 === 0) this.sound('sweep', this.at[0]);
      }
      if (!this.slipped && this.s > this.long * SLIP) {
        this.slipped = true;
        this.slip = 0.75;
        this.back = [...this.at];
        this.sound('slip', this.at[0]);
        break;
      }
    }
    this.bot.want = { holds: 'mop', arm: 0.5 + 0.3 * Math.sin(this.s * 0.02), lean: 0.1 * this.bot.face };
    [this.bot.x, this.bot.y] = this.feet();
    this.bot.go += dt * 3;
    if (this.i >= this.path.length - 1) {
      this.on = this.slipped = false;
      this.screen.heal();
      this.done();
    }
  }
  stop() {
    this.on = this.slipped = false;
  }
}
