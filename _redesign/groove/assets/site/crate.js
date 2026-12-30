/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The box of singles beside the deck: one sleeve for each of the studio's apps, drawn from the app's own mark in three lines, like everything on this record. The one being shown stands against the box; to change it goes back in, and the next one is lifted out.
import { apps } from './apps.js';
import { sleeve } from './jackets.js';
import { paper } from './bake.js';
import { clamp, ease, mix } from './ride.js';
import { SLOTS } from './look/crate.js';

const { min } = Math;
const CELL = 512,
  EDITIONS = 6,
  PLAIN = ['#8d6a45', '#6f5031', '#5b4129'];
const MOVE = 1.15; // seconds from one sleeve to the next

function brown(ctx, i) {
  const n = CELL;
  ctx.fillStyle = PLAIN[i % 2];
  ctx.fillRect(0, 0, n, n);
  ctx.strokeStyle = PLAIN[2];
  ctx.lineWidth = 6;
  for (let r = 60; r < 240; r += 26) {
    ctx.beginPath();
    ctx.arc(n / 2, n / 2, r, 0, 7);
    if (i % 2) ctx.stroke();
  }
}
export class Crate {
  constructor(calm, play) {
    this.calm = calm;
    this.play = play;
    this.t = 1;
    this.since = 0;
    this.apps = apps.list.slice(0, EDITIONS);
    this.now = Math.max(0, this.apps.indexOf(apps.app));
    this.held = new Float32Array(SLOTS);
    this.start = new Float32Array(SLOTS);
    if (apps.app) this.held[this.now] = 1;
    this.values = { uSlot: Object.assign(new Float32Array(4 * SLOTS), { n: 4 }), uPictures: 8 };
  }
  atlas() {
    const { c, ctx } = paper(CELL * 4, CELL * 2);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate((i % 4) * CELL, i < 4 ? CELL : 0);
      ctx.beginPath();
      ctx.rect(0, 0, CELL, CELL);
      ctx.clip();
      if (this.apps[i]) sleeve(ctx, this.apps[i], i);
      else brown(ctx, i);
      ctx.restore();
    }
    return c;
  }
  // Six printed faces fit in the sheet. A growing catalogue can
  // reprint a single square instead of enlarging the texture.
  go(app, refresh) {
    let to = this.apps.indexOf(app);
    if (to < 0) {
      to = 0;
      while (to === this.now) to++;
      for (let i = to + 1; i < this.apps.length; i++)
        if (i !== this.now && this.held[i] <= this.held[to]) to = i;
      this.apps[to] = app;
      if (refresh) {
        const { ctx, c } = paper(CELL, CELL);
        sleeve(ctx, app);
        refresh(c, (to % 4) * CELL, Math.floor(to / 4) * CELL);
        c.width = c.height = 1;
      }
    }
    // Pick up all returning jackets exactly where they were when
    // a fast second tap changed the order.
    this.start.set(this.held);
    this.now = to;
    this.t = this.calm ? 1 : 0;
    this.since = performance.now();
    this.step(0);
    this.play('flick');
    if (this.calm) return;
    this.play('flick', { wait: 0.42 });
    this.play('drop', { wait: 0.95, gain: 0.48, pitch: 1.3 });
  }
  get moving() {
    return this.t < 1;
  }
  step(dt) {
    this.t = min(1, Math.max(this.t + dt / MOVE, (performance.now() - this.since) / (1000 * MOVE)));
    for (let i = 0; i < this.apps.length; i++)
      this.held[i] =
        i === this.now
          ? mix(this.start[i], 1, ease(0.16, 1, this.t))
          : this.start[i] * (1 - ease(0, 0.72, this.t));
  }
  uniforms() {
    const out = this.values.uSlot;
    for (let i = 0; i < SLOTS; i++) {
      const k = this.held[i],
        up = clamp(k * 2.4),
        over = ease(0.28, 0.75, k),
        down = ease(0.62, 1, k);
      out[i * 4] = mix(-46 + i * 13.5, -112, over);
      out[i * 4 + 1] = mix(ease(0, 1, up) * 128, -8, down);
      out[i * 4 + 2] = mix(-0.17 - i * 0.004, -0.3, over);
      out[i * 4 + 3] = i < this.apps.length ? i : 6 + (i % 2);
    }
    return this.values;
  }
}
