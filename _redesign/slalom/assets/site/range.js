/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mountains far away. They never move, so they are worked out once: a rough land is looked at from one place, column by
// column, and what is seen is kept as numbers. How much sun a place gets in red, how deep it lies in green, bare rock in blue,
// and in alpha whether there is a mountain at all. The hour gives them their colours later (land.js).
import { random, sin, cos, max, min, abs, hypot } from './paintbox.js';

export const ACROSS = 1.5, // radians from side to side
  HIGH = 0.42; // and how far up, as a slope

export function range({ w, h }, done) {
  return function* () {
    const roll = random(4711),
      net = Float32Array.from({ length: 4096 }, () => roll()),
      data = new Uint8Array(w * h * 4);
    const wave = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        a = x - i,
        b = y - j,
        u = a * a * (3 - 2 * a),
        v = b * b * (3 - 2 * b),
        p = i & 63,
        q = (i + 1) & 63,
        r = (j & 63) << 6,
        s = ((j + 1) & 63) << 6;
      return (net[p + r] * (1 - u) + net[q + r] * u) * (1 - v) + (net[p + s] * (1 - u) + net[q + s] * u) * v;
    };
    // sharp above, wide below
    const land = (x, z) => {
      let sum = 0,
        k = 0.55,
        f = 0.21,
        was = 1;
      for (let i = 0; i < 6; i++) {
        const n = 1 - abs(wave(x * f + i * 7.3, z * f + i * 3.1) * 2 - 1),
          e = n * n * was;
        sum += e * k;
        was = min(1, e * 1.6);
        k *= 0.5;
        f *= 2.13;
      }
      return sum;
    };
    const l = [-0.62, 0.55, -0.56];
    for (let i = 0; i < w; i++) {
      const a = (i / (w - 1) - 0.5) * ACROSS,
        sx = sin(a),
        sz = cos(a);
      let top = 0;
      for (let t = 7; t < 44 && top < h; t *= 1.018) {
        const x = sx * t + 40,
          z = sz * t + 12,
          // lower in the middle, where the mountain with the name stands
          e = land(x, z) * (3.4 + t * 0.21) - 1.35,
          y = Math.floor((e / t / HIGH) * h);
        if (y <= top) continue;
        const d = 0.03 + t * 0.0016,
          gx = (land(x + d, z) - land(x - d, z)) / (2 * d),
          gz = (land(x, z + d) - land(x, z - d)) / (2 * d),
          m = 2.6,
          n = hypot(gx * m, 1, gz * m),
          sun = max(0, (-gx * m * l[0] + l[1] + gz * m * -l[2] * -1) / n),
          steep = 1 - 1 / n,
          rock = max(0, min(1, (steep - 0.52) * 4 + (wave(x * 9, z * 9) - 0.5) * 1.4)),
          away = min(1, (t - 7) / 34);
        for (let j = max(0, top); j < min(h, y); j++) {
          const k = (i + j * w) * 4;
          data[k] = min(255, sun * 300);
          data[k + 1] = 255 * away;
          data[k + 2] = 255 * rock;
          data[k + 3] = 255;
        }
        top = max(top, y);
      }
      if (i % 24 === 23) yield;
    }
    done(data);
  };
}
