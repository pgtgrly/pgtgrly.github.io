/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Snow settles more readily on a flat shelf than on the steep face
// supporting it. Project noisy contour lines, working down from the
// crest, and use their spacing and slope to find both the snow and shade.
import { min, max, mix, clip, sin, cos, abs } from './paintbox.js';

const root = Math.sqrt;
function lattice(r) {
  const noise = new Float32Array(256 * 256);
  for (let i = 0; i < noise.length; i++) noise[i] = r();
  return function (x, y) {
    const X = (x | 0) & 255,
      Y = (y | 0) & 255,
      Q = (X + 1) & 255;
    const x0 = Y << 8,
      y0 = ((Y + 1) & 255) << 8;
    const a = x - (x | 0),
      b = y - (y | 0);
    return mix(mix(noise[x0 + X], noise[x0 + Q], a), mix(noise[y0 + X], noise[y0 + Q], a), b);
  };
}
function row(buf, top, d, noise, scale, seen) {
  const w = top.length;
  d /= scale;
  const bend = sin(d * 0.073) * 3.1 + cos(d * 0.161) * 1.5;
  const strength = min(1, d / 18);
  let through = -1;
  for (let i = 0; i < w; i++) {
    // The nearest rock hides everything underneath. Keep just seven
    // samples beyond the last lit column for the slope calculation.
    if (!seen || seen[i] > 0) through = i + 7;
    else if (i > through) {
      let edge = i + 1;
      while (edge < w && seen[edge] <= 0) edge++;
      if (edge === w) break;
      i = max(i, edge - 7);
      through = edge + 7;
    }
    const x0 = i / scale + 132;
    const drift = noise(x0 * 0.004, 25.4 + d * 0.003);
    const x = x0 + d * (drift - 0.5) * 1.63 + bend;
    const u = min(w - 1, max(0, ((x - 132) * scale) | 0));
    const j = (x + 510) * 0.009;
    const h = max(0, 0.33 * top[i] + 0.67 * top[u]);
    const a = (noise(j, d * 0.012) - 0.5) * 73;
    const b = (noise(x * 0.026 + 14, d * 0.028) - 0.5) * 25;
    const q = (noise(x * 0.083 + 37, d * 0.08) - 0.5) * 10;
    const n = (noise(x * 0.316 + 340, d * 0.26) - 0.5) * 4;
    buf[i] = h + scale * (-d * 0.86 + (a + b + q + n) * strength);
  }
}
function colour(p, k, v, f, e, i, w) {
  const { sun, snow, fog } = f;
  const base = 10 + sun * 22 + e;
  const light = 44 + sun * 145 + e * 2.2;
  const at = 4 * ((w - v) * i + k);
  p[at] = mix(mix(base, light, snow), 81, fog);
  p[at + 1] = mix(mix(base * 1.26 + 7, light * 1.09 + 18, snow), 114, fog);
  p[at + 2] = mix(mix(base * 1.47 + 21, light * 0.94 + 51, snow), 155, fog);
  p[at + 3] = 255;
}
function face(out, row, last, i, d, h, close, r) {
  const dx = row[max(0, i - 1)] - row[min(row.length - 1, i + 1)];
  const gx = dx * 0.47,
    gy = (last[i] - row[i]) * 0.58;
  const steep = root(gx * gx + gy * gy);
  const angle = (gx * 0.96 + 0.34 + 0.08 * gy) / root(1 + gx * gx + gy * gy);
  const slope = abs(row[min(row.length - 1, i + 7)] - row[max(0, i - 7)]) * 0.071;
  const sun = clip(angle) + 0.042 * (r() - 0.5);
  const hard = steep * 0.31 + slope * 0.15;
  const snow = clip((h * 0.00338 + 0.26 - hard + (r() - 0.5) * 0.068) * 7.81);
  out.sun = clip(sun);
  out.snow = snow;
  out.fog = (close ? 0.04 : 0.35) + 0.16 * clip(0.31 - d / 498);
}
export function granite(c, top, height, close, r, scale) {
  const width = top.length;
  const noise = lattice(r);
  const plate = c.createImageData(width, height);
  const pixels = plate.data;
  let last = new Float32Array(width),
    now = new Float32Array(width);
  const seen = new Float32Array(width),
    f = {};
  seen.fill(height - 1);
  row(last, top, 0, noise, scale);
  for (let i = 0; i < width; i++) seen[i] = min(last[i], height - 1);
  for (let d = 1; d < height * 1.53; d += 1.64) {
    row(now, top, d, noise, scale, seen);
    let left = false;
    for (let i = 0; i < width; i++) {
      const peak = seen[i] | 0;
      if (peak <= 0) continue;
      left = true;
      if (now[i] >= peak) continue;
      const h = max(0, now[i] | 0);
      face(f, now, last, i, d / scale, h / scale, close, r);
      for (let v = peak; v > h; v--) colour(pixels, i, v, f, (r() - 0.5) * 7, width, height);
      seen[i] = h;
    }
    if (!left) break;
    const swap = last;
    last = now;
    now = swap;
  }
  c.putImageData(plate, 0, 0);
}
