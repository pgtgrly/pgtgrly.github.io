/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one lamp: a drop of amber glass in a brass cage, on a thread at the end of a rod
import { gather, ball, peg, tube, at, on, scaled, towards, METAL, LIGHT } from './forms.js';
import { sin, cos, TAU } from './paintbox.js';

const BRASS = { kind: METAL, dye: [1, 0.77, 0.38], gloss: 0.8 };
export function lamp(shop) {
  const g = gather(),
    make = (how, ...parts) => {
      for (const p of parts) g.put(...p);
      return shop.build(g.done(), how);
    };
  const cage = make(
    { dim: false },
    [ball(1, 16, 12, (x, y, z) => [x * (0.86 - 0.2 * y), y * 1.15, z * (0.86 - 0.2 * y)]), at(0, 0, 0), { kind: LIGHT, dye: [1, 0.8, 0.46] }],
    [peg(0.66, 0.34, 16), at(0, 1.02, 0), BRASS],
    [peg(0.3, 0.3, 12), at(0, 1.34, 0), BRASS],
    [peg(0.5, 0.2, 14), at(0, -1.3, 0), BRASS],
    ...[0, 1, 2, 3].map((k) => {
      const a = (k / 4) * TAU + 0.4;
      return [tube(Array.from({ length: 9 }, (_, i) => { const y = 1.2 - (i / 8) * 2.4, r = 0.94 * Math.sqrt(Math.max(0.1, 1 - (y / 1.36) ** 2)) + 0.05; return [r * sin(a), y, r * cos(a)]; }), 0.07, 5), at(0, 0, 0), BRASS]; // prettier-ignore
    }),
  ); // prettier-ignore
  const stick = make({}, [tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], (v) => 1.1 - 0.6 * v, 8), at(0, 0, 0), { dye: [0.55, 0.3, 0.14], gloss: 0.7 }]), // prettier-ignore
    thin = make({ dim: false }, [
      tube(
        [
          [0, 0, 0],
          [0, 1, 0],
        ],
        1,
        5,
      ),
      at(0, 0, 0),
      { dye: [0.95, 0.86, 0.66], gloss: 0.3 },
    ]);
  return {
    rod: (from, to, thick) => shop.put(stick, towards(from, to, thick)),
    thread: (from, to, thick) => shop.put(thin, towards(from, to, thick)),
    // it hangs at `p` from `tip`. k: how large
    put(p, tip, k, t) {
      const f = 1 + 0.03 * sin(t * 17) + 0.03 * sin(t * 11.3);
      shop.put(thin, towards(p, tip, k * 0.16));
      shop.put(cage, on(at(...p), scaled(k * 1.5)), [1, 0.9 * f, 0, 0]);
      shop.mote(p[0], p[1], p[2] + k * 1.6, k * 11, [1, 0.56, 0.2], 0.3 * f, 0);
      shop.mote(p[0], p[1], p[2] + k * 1.7, k * 3.6, [1, 0.74, 0.42], 0.55 * f, 0);
    },
  };
}
