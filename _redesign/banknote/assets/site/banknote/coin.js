/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Any other app's picture, struck as a medal and engraved the way medals were on old notes: ruled lines that climb over the
// relief. The numbering machine spits it out, it turns to the next picture, and it goes back in when the letters return.
import { gl, clamp, mix, picture } from './gl.js';
import { field } from './cut.js';
import { draw } from '../marks.js';
import { arc } from './rig.js';
import { say } from './sound.js';

const N = 256;
const pictures = new Map();
const relief = (app) => {
  if (!pictures.has(app.slug)) {
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    draw(g, app, N / 2, N / 2, N * 0.84);
    const f = field(c, N);
    pictures.set(app.slug, picture(f.d, { w: N, h: N, half: true }));
  }
  return pictures.get(app.slug);
};
const FLIP = 1.25;

export class Coin {
  constructor(side, plan, machine) {
    Object.assign(this, {
      side,
      machine,
      R: plan.coin,
      out: 0,
      want: 0,
      t: 9,
      next: null,
      tex: null,
      lean: 0,
    });
  }
  // null: back into the machine
  show(app, still) {
    this.want = app ? 1 : 0;
    if (app) {
      this.next = relief(app);
      if (this.out < 0.05 || still) this.tex = this.next;
      this.t = 0;
      this.rang = false;
    } else if (this.out > 0) say.air();
    if (still) {
      this.out = this.want;
      this.t = 9;
    }
  }
  near(x, y) {
    return this.out > 0.9 && Math.hypot(x - this.x, y - this.y) < this.R;
  }
  flip() {
    this.t = 0;
    this.rang = false;
    say.coin();
  }
  step(t, dt, hand) {
    const { machine: m, R } = this;
    this.out = clamp(
      this.out + Math.sign(this.want - this.out) * Math.min(dt / 0.9, Math.abs(this.want - this.out)),
    );
    this.t += dt;
    if (!this.out) return;
    const k = this.out * this.out * (3 - 2 * this.out);
    this.size = mix(0.24, 1, k);
    this.x = m.x;
    this.y = mix(m.roof - R * 0.25, m.y + m.a * 0.2, k) + arc(this.out) * R * 1.35;
    this.clip = this.out < 0.4 ? m.roof : -9e3;
    // two and a half turns that run out, then a wobble
    const u = clamp(this.t / FLIP);
    const turn = (1 - (1 - u) ** 2.4) * Math.PI * 4;
    if (turn > Math.PI / 2) this.tex = this.next;
    if (u >= 1 && !this.rang && this.out === 1) {
      this.rang = true;
      say.coin();
      this.landed?.();
    }
    const late = Math.max(0, this.t - FLIP);
    this.lean = mix(
      this.lean,
      clamp(((hand.x ?? this.x) - this.x) / 900, -0.45, 0.45),
      1 - Math.exp(-dt * 5),
    );
    this.turn =
      turn + 0.34 * Math.exp(-late * 2.2) * Math.sin(late * 11) + this.lean + Math.sin(t * 0.7) * 0.07;
  }
  draw(R, common) {
    if (!this.out || !this.tex) return;
    const r = this.R * this.size;
    const box = r * 1.12;
    this.side.cx.cut.medal.use(common, {
      uR: R,
      uBox: [this.x, this.y, box, box],
      uRad: r,
      uTurn: this.turn,
      uClip: this.clip,
      uThick: r * 0.16,
      uMark: this.tex,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
