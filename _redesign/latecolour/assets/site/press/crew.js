/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog as two passengers on its train, one to a window. Fetch has his head out, as dogs do.
import { ring, box, curve } from './pen.js';

const PAPER = [0, 0, 0, 0],
  SUN = [1, 0, 0, 0],
  AMBER = [1, 0.36, 0, 0],
  RED = [1, 1, 0, 0],
  TEAL = [0.35, 0, 0.62, 0.12],
  SKY = [0, 0, 0.4, 0];
const quarter = Math.PI / 2;
const slab = (x, y, w, h, r) => [
  ...ring(x + w - r, y + h - r, r, r, 6, 0, quarter),
  ...ring(x + r, y + h - r, r, r, 6, quarter, 2 * quarter),
  ...ring(x + r, y + r, r, r, 6, 2 * quarter, 3 * quarter),
  ...ring(x + w - r, y + r, r, r, 6, 3 * quarter, 4 * quarter),
];

// at = [left, bottom, width, height, from one window to the next]
export function passengers(p, [x, y, w, h, next]) {
  const part = (q, ink, z, { w: thick = 0.055, loose = 0.7, ...rest } = {}) => {
    p.fill(q, ink, { z, loose, ...rest });
    p.line(q, thick, { shut: true, z: z + 0.02, step: 0.14 });
  };
  const eyes = (cx, cy, k, gap) => {
    for (const s of [-1, 1]) {
      const a = [
        [cx + s * gap - 0.1 * k, cy - 0.03 * k],
        [cx + s * gap, cy + 0.09 * k],
        [cx + s * gap + 0.1 * k, cy - 0.03 * k],
        [cx + s * gap + 0.06 * k, cy - 0.06 * k],
        [cx + s * gap, cy + 0.02 * k],
        [cx + s * gap - 0.06 * k, cy - 0.06 * k],
      ];
      p.fill(a, SUN, { z: 0.16 });
    }
  };
  p.front(0);
  for (const a of [x, x + next]) {
    p.lit = 1;
    p.fill(box(a, y, a + w, y + h), SKY, { z: 0.012 });
    p.lit = 0;
    p.edges(box(a, y, a + w, y + h), 0.07, { z: 0.03 });
  }
  // Botch, waving
  const k = w / 1.95,
    bx = x + w * 0.46,
    at = (u, v) => [bx + u * k, y + v * k];
  part(slab(bx - 0.42 * k, y + 0.02, 0.84 * k, 0.62 * k, 0.16 * k), AMBER, 0.05);
  part(ring(...at(0, 0.32), 0.13 * k, 0.17 * k, 14), SUN, 0.07, { w: 0.035 });
  p.line([at(0.08, 1.62), at(0.02, 1.88)], 0.05, { z: 0.06 });
  part(ring(...at(0.01, 1.93), 0.09 * k, 0.11 * k, 12), RED, 0.07, { w: 0.045 });
  for (const s of [-1, 1]) part(ring(...at(s * 0.66, 1.12), 0.11 * k, 0.2 * k, 12), RED, 0.05, { w: 0.045 });
  part(slab(bx - 0.64 * k, y + 0.68 * k, 1.28 * k, 0.94 * k, 0.26 * k), AMBER, 0.08, { w: 0.07 });
  p.fill(slab(bx - 0.47 * k, y + 0.82 * k, 0.94 * k, 0.64 * k, 0.15 * k), PAPER, { black: 0.96, z: 0.12 });
  eyes(bx, y + 1.14 * k, k * 1.5, 0.21 * k);
  const arm = curve([at(0.4, 0.42), at(0.86, 0.5), at(1.0, 0.98)], 0.08);
  p.line(arm, 0.2 * k, { z: 0.14 });
  part(ring(...at(1.02, 1.12), 0.15 * k, 0.17 * k, 14), SUN, 0.17, { w: 0.05 });
  // Fetch, nose first into the wind
  const fx = x + next + w * 0.42,
    to = (u, v) => [fx + u * k, y + v * k];
  part(curve([to(-0.55, 0), to(-0.42, 0.62), to(0, 0.8), to(0.42, 0.5), to(0.5, 0)], 0.1), PAPER, 0.05);
  p.fill(box(...to(-0.44, 0.48), ...to(0.4, 0.66)), RED, { z: 0.08, loose: 0.5 });
  part(slab(fx - 0.5 * k, y + 0.72 * k, 1.02 * k, 0.86 * k, 0.3 * k), PAPER, 0.09, { w: 0.07 });
  part(slab(fx + 0.36 * k, y + 0.74 * k, 0.86 * k, 0.42 * k, 0.17 * k), PAPER, 0.11, { w: 0.065 });
  p.fill(ring(...to(1.18, 1.1), 0.11 * k, 0.1 * k, 12), PAPER, { black: 1, z: 0.15 });
  p.fill(slab(fx - 0.14 * k, y + 1.0 * k, 0.74 * k, 0.42 * k, 0.14 * k), PAPER, { black: 0.96, z: 0.14 });
  eyes(fx + 0.23 * k, y + 1.2 * k, k * 1.25, 0.17 * k);
  part(
    curve([to(-0.3, 1.5), to(-0.62, 1.66), to(-1.0, 1.52), to(-0.86, 1.34), to(-0.42, 1.24)], 0.08),
    TEAL,
    0.12,
    { w: 0.06 },
  );
  // the sills go in front of both
  for (const a of [x, x + next]) {
    p.fill(box(a - 0.12, y - 0.16, a + w + 0.12, y + 0.04), PAPER, { z: 0.18 });
    p.edges(box(a - 0.12, y - 0.16, a + w + 0.12, y + 0.04), 0.05, { z: 0.2 });
  }
}
