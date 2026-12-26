/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The air round the cloth: a small sheet of springs that gives when something touches it, and loose things that float about.
import { clamp, rng, TAU } from './kit/shape.js';

const GX = 72,
  GY = 48,
  STIFF = 900,
  MOST = 170; // loose things at once

export class Air {
  constructor(w) {
    this.w = w;
    this.r = rng(5);
    this.high = new Float32Array(GX * GY);
    this.speed = new Float32Array(GX * GY);
    this.out = new Float32Array(GX * GY * 4);
    this.sheet = w.card.texture(w.gl.LINEAR);
    this.at = 0; // how far the page had scrolled when the springs were last moved along
    this.wind = 0;
    this.bits = [];
  }
  // a push at x, y on the screen, as wide as `rad`
  push(x, y, rad, force) {
    const { W, H } = this.w,
      cx = (x / W) * (GX - 1),
      cy = (y / H) * (GY - 1),
      rx = (rad / W) * GX,
      ry = (rad / H) * GY;
    for (let j = Math.max(1, (cy - ry * 2) | 0); j < Math.min(GY - 1, cy + ry * 2 + 1); j++)
      for (let i = Math.max(1, (cx - rx * 2) | 0); i < Math.min(GX - 1, cx + rx * 2 + 1); i++) {
        const a = (i - cx) / rx,
          b = (j - cy) / ry;
        this.speed[j * GX + i] += force * Math.exp(-(a * a + b * b));
      }
  }
  // the page scrolls, so the waves scroll with it
  #along() {
    const { Y, H } = this.w,
      d = Math.round(((Y - this.at) / H) * (GY - 1));
    if (!d) return;
    this.at += (d * H) / (GY - 1);
    for (const a of [this.high, this.speed]) {
      if (Math.abs(d) >= GY) {
        a.fill(0);
        continue;
      }
      a.copyWithin(d > 0 ? 0 : -d * GX, d > 0 ? d * GX : 0, d > 0 ? GY * GX : (GY + d) * GX);
      if (d > 0) a.fill(0, (GY - d) * GX);
      else a.fill(0, 0, -d * GX);
      // the edges are held fast, so nothing may be left standing there
      a.fill(0, 0, GX);
      a.fill(0, (GY - 1) * GX);
    }
  }
  waves(dt) {
    const { high, speed, out } = this,
      { gl } = this.w,
      n = 2,
      h = Math.min(dt, 0.034) / n;
    this.#along();
    for (let s = 0; s < n; s++) {
      for (let j = 1; j < GY - 1; j++)
        for (let i = 1; i < GX - 1; i++) {
          const o = j * GX + i,
            pull = high[o - 1] + high[o + 1] + high[o - GX] + high[o + GX] - 4 * high[o];
          speed[o] = (speed[o] + (pull * STIFF - high[o] * 14) * h) * (1 - 1.9 * h);
        }
      for (let o = 0; o < high.length; o++) high[o] = clamp(high[o] + speed[o] * h, -3, 3);
    }
    for (let j = 0; j < GY; j++)
      for (let i = 0; i < GX; i++) {
        const o = j * GX + i;
        out[o * 4] = high[o];
        out[o * 4 + 1] = (high[i < GX - 1 ? o + 1 : o] - high[i ? o - 1 : o]) * 0.9;
        out[o * 4 + 2] = (high[j < GY - 1 ? o + GX : o] - high[j ? o - GX : o]) * 0.9;
      }
    gl.bindTexture(gl.TEXTURE_2D, this.sheet);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GX, GY, 0, gl.RGBA, gl.FLOAT, out);
  }
  // lint, a cut thread or a spark (`hot`): x, y on the screen, how fast, how long, its colour, how many seconds
  bit(x, y, vx, vy, len, c, life, hot = 0) {
    if (this.bits.length >= MOST) return;
    this.bits.push({
      x,
      y,
      vx,
      vy,
      len,
      c,
      life,
      age: 0,
      turn: this.r() * TAU,
      spin: (this.r() - 0.5) * 5,
      hot,
    });
  }
  // many at once, away from one place
  burst(x, y, n, colours) {
    const { r } = this;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        v = 90 + r() * 420,
        [u, s] = [Math.cos(a), Math.sin(a)];
      this.bit(
        x + u * 30,
        y + s * 30,
        u * v,
        s * v - 60,
        6 + r() * 26,
        colours[Math.floor(r() * colours.length)],
        1.4 + r() * 1.6,
      );
    }
  }
  drift(dt) {
    const { r, bits } = this,
      { W, H, t } = this.w;
    if (r() < dt * 0.55) this.push(r() * W, r() * H, 170, (r() - 0.5) * 16);
    this.wind = Math.max(0, this.wind - dt * 0.5);
    this.waves(dt);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.age += dt;
      if (b.age > b.life) {
        bits.splice(i, 1);
        continue;
      }
      const d = Math.exp(-dt * (b.hot ? 1.5 : 2.4));
      b.vx = b.vx * d + Math.sin(t * 2 + i) * 14 * dt;
      b.vy = b.vy * d + (b.hot ? 260 : 70) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
    }
    if (bits.length < 14)
      this.bit(
        r() * W,
        r() * H * 0.8,
        (r() - 0.5) * 10,
        -4 - r() * 8,
        1.5 + r() * 2.5,
        [0.62, 0.55, 0.44],
        6 + r() * 6,
      );
  }
}
