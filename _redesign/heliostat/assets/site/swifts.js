/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small swifts turn over the pass. The two halves of a wing lead
// and follow the shoulder, folding up together on the return stroke.
import { min, PI, cos, sin, random } from './paintbox.js';
import { mount, place } from './rig.js';
import { cast } from './mill.js';
import { flare } from './valley.js';

const feathers = () => {
  const inner = cast(
    [
      [
        [-0.1, -0.44],
        [0.21, -0.31],
        [0.58, 0.4],
        [-0.05, 0.19],
      ],
    ],
    0,
    0.029,
  );
  const tip = cast(
    [
      [
        [-0.35, -0.21],
        [0.05, -0.13],
        [0.87, 0.45],
        [0.12, 0.27],
      ],
    ],
    0,
    0.023,
  );
  return [inner, tip];
};
export function birds(d) {
  const [wing, tip] = feathers().map((g) => d.solid(g, 16));
  const r = random(1650);
  const flock = Array.from({ length: 7 }, () => [r(), r(), r()]);
  const sand = Array.from({ length: 116 }, () => [r(), r(), r()]);
  const blue = 0x112842;
  function fly(s, v) {
    const width = s.W,
      height = s.H,
      u = min(width, height);
    const t = s.t;
    const high = v.y - v.horizon;
    if (s.u < 1.3)
      for (const [i, j, k] of flock) {
        const x = width * (((0.045 * t + 0.224 + i * 0.165) % 1.3) - 0.67);
        const y = v.y - (0.02 + 0.287 * j) * high + 0.036 * high * sin(t * 0.53 + i * 11.36);
        const tilt = 0.36 * sin(t * 0.72 + j * 12) + 0.1;
        const size = (0.011 + 0.023 * k) * u;
        const time = (3 + k * 3) * t + PI * 4 * i;
        const root = mount(null, x, y, -width * 0.14, size, 0.03, 0.11, tilt);
        place(d.ball, root, blue, 0, 0, 0, 0.26, 0.21, 0.58);
        for (const side of [-1, 1]) {
          const w = mount(root, 0, 0, 0, 1, 0, side > 0 ? 0 : PI, 0.46 * sin(time));
          place(wing, w, blue, 0.06, 0.025, 0, 1, 0.69, 1);
          place(tip, w, blue, 0.546, 0.226, 0, 0.76, 0.78, 1, 0, 0, 0.42 * sin(time - 0.73) - 0.31);
        }
      }
    for (const [i, j, k] of sand) {
      const x = width * (((i + t * 0.0027 * (1 + k)) % 1) - 0.5),
        y = j * height + v.horizon - 0.3 * height;
      const l = sin(PI * (2 * k + t * 0.39)) * cos(11 * j + t * 0.5);
      if (l < 0.26) continue;
      flare(d, null, x, y, 13, 2.5 + 11 * k, 0xffedb1, l * 0.8, 0);
    }
  }
  return fly;
}
