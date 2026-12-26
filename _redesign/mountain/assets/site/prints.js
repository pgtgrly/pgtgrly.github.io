/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's cloth: a picture of one app, printed on it with a block. To show the next app the cloth is folded over, and there it is.
import { apps } from './apps.js';
import { smooth } from './gl.js';
import { draw as mark } from './marks.js';

const SIZE = 512;
const LONG = 1.15; // seconds one fold takes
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
  constructor() {
    this.canvas = Object.assign(document.createElement('canvas'), { width: SIZE * 2, height: SIZE });
    this.ctx = this.canvas.getContext('2d');
    this.app = apps.app;
    this.under = null; // the app whose cloth lies under this one
    this.t = 0;
    this.fold = [1, 0, 0, 0];
    this.fresh = true;
    this.told = () => {};
    apps.on(({ app, d }) => {
      if (this.under) this.app = this.under; // somebody is in a hurry: that one is already folded away
      this.under = app;
      this.d = d;
      this.t = 0;
      this.fresh = true;
      this.told(d);
      return new Promise((done) => setTimeout(done, 260));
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
    const [x, y] = [this.d > 0 ? -0.86 : 0.86, 0.51];
    this.fold = [x, y, smooth(0, 1, k * 0.96 + 0.02), 1 - smooth(0.72, 1, k)];
  }
  draw() {
    if (!this.fresh) return false;
    this.fresh = false;
    this.print(0, this.app);
    this.print(1, this.under ?? this.app);
    return true;
  }
  print(side, app) {
    if (!app) return;
    const { ctx } = this;
    const n = Math.max(0, apps.list.indexOf(app));
    const [ground, ink, border] = BATHS[n % BATHS.length];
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
    // the picture in the middle, and small ones on either side
    ctx.fillStyle = ink;
    mark(ctx, app, W / 2, S / 2, 300);
    ctx.globalAlpha = 0.8;
    for (const s of [-1, 1]) for (const y of [0.31, 0.69]) mark(ctx, app, W / 2 + s * W * 0.33, S * y, 82);
    ctx.globalAlpha = 1;
    // the block does not take the dye evenly
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = ground;
    for (let i = 0; i < 900; i++) {
      const [x, y] = [((i * 0.7548776) % 1) * W, ((i * 0.5698403) % 1) * S];
      ctx.globalAlpha = 0.1 + ((i * 0.37) % 1) * 0.28;
      ctx.beginPath();
      ctx.arc(x, y, 1 + ((i * 0.618) % 1) * 3.4, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }
}
