/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The box of singles beside the deck: one sleeve for each of the studio's apps, drawn from the app's own mark in three lines, like everything on this record. The one being shown stands against the box; to change it goes back in, and the next one is lifted out.
import { apps } from './apps.js';
import { loops } from './marks.js';
import { paper } from './bake.js';
import { pieces } from './letters.js';
import { clamp, ease, mix } from './ride.js';
import { SLOTS } from './look/crate.js';

const { max, min } = Math;
const CELL = 512,
  // paper, first ink, second ink: they go round, whoever comes
  INKS = [
    ['#a92411', '#ffd9a0', '#1d0d08'],
    ['#16314e', '#ffc56b', '#e8562a'],
    ['#d9912b', '#2a120a', '#f8ebd6'],
    ['#e9d8b8', '#b0290f', '#17324a'],
    ['#1f4a43', '#ffd28a', '#f2684a'],
    ['#44182a', '#ff9d6b', '#f8ebd6'],
  ],
  PLAIN = ['#8d6a45', '#6f5031', '#5b4129'];
const MOVE = 1.15; // seconds

// a line of words in the record's own letters. Says how far it goes down
function write(ctx, text, { x, y, wide, high }) {
  const word = pieces(text, 0.21),
    k = min(high, wide / max(word.wide, 0.1));
  ctx.lineWidth = k * 0.13;
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of word.list) {
    ctx.moveTo(x + x0 * k, y - y0 * k);
    ctx.lineTo(x + x1 * k, y - y1 * k);
  }
  ctx.stroke();
}
function sleeve(ctx, app, i) {
  const [ground, ink, second] = INKS[i % INKS.length],
    n = CELL,
    size = n * 0.56,
    path = new Path2D();
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, n, n);
  for (const loop of loops(app)) {
    loop.forEach(([x, y], k) => path[k ? 'lineTo' : 'moveTo'](n / 2 + x * size, n * 0.56 - y * size));
    path.closePath();
  }
  // rings that run out over the edge, each a little thinner: the mark as if it had been dropped into water
  ctx.save();
  ctx.globalAlpha = 0.9;
  for (let k = 7; k > 0; k--) {
    ctx.strokeStyle = k % 2 ? ground : second;
    ctx.lineWidth = 34 + k * 40 + (k % 2 ? 0 : 7 - k * 0.5);
    ctx.stroke(path);
  }
  ctx.restore();
  ctx.fillStyle = ink;
  ctx.fill(path, 'evenodd');
  for (const [w, c] of [
    [58, ink],
    [42, ground],
    [28, ink],
    [13, ground],
  ]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke(path);
  }
  ctx.fillStyle = ink;
  ctx.fill(path, 'evenodd');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, n, n * 0.165);
  ctx.strokeStyle = ink;
  write(ctx, app.name, { x: n * 0.07, y: n * 0.128, wide: n * 0.86, high: n * 0.078 });
}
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
    Object.assign(this, { calm, play, was: 0, now: 0, t: 1 });
    this.apps = apps.list.slice(0, 6);
    // which picture each sleeve in the box has: the apps first, brown ones after them
    this.pictures = Array.from({ length: SLOTS }, (_, i) => (i < this.apps.length ? i : 6 + (i % 2)));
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
  // puts one back and lifts the next one out. The words change when it is on its way
  go(to) {
    this.was = this.now;
    this.now = to;
    this.t = this.calm ? 1 : 0;
    this.play('flick');
    this.play('flick', { wait: 0.42 });
    this.play('drop', { wait: 0.95, gain: 0.5, pitch: 1.3 });
  }
  get moving() {
    return this.t < 1;
  }
  step(dt) {
    this.t = min(1, this.t + dt / MOVE);
  }
  uniforms() {
    const out = [];
    for (let i = 0; i < SLOTS; i++) {
      const home = [-46 + i * 13.5, 0, -0.17 - i * 0.004],
        app = i < this.apps.length,
        k = !app
          ? 0
          : i === this.now
            ? ease(0.28, 1, this.t)
            : i === this.was
              ? 1 - ease(0, 0.72, this.t)
              : 0,
        // up out of the box, forward over its edge, down in front of it
        up = clamp(k * 2.4),
        over = ease(0.28, 0.75, k),
        down = ease(0.62, 1, k);
      out.push(
        mix(home[0], -112, over),
        mix(ease(0, 1, up) * 128, -8, down),
        mix(home[2], -0.3, over),
        this.pictures[i],
      );
    }
    return { uSlot: Object.assign(out, { n: 4 }), uPictures: 8 };
  }
}
