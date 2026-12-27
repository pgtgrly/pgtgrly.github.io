/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same painting with no graphics card: every mark is laid on pixel by pixel, once, as it looks when it is finished.
// It takes the place of panel.js (same names, same marks), only slower, so nothing moves in it.
import { KIND } from './brush.js';
import { clamp, smooth } from '../kit/shape.js';

const BLUE = new Uint32Array(new Uint8Array([24, 40, 92, 255]).buffer)[0];
const N = 256; // the side of the table of grain
const [GOLD_LOW, GOLD_HIGH] = [
  [176, 112, 30],
  [250, 206, 96],
];
const CLOTH = [243, 233, 212];
const LEAST = 0.62; // no line is thinner than this many pixels: it gets paler instead

export class Plain {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    if (!this.g) {
      // something else has been begun on it
      this.canvas = canvas.cloneNode();
      canvas.replaceWith(this.canvas);
      this.g = this.canvas.getContext('2d');
    }
    let seed = 7;
    this.grain = Float32Array.from(
      { length: N * N },
      () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    );
    Object.assign(this, {
      sheets: [],
      cam: { x: 0, y: 0, w: 8, h: 5 },
      at: 0,
      words: [],
      soft: 40,
      light: [0, 0, 1],
      lean: [0, 0],
    });
  }
  empty() {
    this.sheets = [];
  }
  sheet(brush, { frame = [0, 0, 1, 0], live = false, order = 0, span = null } = {}) {
    const s = { brush, frame, live, order, span, flip: 1, show: true };
    this.sheets.push(s);
    this.sheets.sort((a, b) => a.order - b.order);
    return s;
  }
  send() {}
  set() {}
  size(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
  }
  // words: boxes in the window, in pixels of the page. w: how wide the window is
  keep(words, w, h, soft) {
    const k = this.canvas.width / w;
    this.words = words.map((b) => b.map((v) => v * k));
    this.soft = soft * k;
  }
  // what the window shows (cam), `at` pixels from the top of the canvas
  draw() {
    const W = this.canvas.width;
    const { cam, words, soft } = this;
    const k = W / (2 * cam.w);
    const H = Math.round(2 * cam.h * k);
    const image = this.g.createImageData(W, H);
    const out = image.data;
    new Uint32Array(out.buffer).fill(BLUE);
    for (const s of this.sheets) {
      if (!s.show || (s.span && (s.span[0] > cam.y + cam.h || s.span[1] < cam.y - cam.h))) continue;
      this.#lay(s, out, W, H, k, W / 2 - cam.x * k, (cam.h - cam.y) * k);
    }
    // the cloth round the words was left bare
    for (const [x0, y0, x1, y1] of words) {
      for (let y = Math.max(0, Math.floor(y0 - soft)); y < Math.min(H, y1 + soft); y++)
        for (let x = Math.max(0, Math.floor(x0 - soft)); x < Math.min(W, x1 + soft); x++) {
          let a = 1;
          if (x < x0 || x > x1 || y < y0 || y > y1) {
            const dx = Math.max(x0 - x, x - x1, 0),
              dy = Math.max(y0 - y, y - y1, 0);
            if (dx * dx + dy * dy > 0.28 * soft * soft) continue;
            const d = Math.sqrt(dx * dx + dy * dy) / soft;
            const n =
              0.25 * Math.sin(x * 0.045 + 2 * Math.sin(y * 0.031)) +
              0.25 * Math.sin(y * 0.06 + 2 * Math.sin(x * 0.023));
            a = 1 - smooth(0.3, 0.37, d + n * 0.3);
          }
          if (a <= 0) continue;
          const o = (y * W + x) * 4;
          const g = 0.975 + 0.04 * this.grain[((y & 255) << 8) | (x & 255)];
          for (let c = 0; c < 3; c++) out[o + c] += (CLOTH[c] * g - out[o + c]) * a;
        }
    }
    this.g.putImageData(image, 0, this.at);
  }
  #lay({ brush: B, frame, flip }, out, W, H, k, ox, oy) {
    const [fx, fy, size, turn] = frame;
    const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
    const { f, s, us, bytes } = B;
    if (!this.xy || this.xy.X.length < B.nv) {
      this.xy = { X: new Float32Array(B.nv), Y: new Float32Array(B.nv), wide: new Float32Array(B.nv) };
    }
    const { X, Y, wide } = this.xy;
    for (let i = 0; i < B.nv; i++) {
      const o = i * 11;
      const kind = bytes[o * 4 + 23];
      let w = f[o + 7];
      wide[i] = w * size * k;
      if (kind === KIND.ink || kind === KIND.gold) w = Math.max(w, w > 1e-5 ? LEAST / k / size : 0);
      const across = s[o * 2 + 13] / 32767;
      const x = (f[o] + (s[o * 2 + 8] / 32767) * 2 * w * across) * size * flip;
      const y = (f[o + 1] + (s[o * 2 + 9] / 32767) * 2 * w * across) * size;
      X[i] = (x * cs - y * sn + fx) * k + ox;
      Y[i] = (x * sn + y * cs + fy) * k + oy;
    }
    const mark = (i) => us[i * 22 + 19];
    const one = (a, b, c) => this.#triangle(out, W, H, X, Y, wide, f, s, bytes, a, b, c, k);
    // what is flat and what is line, in the order in which they were painted
    let [p, q] = [0, 0];
    while (p < B.ns || q < B.ni) {
      if (q >= B.ni || (p < B.ns && mark(B.solid[p]) <= mark(B.index[q]))) {
        one(B.solid[p], B.solid[p + 1], B.solid[p + 2]);
        p += 3;
      } else {
        one(B.index[q], B.index[q + 1], B.index[q + 2]);
        q += 3;
      }
    }
  }
  #triangle(out, W, H, X, Y, wide, f, s, bytes, a, b, c, k) {
    const x0 = X[a],
      y0 = Y[a],
      x1 = X[b],
      y1 = Y[b],
      x2 = X[c],
      y2 = Y[c];
    const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5));
    const foot = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - 0.5));
    const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5));
    const right = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - 0.5));
    if (top > foot || left > right) return;
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(area) < 1e-6) return;
    const kind = bytes[a * 44 + 23];
    const solid = kind === KIND.flat || kind === KIND.leaf || kind === KIND.water || kind === KIND.silk;
    const A = a * 44 + 20,
      B = b * 44 + 20,
      C = c * 44 + 20;
    const ra = bytes[A],
      ga = bytes[A + 1],
      ba = bytes[A + 2];
    const rb = bytes[B],
      gb = bytes[B + 1],
      bb = bytes[B + 2];
    const rc = bytes[C],
      gc = bytes[C + 1],
      bc = bytes[C + 2];
    const ua = s[a * 22 + 13] / 32767,
      ub = s[b * 22 + 13] / 32767,
      uc = s[c * 22 + 13] / 32767;
    const sa = f[a * 11 + 8],
      sb = f[b * 11 + 8],
      sc = f[c * 11 + 8];
    const { grain } = this;
    for (let y = top; y <= foot; y++)
      for (let x = left; x <= right; x++) {
        const px = x + 0.5,
          py = y + 0.5;
        const v = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area;
        const w = ((x0 - px) * (y1 - py) - (x1 - px) * (y0 - py)) / area;
        const u = 1 - v - w;
        if (u < -1e-5 || v < -1e-5 || w < -1e-5) continue;
        const o = (y * W + x) * 4;
        const n = grain[((y & 255) << 8) | (x & 255)];
        let r = ra * u + rb * v + rc * w,
          g = ga * u + gb * v + gc * w,
          l = ba * u + bb * v + bc * w;
        let much = 1;
        const across = Math.abs(ua * u + ub * v + uc * w);
        if (solid) {
          let m = 0.955 + 0.045 * n + 0.045 * grain[((y >> 1) & 255) << 8];
          if (kind === KIND.leaf) {
            const h = 0.35 + 0.3 * n;
            r = GOLD_LOW[0] + (GOLD_HIGH[0] - GOLD_LOW[0]) * h;
            g = GOLD_LOW[1] + (GOLD_HIGH[1] - GOLD_LOW[1]) * h;
            l = GOLD_LOW[2] + (GOLD_HIGH[2] - GOLD_LOW[2]) * h;
            m = 1;
          } else if (kind === KIND.water) {
            const e = (((ua * u + ub * v + uc * w) * (wide[a] + wide[b])) / 2 / k + 9) / 0.085;
            const t = Math.abs((e % 1) - 0.5) * 2;
            if (t < 0.3) [r, g, l] = [r * 0.55, g * 0.62, l * 0.8];
            else if (across > 0.86) [r, g, l] = [250, 247, 240];
          }
          r *= m;
          g *= m;
          l *= m;
        } else {
          const strong = sa * u + sb * v + sc * w;
          if (kind === KIND.dots) {
            const d = (1 - across) ** 1.25 * strong;
            much = n < d * 0.92 ? 0.74 + 0.2 * d : d > 0.72 ? smooth(0.72, 1.05, d) : 0;
          } else {
            const half = wide[a] * u + wide[b] * v + wide[c] * w;
            much = clamp((1 - across) * Math.max(half, LEAST) + 0.5) * Math.min(1, half / LEAST) * strong;
            if (kind === KIND.gold) {
              const h = 0.35 + 0.5 * n;
              r = GOLD_LOW[0] + (GOLD_HIGH[0] - GOLD_LOW[0]) * h;
              g = GOLD_LOW[1] + (GOLD_HIGH[1] - GOLD_LOW[1]) * h;
              l = GOLD_LOW[2] + (GOLD_HIGH[2] - GOLD_LOW[2]) * h;
            }
          }
        }
        if (much <= 0) continue;
        out[o] += (r - out[o]) * much;
        out[o + 1] += (g - out[o + 1]) * much;
        out[o + 2] += (l - out[o + 2]) * much;
      }
  }
}
