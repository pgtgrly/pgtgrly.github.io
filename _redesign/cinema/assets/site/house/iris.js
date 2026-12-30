/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How a silent film goes from one place to the next: the blades of the lens close to a small round hole, and open on something else.
import { shapes } from './mesh.js';
import { BRASS } from './stuff.js';

const BLADE = { c: [0.05, 0.045, 0.06], gloss: 0.7, metal: 0.4 };
export function iris(w) {
  const { S, s, fine } = w,
    b = shapes(),
    n = fine ? 72 : 44;
  // everything round a hole of 1
  const ring = (r0, r1, o, z0 = 0, z1 = 0) =>
    b.skin(n, 1, (q, t) => { const a = q * Math.PI * 2, r = r0 + (r1 - r0) * t; return [Math.cos(a) * r, Math.sin(a) * r, z0 + (z1 - z0) * t]; }, o); // prettier-ignore
  ring(1.0, 1.05, { ...BRASS, c: [1, 0.72, 0.34] }, 0.0, 0.05);
  ring(1.05, 1.5, { ...BLADE, c: [0.09, 0.07, 0.08] }, 0.05, 0.0);
  ring(1.5, 400, BLADE);
  const it = S.many(b, 1);
  return {
    // shut: 0 is wide open, 1 is dark. `at`: where the hole is, in px
    draw(shut, frame, at = [s.W / 2, s.H / 2]) {
      if (shut <= 0.001) return;
      const { W, H } = s,
        r = Math.max(0.02, (1 - shut) ** 1.4 * Math.hypot(W, H) * 0.56);
      const rows = [
        2 / W,
        0,
        0,
        (2 * at[0]) / W - 1,
        0,
        2 / H,
        0,
        1 - (2 * at[1]) / H,
        0,
        0,
        -0.0001,
        0,
        0,
        0,
        0,
        1,
      ];
      S.light({ ...frame, rows, eye: [0, 0, 2000], haze: [0, 0, 0, 0], throwA: [0, 0, 0, 0], lampK: [0, 0, 0, 1], spot: [-W * 0.4, H * 0.5, 500, 3000], spotK: [1, 0.8, 0.55, 0.8], above: [0.3, 0.26, 0.22], below: [0.16, 0.1, 0.06] }); // prettier-ignore
      it.n = 0;
      it.add([r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0]);
      S.draw(it);
    },
  };
}
