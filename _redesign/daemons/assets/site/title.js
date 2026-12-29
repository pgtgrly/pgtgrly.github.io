/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The picture on the box: the name in battered metal on the lip of a furnace, fire behind it, and everybody coming over the top.
   The fire is the old trick: the bottom row burns, every other cell is the one below it, a little cooler and blown a little sideways. */
import { R, LT } from './pal.js';
import { seeded, vn } from './tex.js';
const { min, max, abs, round, hypot, sin, PI } = Math;
export class Fire {
  // The worker warms the first flame. Hand its pixels and the precise
  // place in its random stream to the picture, ready for the next tick.
  static warm(w, h) {
    const flame = new Fire(w, h);
    flame.step(170);
    return { w, h, d: flame.d, t: flame.t, seed: flame.r.state() };
  }
  static from({ w, h, d, t, seed }) {
    return new Fire(w, h, seed, d, t);
  }
  constructor(w, h, seed = 5, pixels = new Uint8Array(w * h), t = 0) {
    this.w = w;
    this.h = h;
    this.r = seeded(seed, true);
    this.d = pixels;
    this.ramp = Uint8Array.from({ length: 48 }, (_, i) =>
      i < 1
        ? 0
        : i < 9
          ? R.brick + 1 + ((i * 0.6) | 0)
          : i < 30
            ? (R.fire + 3 + (i - 9) * 0.57) | 0
            : i < 42
              ? (R.gold + 9 + (i - 30) * 0.5) | 0
              : LT.cream,
    );
    this.t = t;
  }
  step(n = 1) {
    const { w, h, d, r } = this;
    for (; n--;) {
      this.t++;
      for (let x = 0; x < w; x++)
        d[(h - 1) * w + x] = min(
          47,
          max(0, (30 + 17 * vn(x * 0.045, this.t * 0.05, 99, 999, 3) + r() * 6) | 0),
        );
      // In the first moments the flame cannot yet have reached the top.
      // Skip the empty rows, advancing exactly one wind sample per cell.
      const first = max(0, h - 1 - this.t);
      if (first) r.skip(first * w);
      for (let y = first; y < h - 1; y++)
        for (let x = 0; x < w; x++) {
          const q = r(),
            v = d[(y + 1) * w + x],
            X = x + ((q * 3) | 0) - 1;
          if (X >= 0 && X < w) d[y * w + X] = v - ((q * 1.72) | 0) > 0 ? v - ((r() * 1.9) | 0) : 0;
        }
    }
  }
  paint(px, W, H, y0, over = null) {
    const { w, h, d, ramp } = this;
    for (let y = 0; y < h; y++) {
      const Y = y + y0;
      if (Y < 0 || Y >= H) continue;
      for (let x = 0; x < min(w, W); x++) {
        const c = ramp[d[y * w + x]];
        if (c && (!over || over(x, Y))) px[Y * W + x] = c;
      }
    }
  }
}
/* letters as solids: every stroke a slab, chamfered, chewed at the edges. Strokes in a box one unit high, y down */
const A = {
  P: [0.68, [[0, 1, 0, 0]], [[0, 0, 0.46, 0, 0.68, 0.29, 0.46, 0.57, 0, 0.57]]],
  R: [
    0.7,
    [
      [0, 1, 0, 0],
      [0.3, 0.57, 0.68, 1],
    ],
    [[0, 0, 0.46, 0, 0.68, 0.28, 0.46, 0.56, 0, 0.56]],
  ],
  A: [
    0.76,
    [
      [0, 1, 0.38, 0],
      [0.38, 0, 0.76, 1],
      [0.17, 0.68, 0.59, 0.68],
    ],
    [],
  ],
  N: [
    0.72,
    [
      [0, 1, 0, 0],
      [0, 0, 0.72, 1],
      [0.72, 1, 0.72, 0],
    ],
    [],
  ],
  V: [
    0.76,
    [
      [0, 0, 0.38, 1],
      [0.38, 1, 0.76, 0],
    ],
    [],
  ],
  G: [
    0.72,
    [
      [0.72, 0.5, 0.72, 0.84],
      [0.42, 0.54, 0.72, 0.54],
    ],
    [[0.7, 0.14, 0.5, 0, 0.2, 0, 0, 0.2, 0, 0.8, 0.2, 1, 0.52, 1, 0.72, 0.84]],
  ],
};
const strokes = (c) => {
  const [w, s, runs] = A[c],
    L = [...s];
  for (const p of runs)
    for (let i = 0; i + 3 < p.length; i += 2) L.push([p[i], p[i + 1], p[i + 2], p[i + 3]]);
  return [w, L];
};
/* one word cut from plate steel: h tall, th thick strokes, dp how far its sides run down. Returns a picture and the height of its top edge in every column */
export function plate(word, h, { th = 0.2, gap = 0.13, dp = 14, seed = 1, bend = 0 } = {}) {
  let X = 0;
  const segs = [];
  for (const c of word) {
    const [w, L] = strokes(c);
    L.forEach((q) => segs.push([X + q[0], q[1], X + q[2], q[3]]));
    X += w + th + gap;
  }
  // On a short screen a fixed bevel can swallow a whole stroke.
  // Scale both the tooling marks and the corner rivets to the plate.
  const wear = min(1, h / 56),
    S = h / (1 + th),
    W = Math.ceil((X - gap) * S) + 16,
    H = h + dp + 16 + bend,
    d = new Uint8Array(W * H),
    D = new Float32Array(W * H).fill(9),
    t2 = th / 2,
    r = seeded(seed),
    arch = (x) => bend * (1 - ((2 * x) / W - 1) ** 2);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x - 8) / S - t2,
        v = (y - 8 - bend + arch(x)) / S - t2;
      let m = 9;
      for (const [a, b, c, e] of segs) {
        const px = u - a,
          py = v - b,
          bx = c - a,
          by = e - b,
          k = max(0, min(1, (px * bx + py * by) / (bx * bx + by * by))),
          qx = px - bx * k,
          qy = py - by * k;
        m = min(m, max(abs(qx) * 0.86 + abs(qy) * 0.5, abs(qy) * 0.86 + abs(qx) * 0.5, hypot(qx, qy) * 0.93));
      }
      m = (m - t2) * S;
      m +=
        wear *
        ((vn(x * 0.11, y * 0.11, 99, 99, seed) - 0.5) * 2.6 +
          max(0, vn(x * 0.045, y * 0.045, 40, 40, seed + 4) - 0.72) * 16);
      D[y * W + x] = m;
    }
  const top = new Int16Array(W).fill(H),
    inn = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[y * W + x] < 0,
    scr = [];
  for (let i = 0; i < W * 0.9; i++) scr.push([r() * W, r() * H, r() * PI, 4 + r() * 22, r() < 0.4 ? 1 : -1]);
  // the sides first, going down and away
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (inn(x, y)) continue;
      for (let k = 1; k <= dp; k++)
        if (inn(x, y - k)) {
          const g = 1 - k / dp,
            n = vn(x * 0.3, y * 0.05, 99, 99, 9);
          const q = 1.5 + n * 3 + (inn(x - 1, y - k) ? 0 : 2.4) + g * 1.6;
          d[x * H + y] =
            g < 0.34 ? R.brick + max(3, min(13, (q + 7 - g * 14) | 0)) : R.violet + max(1, min(7, q | 0));
          break;
        }
    }
  const E = max(1.1, 5.4 * wear ** 1.67);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        m = D[i];
      if (m >= 0) continue;
      if (y < top[x]) top[x] = y;
      const gx = (D[i + 1] ?? 9) - (D[i - 1] ?? 9),
        gy = (D[i + W] ?? 9) - (D[i - W] ?? 9),
        n = vn(x * 0.08, y * 0.08, 99, 99, seed + 7),
        f = vn(x * 0.5, y * 0.5, 99, 99, 5),
        v = (y - 8) / h;
      let q,
        // Firelight catches the top row on a narrow plate. This
        // keeps the name distinct from the blue hands over its rim.
        ramp = bend && h < 48 ? 'gold' : 'teal';
      const chip = n + (m > -E - 2 ? 0.1 : 0) + (f - 0.5) * 0.16;
      if (m > -E) {
        q = 9.4 - gy * 3.2 - gx * 1.9;
        if (gy > 0.7) q = 4 + f * 2;
        if (m > -1.1) q -= 3;
      } else {
        q = 14.6 - v * 8.6 + (f - 0.5) * 1.6;
        if (m > -E - 1.2) q -= 3 * wear;
      }
      if (chip > 0.61 + (1 - wear) * 0.25) {
        ramp = chip > 0.69 ? 'rust' : 'steel';
        q = (m > -E ? q : q * 0.8 + 1) + (f - 0.5) * 3 - (chip > 0.69 ? 1 : -1);
      } else if (chip > 0.585 + (1 - wear) * 0.25) {
        ramp = 'bone';
        q = min(15, q + 3);
      }
      d[x * H + y] = R[ramp] + max(1, min(15, round(q + (1 - wear) * 3)));
    }
  for (const [a, b, g, l, s] of scr)
    for (let k = 0; k < l; k++) {
      const x = (a + Math.cos(g * 0.3 - 0.4) * k) | 0,
        y = (b + sin(g * 0.3 - 0.4) * k) | 0;
      if (!inn(x, y) || D[y * W + x] > -E) continue;
      const c = d[x * H + y];
      d[x * H + y] = (c & 240) | max(1, min(15, (c & 15) + s * 2));
    }
  for (const [a, b, c, e] of segs)
    for (const [u, v] of [
      [a, b],
      [c, e],
    ]) {
      const x = ((u + t2) * S + 8) | 0,
        y0 = (v + t2) * S + 8 + bend,
        y = (y0 - arch(x)) | 0;
      for (let i = -3; i <= 3; i++)
        for (let j = -3; j <= 3; j++) {
          const q = hypot(i, j);
          if (q > min(3.2, h * 0.057) || !inn(x + i, y + j)) continue;
          d[(x + i) * H + y + j] =
            R.steel + max(1, min(15, round(q > min(2.4, h * 0.043) ? 3 : 9 - i * 1.6 - j * 2)));
        }
    }
  return { w: W, h: H, ox: W / 2, oy: H, d, top };
}
/* the whole box: folk = [{ img, flip, x, y, back }] from folk.js */
export function box(view, { fire, first, last, folk, glow = 0, lip = 36 }) {
  const { W, H, px } = view;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = vn(x * 0.02, y * 0.03 + 9, 64, 64, 2) * 0.6 + vn(x * 0.06, y * 0.08, 64, 64, 3) * 0.4,
        r = hypot(((x - W / 2) / W) * 1.35, (y - H * 0.62) / H),
        dt = (((x & 1) * 2 + (y & 1) * 3) % 4) / 4 - 0.4,
        g = max(0, 1.12 - r * 1.55) * (n * 0.9 + 0.42) * 12 + dt + glow;
      px[y * W + x] =
        g < 5 ? R.violet + max(0, min(6, (g * 0.8 + n * 2) | 0)) : R.brick + max(3, min(11, (g - 1) | 0));
    }
  }
  fire.paint(px, W, H, H - fire.h - lip);
  for (const f of folk)
    if (f.back)
      view.blit(
        f.img,
        f.x - (f.flip ? f.img.w - f.img.ox : f.img.ox),
        f.y - f.img.oy,
        f.flip,
        f.light ?? 20,
        f.tint ?? 1,
      );
  view.blit(first.img, first.x, first.y);
  for (const f of folk)
    if (f.hold)
      view.blit(f.hold, f.x - f.hold.ox, f.y - f.hold.oy, false, min(31, (f.light ?? 20) + 2), f.tint ?? 1);
  for (const f of folk)
    if (f.back === false)
      view.blit(
        f.img,
        f.x - (f.flip ? f.img.w - f.img.ox : f.img.ox),
        f.y - f.img.oy,
        f.flip,
        f.light ?? 27,
        f.tint ?? 0,
      );
  ledge(view, H - lip, lip);
  view.blit(last.img, last.x, last.y);
  for (const f of folk)
    if (f.front)
      view.blit(
        f.img,
        f.x - (f.flip ? f.img.w - f.img.ox : f.img.ox),
        f.y - f.img.oy,
        f.flip,
        f.light ?? 31,
        f.tint ?? 0,
      );
}
// the ledge everything stands on: plate iron with a hot top edge
function ledge(view, y0, h) {
  const { W, px } = view;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < W; x++) {
      const n = vn(x * 0.05, y * 0.12, 99, 99, 6),
        f = vn(x * 0.5, y * 0.4, 99, 99, 7),
        a = x % 96,
        q = y < 2 ? 0 : a < 1 ? 0.5 : a === 1 ? 5 : 3.4 - (y / h) * 2.2 + n * 2.4 + (f - 0.5) * 1.2,
        rv = hypot(((x + 8) % 96) - 16, y - 8),
        u = hypot(((x + 24) % 96) - 16, y - 8);
      px[(y0 + y) * W + x] =
        y < 2
          ? R.fire + 12 - y * 4
          : y < 4
            ? R.brick + 8 - y
            : min(rv, u) < 2.6
              ? R.steel + max(1, (8 - (y - 5)) | 0)
              : (n > 0.62 ? R.rust : R.violet) + max(1, min(7, q | 0));
    }
}
