/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's cloth: a picture of one app, printed on it with a block. To show the next app the cloth is folded over, and there it is.
import { apps } from './apps.js';
import { smooth } from './gl.js';
import { draw as mark } from './marks.js';

const SIZE = document.documentElement.hasAttribute('data-low-power') ? 320 : 512;
const LONG = 0.51; // seconds one fold takes
// ground, print, and a second colour for the border
const BATHS = [
  ['#e8a53a', '#4a0f2c', '#a62a18'],
  ['#25408f', '#f1d9a2', '#e8912f'],
  ['#a3213f', '#f6cf7a', '#1b1040'],
  ['#1f6a63', '#f3dfae', '#e9782a'],
  ['#e07a5a', '#241048', '#7a1430'],
  ['#6a2a74', '#f5c86a', '#e85a3a'],
];

export class Prints {
  constructor(still) {
    this.slots = [];
    this.grain = Array.from({ length: 4 }, () => new Path2D());
    this.canvas = Object.assign(document.createElement('canvas'), { width: SIZE * 2, height: SIZE });
    this.ctx = this.canvas.getContext('2d');
    this.app = apps.app;
    this.under = null; // the app whose cloth lies under this one
    this.t = 0;
    this.fold = [1, 0, 0, 0];
    this.fresh = true;
    this.told = () => {};
    for (let i = 0; i < 900; i++) {
      const x = ((i * 0.7548776) % 1) * SIZE * 1.62,
        y = ((i * 0.5698403) % 1) * SIZE,
        r = 1 + ((i * 0.618) % 1) * 3.4;
      const fleck = this.grain[i % 4];
      fleck.moveTo(x + r, y);
      fleck.arc(x, y, r, 0, Math.PI * 2);
    }
    this.release = apps.onFrame(({ app, d }) => {
      if (still) {
        this.app = app;
        this.under = null;
        this.fresh = true;
        this.told(d);
        return;
      }
      if (this.under) this.app = this.under; // somebody is in a hurry: that one is already folded away
      this.under = app;
      this.d = d;
      this.t = 0;
      this.fresh = true;
      this.told(d);
    });
  }
  on(fn) {
    this.told = fn;
  }
  tick(dt) {
    if (!this.under) return;
    this.t += dt;
    const k = this.t / LONG;
    if (k >= 1) {
      this.app = this.under;
      this.under = null;
      this.fold = [1, 0, 0, 0];
      this.fresh = true;
      return;
    }
    // from the lower corner up and across
    const angle = { pour: 1.36, orbit: 0.77, attract: 0.19 }[this.under.motion] ?? 0.55;
    const [x, y] = [-this.d * Math.cos(angle), Math.sin(angle)];
    this.fold = [x, y, smooth(0, 1, k * 0.96 + 0.02), 1 - smooth(0.72, 1, k)];
  }
  draw() {
    if (!this.fresh) return false;
    this.fresh = false;
    this.print(0, this.app);
    if (this.under) this.print(1, this.under);
    return true;
  }
  print(side, app) {
    if (!app || this.slots[side] === app) return;
    this.slots[side] = app;
    const { ctx } = this;
    const n = Math.max(0, apps.list.indexOf(app));
    const [ground, ink, border] = BATHS[{ attract: 2, orbit: 5, pour: 3 }[app.motion] ?? n % BATHS.length];
    const S = SIZE;
    ctx.save();
    ctx.translate(side * S, 0);
    ctx.beginPath();
    ctx.rect(0, 0, S, S);
    ctx.clip();
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, S, S);
    // the cloth is about one and a half times as wide as it is high, so everything is drawn that much narrower
    const wide = 1 / 1.62;
    ctx.save();
    ctx.scale(wide, 1);
    const W = S / wide;
    const step = W / 13;
    ctx.fillStyle = border;
    for (const [y, up] of [
      [26, 1],
      [S - 26, -1],
    ])
      for (let i = 0; i < 13; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step + 5, y);
        ctx.lineTo((i + 0.5) * step, y + up * 46);
        ctx.lineTo((i + 1) * step - 5, y);
        ctx.fill();
        ctx.beginPath();
        ctx.arc((i + 1) * step, y + up * 40, 7, 0, 7);
        ctx.fill();
      }
    ctx.fillRect(0, 84, W, 6);
    ctx.fillRect(0, S - 90, W, 6);
    // The edges of the centre block take a second impression in a darker dye.
    ctx.fillStyle = border;
    mark(ctx, app, W / 2 + 8, S / 2 + 8, 323);
    // the picture in the middle, and small ones on either side
    ctx.fillStyle = ink;
    mark(ctx, app, W / 2, S / 2, 323);
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    for (const x of [W * 0.25, W * 0.75]) {
      ctx.beginPath();
      ctx.moveTo(x, 98);
      ctx.lineTo(x, S - 98);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 0.8;
    for (const s of [-1, 1]) for (const y of [0.31, 0.69]) mark(ctx, app, W / 2 + s * W * 0.33, S * y, 82);
    ctx.globalAlpha = 1;
    // the block does not take the dye evenly
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = ground;
    this.grain.forEach((p, i) => {
      ctx.globalAlpha = 0.1 + i * 0.08;
      ctx.fill(p);
    });
    ctx.restore();
    ctx.restore();
  }
}
