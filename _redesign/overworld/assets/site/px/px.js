/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A picture made of whole pixels. Everything in this design is drawn into one of these, so nothing can sit between two pixels.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => {
    const k = clamp((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  },
  TAU = Math.PI * 2;
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// colours have five bits a channel, as they had on those machines
const five = (v) => {
  const k = clamp(Math.round((v / 255) * 31), 0, 31);
  return (k << 3) | (k >> 2);
};
export const pack = (r, g, b) => ((255 << 24) | (five(b) << 16) | (five(g) << 8) | five(r)) >>> 0;
export const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return pack(n >> 16, (n >> 8) & 255, n & 255);
};
export const parts = (c) => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
export const ramp = (s) => s.split(' ').map((h) => hex('#' + h));
export const blend = (a, b, k) => {
  const p = parts(a),
    q = parts(b);
  return pack(mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k));
};

export class Px {
  constructor(w, h) {
    this.w = w | 0;
    this.h = h | 0;
    this.d = new Uint32Array(this.w * this.h);
  }
  set(x, y, c) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    return this;
  }
  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0;
  }
  rect(x, y, w, h, c) {
    const x1 = Math.min(this.w, x + w),
      y1 = Math.min(this.h, y + h);
    x = Math.max(0, x);
    if (x1 > x) for (let j = Math.max(0, y); j < y1; j++) this.d.fill(c, j * this.w + x, j * this.w + x1);
    return this;
  }
  row(y, c) {
    if (y >= 0 && y < this.h) this.d.fill(c, y * this.w, (y + 1) * this.w);
    return this;
  }
  clear() {
    this.d.fill(0);
    return this;
  }
  // draw another picture on this one. swap: a Map from colour to colour. half: mixes with what is there, as those machines could
  blit(
    s,
    x,
    y,
    { flip = false, upside = false, swap = null, half = false, x0 = 0, y0 = 0, w = s.w, h = s.h } = {},
  ) {
    x = Math.round(x);
    y = Math.round(y);
    const D = this.d,
      S = s.d,
      i0 = Math.max(0, -x),
      i1 = Math.min(w, this.w - x),
      j1 = Math.min(h, this.h - y);
    for (let j = Math.max(0, -y); j < j1; j++) {
      const sy = (y0 + (upside ? h - 1 - j : j)) * s.w + x0;
      let o = (y + j) * this.w + x + i0;
      for (let i = i0; i < i1; i++, o++) {
        let c = S[sy + (flip ? w - 1 - i : i)];
        if (!c) continue;
        if (swap) c = swap.get(c) ?? c;
        D[o] = half ? (((D[o] & 0xfefefe) >>> 1) + ((c & 0xfefefe) >>> 1) + 0xff000000) >>> 0 : c;
      }
    }
    return this;
  }
  // a line round everything drawn so far, one pixel wide, outside it. pick(colour) says which line goes with which colour
  outline(pick, { diagonal = false, under = true } = {}) {
    const { w, h } = this,
      S = this.d.slice();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const o = y * w + x;
        if (S[o]) continue;
        let c = 0;
        if (y + 1 < h && S[o + w]) c = S[o + w];
        else if (x > 0 && S[o - 1]) c = S[o - 1];
        else if (x + 1 < w && S[o + 1]) c = S[o + 1];
        else if (under && y > 0 && S[o - w]) c = S[o - w];
        if (!c && diagonal)
          c =
            (x > 0 && y > 0 && S[o - w - 1]) ||
            (x + 1 < w && y > 0 && S[o - w + 1]) ||
            (x > 0 && y + 1 < h && S[o + w - 1]) ||
            (x + 1 < w && y + 1 < h && S[o + w + 1]) ||
            0;
        if (c) this.d[o] = typeof pick === 'function' ? pick(c) : pick;
      }
    return this;
  }
  // a ball: a filled ellipse shaded in steps, lit from the upper left. ramp goes from dark to light
  ball(cx, cy, rx, ry, C, { lx = -0.45, ly = -0.62, bands = null } = {}) {
    const n = C.length;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx,
          v = (y + 0.5 - cy) / ry,
          q = u * u + v * v;
        if (q >= 1) continue;
        const z = Math.sqrt(1 - q),
          l = (u * lx + v * ly + z * 0.64) / Math.hypot(lx, ly, 0.64),
          k = bands ? bands.findIndex((b) => l < b) : clamp(Math.floor((l * 0.62 + 0.4) * n), 0, n - 1);
        this.set(x, y, C[k < 0 ? n - 1 : k]);
      }
    return this;
  }
  disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx,
          v = (y + 0.5 - cy) / ry;
        if (u * u + v * v < 1) this.set(x, y, c);
      }
    return this;
  }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0),
      dy = -Math.abs(y1 - y0),
      sx = x0 < x1 ? 1 : -1,
      sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const q = 2 * e;
      if (q >= dy) {
        e += dy;
        x0 += sx;
      }
      if (q <= dx) {
        e += dx;
        y0 += sy;
      }
    }
    return this;
  }
}
// a picture written down as text: one letter for each pixel, `key` says which colour a letter is
export const sprite = (text, key) => {
  const L = text.replace(/^\n|\n\s*$/g, '').split('\n'),
    p = new Px(Math.max(...L.map((l) => l.length)), L.length);
  L.forEach((l, y) =>
    [...l].forEach((c, x) => {
      if (key[c]) p.set(x, y, key[c]);
    }),
  );
  return p;
};
