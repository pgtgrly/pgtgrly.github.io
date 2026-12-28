/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same horizon runs through each station. Each successive row
// in the field occupies twice as much valley floor as the one before.
import { sin, cos, min, max, PI, mix, ease, clip, abs } from './paintbox.js';
import { mount, place } from './rig.js';

export const bronze = 0xe29a4e,
  shadow = 0x142a44,
  steel = 0x40617d,
  ceramic = 0xfff1cd,
  ember = 0xff5a21,
  sky = 0x75e6ff;
export function flare(d, p, x, y, z, diameter, tint = 0xffef9a, amount = 1, roll = 0.18) {
  place(d.glow, p, tint, x, y, z, diameter, diameter * 0.82, 1, 0, 0, roll, 7, amount);
}
export function beam(d, p, tint, x, y, u, v, z, width, opacity) {
  const a = u - x,
    b = v - y;
  place(
    d.glow,
    p,
    tint,
    (x + u) / 2,
    (y + v) / 2,
    z,
    Math.hypot(a, b) * 1.14,
    width,
    1,
    0,
    0,
    Math.atan2(b, a),
    8,
    opacity,
  );
}
export function layout(s) {
  const { W, H } = s;
  const first = s.frame(0);
  const opening = 1 - ease(s.u);
  const anchor = s.frame(1);
  const w = mix(anchor.w, W, opening);
  const h = mix(s.narrow ? anchor.h : H, first.h, opening);
  const point = mix(s.narrow ? H / 2 - anchor.h * 0.5 : 0, H * 0.5 - first.y, opening);
  const noon = clip(min(s.u * 0.96, 3.19 - s.u)),
    night = ease((s.u - 2.27) / 1.68);
  const x = mix(anchor.x - W * 0.5, W * 0.18, opening) - w * (0.28 - 0.13 * noon) * (1 - opening);
  const y = point + h * (0.245 + 0.104 * opening);
  const radius = min(0.151 * w, h * 0.115);
  const horizon = point - h * (0.267 - 0.06 * opening);
  return { x, y, radius, horizon, noon, night };
}
export function field(s, d, v, lit) {
  const { W, H } = s;
  const base = mount(null, 0, v.horizon, -W * 0.052);
  const low = min(H * 0.52, max(H * 0.18, H * 0.5 + v.horizon));
  const tall = s.W * 1.05 < s.H;
  const t = s.t;
  const aisle = 1 - ease((s.u - 0.21) / 0.61);
  const gap = (0.288 - 0.058 * ease((W / H - 0.6) / 0.9)) * W;
  const depth = max(1090, 1.8 * W, 1.58 * H);
  for (let row = 0; row < 11; row++) {
    const f = row / 10;
    const y = -0.053 * H - low * f * f;
    const size = mix(min(W, H) * 0.026, (tall ? 0.224 : 0.141) * min(W, H), f * f);
    const shift = size * (0.54 * (row % 2) + 0.35 * sin(row * 0.61 + s.u * 0.86));
    const cols = min(54, Math.ceil((0.61 * W) / size));
    const k = size * 0.95;
    const z = -H * 0.034 * (1 - f);
    // Leave room for perspective, the shadow and the flare on a turning mirror.
    const scale = 1 + (0.052 * W - z) / depth,
      bound = W * 0.5 * scale;
    if (abs(y + v.horizon) > H * 0.5 * scale + 2.1 * k) continue;
    const post = k * s.sharp < 36 ? d.post : d.peg;
    const cross = k * s.sharp < 116 ? d.cross : d.bar;
    for (let j = -cols; j <= cols; j++) {
      const x = j * size * 1.16 + shift;
      if (abs(x) > W * 0.62 + size) continue;
      if (abs(x) > bound + 2.1 * k) continue;
      const dy = 0.016 * size * cos(j * 4 + f * 9);
      const pos = x / W;
      const wave = ease(1 - abs(lit * 1.66 - f - 0.38 * pos - 0.18) * 3);
      if (aisle > 0.05 && abs(abs(x) - gap) < min(0.066 * W, size * 0.65) * aisle && row > 2) continue;
      const tilt =
        -0.288 +
        0.141 * cos(t * 0.46 + row * 0.72 + pos * 1.42) +
        0.069 * sin(j * 2.8 + row * 0.39) +
        0.66 * wave;
      const swivel =
        0.22 * cos(row * 1.2 + pos * 3.8) + 0.24 * pos + 0.09 * sin(t * 0.69 + j * 0.86) + 0.46 * wave;
      const roll = -0.065 * pos + 0.08 * f * sin(t * 0.31 + j * 0.67);
      if (row > 2) {
        place(post, base, shadow, x, y - k * 0.32, z - 3, k * 0.073, k * 0.073, k * 0.74, -PI / 2, 0, 0, 0);
        place(post, base, bronze, x, y - k * 0.62, z - 2, k * 0.32, k * 0.32, k * 0.095, -PI / 2);
      }
      place(
        d.glow,
        base,
        0x140e29,
        x - k * 0.29,
        y - k * 0.65,
        z - 4,
        k * 1.59,
        k * 0.39,
        1,
        0,
        0,
        0.048,
        11,
        0.83,
      );
      const glass = mount(base, x, y + dy, z, k, tilt, swivel, roll);
      place(d.glass, glass, ceramic, 0, 0, 0, 1, 1, 0.078, 0, 0, 0, 4);
      place(d.glass, glass, 0xe8e7e5, 0, 0, 0.041, 0.934, 0.934, 0.025, 0, 0, 0, 3);
      if (row > 3) {
        place(cross, glass, 0x6a8ca2, 0, 0, 0.057, 0.009, 0.806, 0.008);
        place(cross, glass, 0x506682, 0, 0, 0.057, 0.923, 0.008, 0.008);
      }
      const shine = clip((sin(j * 7.23 + t * 0.72 + row * 17.4) - 0.954) * 22);
      if (shine > 0.01 || wave > 0.1)
        flare(d, glass, 0.28, 0.19, 0.09, 1.86, 0xffe68f, 1.12 * shine + wave, 0.11);
    }
  }
}
