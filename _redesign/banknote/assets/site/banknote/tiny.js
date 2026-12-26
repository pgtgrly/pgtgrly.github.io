/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The side for the small print, with a snail that draws in its head.
import { M4, mix } from './gl.js';
import * as F from './snail.js';
import { Side } from './side.js';

export class Tiny extends Side {
  constructor(cx, plan, hear, W, H, small) {
    super(cx);
    this.W = W;
    this.H = H;
    const k = (this.k = small ? 0.5 : (H / 760) * 0.92);
    this.live = new F.Snail(k);
    this.live.crawl(0);
    this.put({ mesh: this.mesh(this.live, true), halo: 3 });
    this.body = this.forms.at(-1);
    this.house = this.put({ mesh: this.mesh(F.shell(92 * k)), halo: 3 });
    this.x = -W * 0.4;
  }
  tap(x, y) {
    if (Math.abs(x - this.x) > 150 * this.k || y > -this.H / 2 + 230 * this.k) return false;
    this.hide = 3.4;
    return true;
  }
  step(t, dt) {
    this.hide = Math.max(0, (this.hide || 0) - dt);
    const h = (this.in = mix(
      this.in || 0,
      this.hide > 0 ? 1 : 0,
      1 - Math.exp(-dt * (this.hide > 0 ? 9 : 1.6)),
    ));
    this.x += dt * 5.5 * (1 + 0.6 * Math.sin(t * 3)) * (1 - h);
    if (this.x > this.W * 0.62) this.x = -this.W * 0.62;
    const y = -this.H / 2 + (this.k > 0.6 ? 58 : 38);
    this.body.mesh.put(this.live.crawl(t));
    this.body.m = M4.all(
      M4.move(this.x, y + 12 * this.k, 0),
      M4.size(1 - 0.72 * h, 1 - 0.55 * h, 1 - 0.3 * h),
    );
    this.house.m = M4.all(
      M4.move(this.x - 6 * this.k, y + (76 - 12 * h) * this.k, 14),
      M4.rz(0.03 * Math.sin(t * 3)),
    );
  }
}
