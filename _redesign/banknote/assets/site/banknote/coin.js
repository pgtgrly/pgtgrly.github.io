/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Any other app's picture, struck as a medal and engraved the way medals were on old notes: ruled lines that climb over the
// relief. The numbering machine spits it out, it turns to the next picture, and it goes back in when the letters return.
import { gl, clamp, mix, picture } from './gl.js';
import { field } from './cut.js';
import { draw } from '../marks.js';
import { arc } from './rig.js';
import { say } from './sound.js';

const N = 192;
const pictures = new Map();
const relief = (app, visible) => {
  if (!pictures.has(app)) {
    if (pictures.size >= 5) {
      for (const [key, map] of pictures) {
        if (map === visible) continue;
        gl.deleteTexture(map);
        pictures.delete(key);
        break;
      }
    }
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    draw(g, app, N / 2, N / 2, N * 0.84);
    const f = field(c, N);
    c.width = c.height = 0;
    pictures.set(app, picture(f.d, { w: N, h: N, half: true }));
  }
  const tex = pictures.get(app);
  pictures.delete(app);
  pictures.set(app, tex);
  return tex;
};
const FLIP = 0.51;

export class Coin {
  constructor(side, plan, machine) {
    Object.assign(this, {
      side,
      machine,
      die: plan.mark,
      R: plan.mark[2] * 0.86,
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
      this.next = relief(app, this.tex);
      this.style = { attract: 1, orbit: 2, pour: 3 }[app.motion] ?? 0;
      this.patina = 1;
      if (this.out < 0.05 || still) this.tex = this.next;
      this.t = 0;
      this.rang = false;
    } else {
      if (this.out > 0 && !still) say.air();
      this.out = 0;
      this.tex = this.next = null;
    }
    if (still) {
      this.out = this.want;
      this.t = 9;
      this.rang = true;
    }
  }
  near(x, y) {
    return this.out > 0.9 && Math.hypot(x - this.x, y - this.y) < this.R;
  }
  flip(still = false) {
    this.patina *= -1;
    this.t = still ? 9 : 0;
    this.rang = still;
    say.coin();
  }
  step(t, dt, hand) {
    const { machine: m, R } = this;
    this.out = clamp(
      this.out + Math.sign(this.want - this.out) * Math.min(dt / 0.29, Math.abs(this.want - this.out)),
    );
    this.t += dt;
    if (!this.out) return;
    const k = this.out * this.out * (3 - 2 * this.out);
    const [mx, my] = this.die;
    this.size = mix(0.46, 1, k);
    this.x = mix(m.x, mx, k) + (this.style === 2 ? arc(k) * R * 0.36 : 0);
    this.y = mix(m.roof - R * 0.12, my, k) + arc(k) * R * 0.26;
    this.clip = this.out < 0.4 ? m.roof : -9e3;
    // One turn, an impression in a fresh colour, then the die settles.
    const u = clamp(this.t / FLIP);
    const turn = (1 - (1 - u) ** 2.35) * Math.PI * 2;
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
      turn + 0.26 * Math.exp(-late * 6) * Math.sin(late * 16) + this.lean + Math.sin(t * 0.95) * 0.13;
    this.phase = t * 2.8;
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
      uStrike: [this.phase, this.style, this.patina],
      uClip: this.clip,
      uThick: r * 0.16,
      uMark: this.tex,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
