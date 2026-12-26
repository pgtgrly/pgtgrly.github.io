/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page as one tall sheet of cells, and the ways to lay grains in it: pools, heaps, springs, lines and flowers.
// Each cell is written twice: `st` is what lies there at the start, `home` is what belongs there and grows back.
import { clamp, mix, noise, rng } from '../kit/shape.js';
import { M } from '../look/stuff.js';

export class Grid {
  lamps = [];
  low = {}; // the height of the lake in a chamber, for its reflection
  marks = {}; // where each letter of a word ended up
  constructor(W, H, S, tall) {
    Object.assign(this, { W, H, S, tall, R: rng(20) });
    this.st = new Uint8Array(W * H * 4);
    this.home = new Uint8Array(W * H * 4);
  }
  /* keep: it belongs here, so it comes back. b: how long it has left, or how strong a spring is */
  put(x, y, id, g = -1, a = 0, keep = true, b = 0) {
    x |= 0;
    y |= 0;
    if (x < 2 || y < 2 || x > this.W - 3 || y > this.H - 3) return;
    const n = (x + y * this.W) * 4;
    if (this.st[n] === M.rock && id !== M.spout && id !== M.drain) return;
    if (g < 0) g = (this.R() * 256) | 0;
    this.st[n] = id;
    this.st[n + 1] = g;
    this.st[n + 2] = b;
    this.st[n + 3] = a;
    if (!keep) return;
    this.home[n] = id;
    this.home[n + 1] = g;
    this.home[n + 3] = a;
  }
  at(x, y) {
    return this.st[((x | 0) + (y | 0) * this.W) * 4];
  }
  each(x0, y0, x1, y1, f) {
    for (let y = Math.max(2, y0 | 0); y < Math.min(this.H - 2, y1); y++)
      for (let x = Math.max(2, x0 | 0); x < Math.min(this.W - 2, x1); x++) f(x, y);
  }
  /* the underside of the roof: every cell of rock with air right below it */
  roof(x0, y0, x1, y1, f) {
    this.each(x0, y0, x1, y1, (x, y) => {
      if (this.at(x, y) === M.rock && this.at(x, y + 1) === M.air) f(x, y);
    });
  }
  lamp(x, y, r, colour, strength = 1, flicker = 0) {
    this.lamps.push({ x, y, r, c: colour.map((v) => v * strength), o: flicker });
  }
  pool(x0, x1, y0, y1, id, dye = 0) {
    this.each(x0, y0, x1, y1, (x, y) => {
      if (this.at(x, y) === M.air) this.put(x, y, id, -1, (dye << 1) | ((this.R() * 2) | 0));
    });
  }
  floor(x, y0, y1) {
    let y = y0 | 0;
    while (y < y1 && this.at(x, y) < M.sand) y++;
    return y;
  }
  heap(x, y0, y1, w, h, id, hue) {
    for (let i = -w; i <= w; i++) {
      const X = x + i;
      const f = this.floor(X, y0, y1);
      const t = h * (1 - Math.abs(i) / w) ** 1.15 + noise(X * 0.08, 1, 3) * 2;
      for (let k = 1; k < t; k++)
        if (this.at(X, f - k) === M.air)
          this.put(X, f - k, id, -1, clamp(hue + (t - k) * 1.2 + this.R() * 8, 0, 255), false);
    }
  }
  spout(x, y, id, rate, hue = 0) {
    this.put(x, y, M.spout, id, hue, true, rate);
  }
  /* a wick: a thread that burns at its tip */
  wick(x, y, h) {
    for (let k = 0; k < h; k++)
      for (let i = -1; i < 2; i++) this.put(x + i, y - k, M.spout, M.fire, 0, true, k > h - 2 ? 235 : 12);
  }
  line(pts, w, id) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const l = Math.max(1, Math.hypot(bx - ax, by - ay));
      for (let k = 0; k <= l * 2; k++) {
        const x = mix(ax, bx, k / l / 2);
        const y = mix(ay, by, k / l / 2);
        for (let j = -w; j <= w; j++)
          for (let q = -w; q <= w; q++) if (j * j + q * q <= w * w + 0.5) this.put(x + j, y + q, id);
      }
    }
  }
  /* a round blob of petals */
  bloom(x, y, r, g) {
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) this.put(x + i, y + j, M.petal, g, 0, false);
  }
  stem(x, y, h) {
    const { R } = this;
    const fat = h > 40 ? 2 : 1;
    const g = (R() * 256) | 0;
    let px = x;
    let lean = 0;
    for (let k = 0; k < h; k++) {
      lean += (R() - 0.5) * 0.5 - lean * 0.06;
      px += lean * 0.35;
      const Y = y - k;
      if (this.at(px, Y) >= M.wood) return;
      for (let q = 0; q < fat; q++) this.put(px + q, Y, M.plant, (g + R() * 40) | 0, 0, false);
      if (k > 5 && R() < 0.1) {
        const side = R() < 0.5 ? 1 : -1;
        const n = 3 + R() * 5;
        for (let q = 1; q < n; q++) this.put(px + side * q, Y - q * 0.7, M.plant, (g + 60) & 255, 0, false);
      }
    }
    if (h > 14 && R() < 0.7) this.bloom(px, y - h, (1.6 + R() * 2.4) * Math.max(1, this.S), g);
  }
  meadow(x0, x1, y0, y1, n, low, high) {
    for (let i = 0; i < n; i++) {
      const x = mix(x0, x1, this.R()) | 0;
      const f = this.floor(x, y0, y1);
      if (f < y1 - 1 && this.at(x, f - 2) === M.air) this.stem(x, f - 1, mix(low, high, this.R() ** 1.8));
    }
  }
}
